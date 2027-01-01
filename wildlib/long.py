"""Long 16:9 cartoon videos (1920x1080, 30 fps) for the Hindi channel.

Same voice as the channel (Gemini Algenib), grouped into `voice_parts` (e.g. 3 TTS requests for an
8-section, ~7-minute script) joined with a short breath. Sections still drive chapters, music and
scene timing. On-screen text is Hinglish only; no subtitles / no .srt (Hindi channel rule).

  python wild.py long topics/<slug>.json                         # full 1920x1080 render + review + hook + thumb
  python wild.py long topics/<slug>.json --prep                  # voice + music + props only (no render)
  python wild.py long topics/<slug>.json --scale 0.5             # half-size preview + review.png + hook.png
  python wild.py long topics/<slug>.json --frames 0-300 --scale 0.5   # quick partial check
  python wild.py long topics/<slug>.json --sections N            # first N sections only
"""
import json, os, re, shutil, statistics, subprocess, wave
import numpy as np
from .config import ROOT, FFMPEG, SR, LANGS
from . import voice, music as musicgen, sfx
from .anim import MANDATORY_VOICE, ANIM, _npx, _probe, _sfx_times, hinglish_check, _DEVA

LW, LH = 1920, 1080
LSAFE_X, LSAFE_TOP, LSAFE_BOTTOM = 96, 60, 130  # bottom 130 px kept clear for YouTube player bar
def _fmt_ts(sec):
    sec = max(0, int(round(sec)))
    m, s = divmod(sec, 60)
    return f"{m}:{s:02d}"


def check_hinglish(topic):
    """Refuse Devanagari in any on-screen label, map label, thumbnail text, or mapped long component."""
    flat_scenes = []
    for sec in topic.get("sections", []):
        for sc in sec.get("scenes", []):
            flat_scenes.append({
                "title": sc.get("label", ""),
                "visual": sc.get("visual"),
                "map": sc.get("map"),
            })
    th = topic.get("thumb")
    flat_thumbs = [{"title": th.get("top", ""), "sub": th.get("big", ""), "visual": th.get("visual")}] if th else []
    errs = hinglish_check({"lang": topic.get("lang", "hi"), "scenes": flat_scenes, "thumbs": flat_thumbs})

    # Also scan anim/src/long/*.tsx for Devanagari in any component referenced by the topic.
    long_dir = os.path.join(ANIM, "src", "long")
    if os.path.isdir(long_dir):
        used = {sc.get("visual") for sc in flat_scenes + flat_thumbs} - {None}
        srcs = {
            fn: open(os.path.join(long_dir, fn), encoding="utf-8").read().splitlines()
            for fn in sorted(os.listdir(long_dir)) if fn.endswith(".tsx")
        }
        comps = set()
        for lines in srcs.values():
            for ln in lines:
                for v in used:
                    m = re.search(rf"\b{re.escape(v)}\s*:\s*([A-Za-z_]\w*)", ln)
                    if m:
                        comps.add(m.group(1))
        top = re.compile(r"^(export )?(const|function) ")
        for fn, lines in srcs.items():
            inside = False
            for n, line in enumerate(lines, 1):
                if top.match(line):
                    inside = any(re.match(rf"^(export )?(const|function) {c}\b", line) for c in comps)
                code = line.split("//")[0]
                code = re.sub(r"\b(at|wd)\(sc, '[^']*'", "at(sc, ''", code)
                if inside and _DEVA.search(code):
                    errs.append(f"long/{fn}:{n} {code.strip()[:70]}")
    return errs


def _resolve_parts(topic):
    """Return list of section-index lists, e.g. [[0,1,2],[3,4],[5,6,7]]."""
    nsec = len(topic["sections"])
    raw = topic.get("voice_parts")
    if not raw:
        return [[i] for i in range(nsec)]
    parts = [[idx for idx in p if 0 <= idx < nsec] for p in raw]
    return [p for p in parts if p]


def _add_holds(pcm, segs, total, holds):
    """Acted silence: scene "hold" = extra seconds without speech at the end of that scene (a scream, a silent flight)."""
    out, segs2, pos, add = [], [], 0, 0.0
    for i, (g, h) in enumerate(zip(segs, holds)):
        end = segs[i + 1]["start"] if i + 1 < len(segs) else total
        cut = len(pcm) if i + 1 == len(segs) else int(end * SR)
        out.append(pcm[pos:cut])
        pos = cut
        segs2.append(dict(g, start=g["start"] + add, dur=end - g["start"] + h, words=[[w, a + add, b + add] for w, a, b in g["words"]]))
        if h:
            out.append(np.zeros(int(h * SR), np.int16))
            add += h
    return np.concatenate(out), segs2, total + add


def _well_echo(pcm, segs, flags):
    """Scene "echo": true = said by the well: hollow body (soft low-pass) plus fading stone repeats; same loudness as the dry line."""
    x = pcm.astype(np.float64)
    out = x.copy()
    k = np.hanning(25); k /= k.sum()                                    # soft low-pass, about 3 kHz
    for g, on in zip(segs, flags):
        if not on:
            continue
        a, b = int(g["start"] * SR), min(len(x), int((g["start"] + g["dur"]) * SR))
        end = min(len(x), b + int(0.5 * SR))
        dry = np.zeros(end - a); dry[:b - a] = x[a:b]
        dark = np.convolve(dry, k, "same")
        wet = 0.62 * dry + 0.38 * dark
        for d, v in ((0.055, 0.30), (0.13, 0.34), (0.24, 0.25), (0.38, 0.17), (0.55, 0.11), (0.76, 0.06)):
            n = int(d * SR)
            wet[n:] += v * dark[:-n]
            dark = np.convolve(dark, k, "same")                         # every repeat is darker than the last
        loud = np.abs(dry) > 300
        if loud.any():
            wet *= np.sqrt((dry[loud] ** 2).mean() / max(1.0, (wet[loud] ** 2).mean()))
        out[a:b] = wet[:b - a]
        tail = wet[b - a:] * np.linspace(1, 0, end - b) if end > b else wet[:0]
        out[b:end] += tail
    return np.clip(out, -32767, 32767).astype(np.int16)


def narrate(topic, work):
    """One Gemini TTS request per voice_part (cached per part). Returns (wav, segs, total, part_durs)."""
    cfg = {
        **LANGS["hi"],
        **MANDATORY_VOICE,
        "max_gap": 0.55,
        **topic.get("style", {}).get("voice", {}).get("hi", {}),
    }
    gap = topic.get("style", {}).get("gap", 0.7)
    parts_spec = _resolve_parts(topic)
    model_overrides = topic.get("voice_parts_model") or {}
    tempo_overrides = topic.get("voice_parts_tempo") or {}

    pcm_chunks = []
    segs_by_sec = {}
    part_durs = []
    t = 0.0
    for pi, sec_idxs in enumerate(parts_spec):
        pw = os.path.join(work, f"part{pi:02d}")
        os.makedirs(pw, exist_ok=True)
        # Collect scenes across all sections in this part, keeping track of counts per section.
        part_scenes = []
        counts = []
        for si in sec_idxs:
            scs = [dict(sc) for sc in topic["sections"][si]["scenes"]]
            part_scenes.extend(scs)
            counts.append((si, len(scs)))
        part_scenes[-1]["pause"] = gap

        pcfg = dict(cfg)
        m_ov = model_overrides.get(str(pi)) or model_overrides.get(pi)
        if m_ov:
            pcfg["model"] = m_ov
        t_ov = tempo_overrides.get(str(pi)) or tempo_overrides.get(pi)
        if t_ov is not None:
            t_val = float(t_ov)
            if t_val > 1.15:
                raise ValueError(f"voice_parts_tempo[{pi}] = {t_val} exceeds max 1.15")
            pcfg["tempo"] = t_val

        names = ", ".join(topic["sections"][si]["name"] for si in sec_idxs)
        model_note = f" [model={pcfg['model']}]" if m_ov else ""
        tempo_note = f" [tempo={pcfg['tempo']}]" if t_ov is not None else ""
        print(f"  part {pi + 1}/{len(parts_spec)} (sections {sec_idxs}: {names}){model_note}{tempo_note}")

        try:
            wav, ss, total_p = voice._narrate_gemini({"scenes": part_scenes, "style": {}}, "hi", pw, pcfg)
        except Exception as e:
            if "429" in str(e):
                raise RuntimeError(f"STOPPED on HTTP 429 at voice part {pi + 1}/{len(parts_spec)} (no retry loop): {e}") from e
            raise

        with wave.open(wav, "rb") as w:
            pcm_p = np.frombuffer(w.readframes(w.getnframes()), np.int16)
        pcm_p, ss, total_p = _add_holds(pcm_p, ss, total_p, [sc.get("hold", 0) for sc in part_scenes])
        pcm_chunks.append(pcm_p)
        part_durs.append((pi, sec_idxs, total_p, m_ov or pcfg.get("model", "default")))

        pos = 0
        for si, cnt in counts:
            sec_segs = []
            for g in ss[pos:pos + cnt]:
                sec_segs.append(dict(
                    start=g["start"] + t,
                    dur=g["dur"],
                    words=[[x, a + t, b + t] for x, a, b in g["words"]],
                ))
            segs_by_sec[si] = sec_segs
            pos += cnt
        t += total_p

    # Reassemble flat scene segments strictly in section order.
    segs = []
    for si in range(len(topic["sections"])):
        if si not in segs_by_sec:
            raise RuntimeError(f"Section {si} missing from voice_parts")
        segs.extend(segs_by_sec[si])

    pcm = np.concatenate(pcm_chunks)
    echo = [bool(sc.get("echo")) for sec in topic["sections"] for sc in sec["scenes"]]
    if any(echo):
        pcm = _well_echo(pcm, segs, echo)
    raw = os.path.join(work, "voice_raw.wav")
    with wave.open(raw, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
    out = os.path.join(work, "voice.wav")
    subprocess.run([FFMPEG, "-y", "-v", "error", "-i", raw, "-af", cfg["fx"], "-ar", str(SR), out], check=True)
    return out, segs, len(pcm) / SR, part_durs


def print_pacing(topic, segs, total, part_durs):
    """Print total length, per-part lengths, s/word per section, and warn if a section is >20% slower."""
    print(f"\n  TOTAL VOICE LENGTH: {total:.1f}s ({_fmt_ts(total)} / {total / 60:.2f} min)")
    print("  Voice parts:")
    for pi, sec_idxs, d, mdl in part_durs:
        print(f"    part {pi + 1}: {d:.1f}s ({_fmt_ts(d)})  sections={sec_idxs}  model={mdl}")

    rows = []
    k = 0
    for si, sec in enumerate(topic["sections"]):
        n = len(sec["scenes"])
        s_segs = segs[k:k + n]
        start = s_segs[0]["start"]
        dur = (s_segs[-1]["start"] + s_segs[-1]["dur"]) - start
        words = sum(len(sc["hi"].split()) for sc in sec["scenes"])
        spw = dur / max(1, words)
        rows.append((si, sec["name"], start, dur, words, spw))
        k += n

    med_spw = statistics.median(r[5] for r in rows) if rows else 0.0
    print(f"  Sections (median {med_spw:.3f} s/word):")
    for si, name, start, dur, words, spw in rows:
        slow = med_spw > 0 and spw > med_spw * 1.2
        warn = "  <-- WARNING: >20% slower than median" if slow else ""
        print(f"    [{si}] {_fmt_ts(start)}  {dur:5.1f}s  {words:3d}w  {spw:.3f} s/w  {name}{warn}")
    print()


def make_music(topic, segs, total, work):
    """One original procedural 'deep' score per section, joined with 2 s crossfades."""
    secs, k = [], 0
    for sec in topic["sections"]:
        n = len(sec["scenes"])
        a = segs[k]["start"]
        b = segs[k + n - 1]["start"] + segs[k + n - 1]["dur"]
        secs.append((a, b, sec))
        k += n
    msr, xf = musicgen.SR, 2.0
    mix = np.zeros((int((total + 3) * msr), 2))
    mood = topic.get("style", {}).get("music", "deep")
    for i, (a, b, sec) in enumerate(secs):
        dur = max(1.0, b - a + xf)
        hi = 0.58 if i in (0, len(secs) - 1) else (0.54 if i in (3, 4, 6) else 0.45)
        pts = [(0, hi * 0.8), (dur * 0.5, hi), (dur, hi * 0.85)]
        p = os.path.join(work, f"music_{i:02d}.wav")
        if not os.path.exists(p):
            musicgen.generate(dur, pts, p, mood=mood, seed=17 + i)
        with wave.open(p, "rb") as w:
            x = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, 2).astype(float) / 32767
        s0 = int(max(0, a - xf / 2) * msr)
        x = x[:max(0, len(mix) - s0)]
        f = np.ones(len(x))
        fi = min(int(xf * msr), len(x) // 2)
        if i > 0 and fi > 0:
            f[:fi] = np.linspace(0, 1, fi)
        if i < len(secs) - 1 and fi > 0:
            f[-fi:] = np.linspace(1, 0, fi)
        mix[s0:s0 + len(x)] += x * f[:, None]
    mix /= max(1.0, np.abs(mix).max() / 0.9)
    out = os.path.join(work, "music.wav")
    with wave.open(out, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(msr)
        w.writeframes((mix * 32767).astype(np.int16).tobytes())
    return out


def hook_sheet(video, dst):
    """Frames at 0 / 0.25 / 0.5 / 1.0 s (n = 0, 7, 15, 30) in a crisp 2x2 grid (1280x720)."""
    sel = "+".join(f"eq(n\\,{n})" for n in (0, 7, 15, 30))
    subprocess.run(
        [FFMPEG, "-y", "-v", "error", "-i", video, "-vf", f"select='{sel}',scale=640:360,tile=2x2", "-frames:v", "1", dst],
        check=True,
    )
    return dst


def review(video, times, out, labels):
    """Contact sheet of one frame per scene with 16:9 safe-area guides (red lines)."""
    from PIL import Image, ImageDraw, ImageFont
    try:
        f = ImageFont.truetype(r"C:\Windows\Fonts\arialbd.ttf", 16)
    except OSError:
        f = ImageFont.load_default()
    W, H = 384, 216
    cols = 6
    rows = (len(times) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * W, rows * (H + 24)), (15, 15, 15))
    d = ImageDraw.Draw(sheet)
    sx, st, sb = round(LSAFE_X * W / LW), round(LSAFE_TOP * H / LH), round((LH - LSAFE_BOTTOM) * H / LH)
    for i, t in enumerate(times):
        raw = subprocess.run(
            [FFMPEG, "-v", "error", "-ss", f"{t:.2f}", "-i", video, "-frames:v", "1", "-vf", f"scale={W}:{H}",
             "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
            capture_output=True,
        ).stdout
        im = Image.frombytes("RGB", (W, H), raw) if len(raw) == W * H * 3 else Image.new("RGB", (W, H))
        idraw = ImageDraw.Draw(im)
        idraw.line([(sx, 0), (sx, H)], fill=(255, 60, 60), width=1)
        idraw.line([(W - sx, 0), (W - sx, H)], fill=(255, 60, 60), width=1)
        idraw.line([(0, st), (W, st)], fill=(255, 60, 60), width=1)
        idraw.line([(0, sb), (W, sb)], fill=(255, 60, 60), width=1)
        x, y = (i % cols) * W, (i // cols) * (H + 24)
        sheet.paste(im, (x, y))
        d.text((x + 4, y + H + 3), labels[i], font=f, fill=(255, 220, 0))
    sheet.save(out)
    return out


def do_long(topic, prep=False, frames=None, scale=None, sections=None):
    if sections:
        topic = dict(topic, sections=topic["sections"][:int(sections)])
    slug = topic["slug"]
    work = os.path.join(ROOT, "build", slug)
    out = os.path.join(ROOT, "output", slug)
    pub = os.path.join(ANIM, "public", slug)
    for p in (work, out, pub):
        os.makedirs(p, exist_ok=True)

    # Check Hinglish before spending any TTS quota or render time.
    if topic.get("lang", "hi") == "hi" and not topic.get("style", {}).get("devanagari_text"):
        errs = check_hinglish(topic)
        if errs:
            raise RuntimeError(
                "Hindi channel on-screen text must be Hinglish (English letters), found Devanagari in: "
                + "; ".join(errs[:12]) + (f" ... (+{len(errs) - 12} more)" if len(errs) > 12 else "")
            )

    from . import check
    for line in check.script(topic):
        print("  script: " + line)
    print("Voice (grouped by voice_parts)...")
    wav, segs, total, part_durs = narrate(topic, work)
    shutil.copy(wav, os.path.join(pub, "voice.wav"))
    print_pacing(topic, segs, total, part_durs)
    # whisper can lose a 30 s stretch of a long take: the scenes there shrink to ~1 s (jungle_raja_hi, 2026-12-28)
    names = [(sc.get("visual", "?"), sc.get("hold", 0)) for sec in topic["sections"] for sc in sec["scenes"]]
    bad = [f"{v} {len(g['words'])} words in {g['dur']:.1f}s" for (v, h), g in zip(names, segs)
           if g["words"] and not 0.9 < len(g["words"]) / max(0.01, g["dur"] - h) < 7]
    if bad:
        raise RuntimeError("word timing is broken (voice is fine, re-time that part, no new request): " + "; ".join(bad))

    print("Music + sfx...")
    shutil.copy(make_music(topic, segs, total, work), os.path.join(pub, "music.wav"))
    sfx.make_all(os.path.join(ANIM, "public", "sfx"))

    flat = [(sec, sc) for sec in topic["sections"] for sc in sec["scenes"]]
    scenes = []
    chapters = []
    cur_sec = None
    for idx, ((sec, sc), sg) in enumerate(zip(flat, segs)):
        if sec["name"] != cur_sec:
            cur_sec = sec["name"]
            chapters.append({"time": _fmt_ts(0 if idx == 0 else sg["start"]), "start": round(sg["start"], 2), "name": cur_sec})
        d = {k: v for k, v in sc.items() if k not in ("hi", "say_hi", "act", "sfx")}
        sc_sfx = _sfx_times(sc.get("sfx", []), sg) if sc.get("sfx") else []
        if d.get("label_at") is not None:
            d["labelAt"] = _sfx_times([[d.pop("label_at"), ""]], sg)[0][0]
        prev_depth = scenes[-1].get("depth") if scenes else sc.get("depth", 0)
        prev_stop = scenes[-1].get("stop") if scenes else sc.get("stop")
        scenes.append(dict(
            d,
            start=round(sg["start"], 3),
            dur=round(sg["dur"], 3),
            prevDepth=prev_depth,
            prevStop=prev_stop,
            words=sg["words"],
            sec=sec["name"],
            sfx=sc_sfx,
        ))

    props = dict(
        total=round(total + 0.5, 2),
        voice=f"{slug}/voice.wav",
        music=f"{slug}/music.wav",
        musicVol=topic.get("style", {}).get("music_vol", 0.16),
        scenes=scenes,
        chapters=chapters,
        title=topic["title"],
        route=topic.get("route"),
    )
    pfile = os.path.join(work, "props.json")
    json.dump(props, open(pfile, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"  {len(scenes)} scenes, {len(chapters)} chapters, props: {pfile}")
    if prep:
        return

    # Normal CPU mode: 1/4 of cores (below-normal priority set by wild.py); --fast only if the owner asks.
    n = os.cpu_count() or 4
    cores = int(os.environ.get("WILD_CONCURRENCY") or max(1, n // 2 if os.environ.get("WILD_FAST") else n // 4))
    is_partial = bool(frames or sections)
    is_preview = bool(scale and float(scale) < 1.0) and not is_partial
    raw_name = "render_part.mp4" if frames else ("render_partA.mp4" if sections else ("render_preview.mp4" if is_preview else "render_raw.mp4"))
    raw = os.path.join(work, raw_name)
    extra = (f" --frames={frames}" if frames else "") + (f" --scale={scale}" if scale else "")
    print(f"Rendering (Remotion, {LW}x{LH}, scale={scale or 1}, cores={cores})...")
    _npx(f'remotion render src/index.ts Long "{raw}" --props="{pfile}" --concurrency={cores} --crf=18 --log=warn{extra}')

    out_name = f"{slug}_part.mp4" if frames else (f"{slug}_partA.mp4" if sections else (f"{slug}_preview.mp4" if is_preview else f"{slug}.mp4"))
    video = os.path.join(out, out_name)
    subprocess.run(
        [FFMPEG, "-y", "-v", "error", "-i", raw, "-c:v", "copy", "-af", "loudnorm=I=-14:TP=-1.5",
         "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", video],
        check=True,
    )

    # Always write hook.png when frame 0..30 are included.
    hook_path = None
    if not frames or frames.startswith("0-"):
        hook_path = hook_sheet(video, os.path.join(work, "hook.png"))
        print(f"  hook frames: {hook_path}")

    if frames or sections:
        print(video)
        return video

    mids = [s["start"] + s["dur"] * 0.55 for s in scenes]
    labels = [f"{i + 1} {_fmt_ts(t)} {s.get('visual', '')[:16]}" for i, (t, s) in enumerate(zip(mids, scenes))]
    sheet = review(video, mids, os.path.join(work, "review.png"), labels)
    print(f"  review: {sheet}")

    if is_preview:
        print(f"{video} ({total / 60:.2f} min, preview)")
        return video

    # Full render checks + thumbnail (NO .srt for Hindi channel).
    size = _probe(video)
    if size != (LW, LH):
        raise RuntimeError(f"Wrong format {size}, expected {(LW, LH)} (16:9)")
    print(f"  format {size[0]}x{size[1]} (16:9) OK")

    for line in check.video(video, scenes, topic.get("lang", "hi")):   # sound, silences, black / frozen, unheard lines
        print("  " + line)

    if topic.get("thumb"):
        tf = os.path.join(work, "thumb_props.json")
        json.dump(topic["thumb"], open(tf, "w", encoding="utf-8"), ensure_ascii=False)
        thumb_out = os.path.join(out, "thumbnail.png")
        _npx(f'remotion still src/index.ts LongThumb "{thumb_out}" --props="{tf}" --log=warn')
        print(f"  thumbnail: {thumb_out}")

    print(f"{video} ({total / 60:.2f} min)")
    return video
