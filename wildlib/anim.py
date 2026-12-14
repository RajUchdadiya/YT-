"""2D flat-vector animated Shorts (Remotion), Hindi voice + Hindi on-screen text.

Python does voice / music / sfx / metadata; anim/ (Remotion, React+SVG) draws and renders the frames.
"""
import json, os, re, shutil, subprocess
from .config import ROOT, FFMPEG
from . import voice, music as musicgen, sfx, render, paper_texture

ANIM = os.path.join(ROOT, "anim")

# ---- MANDATORY for every video (owner's standing rules, 2026-12-07) ----
# 1. Voice: Gemini "Algenib", natural and frank, whole script in one take, no long pauses.
MANDATORY_VOICE = {"engine": "gemini", "voice": "Algenib", "max_gap": 0.4,
                   "fx": "highpass=f=60,acompressor=threshold=-20dB:ratio=2:attack=8:release=150,loudnorm=I=-16:TP=-1.5"}
# 2. Format: 9:16, 1080x1920 (checked on the final file).
FORMAT = (1080, 1920)
# 3. Length: 30-40 s. Too long -> the voice is time-stretched (pitch unchanged) to fit.
MIN_LEN, MAX_LEN, MAX_TEMPO = 30.0, 40.0, 1.15
# 4. Text never cut: enforced in anim/src/parts/Text.tsx (fitSize, paragraphSize, gradientTitle);
#    text_check.png (full-size title + narration crops of every scene and thumbnail) must be inspected.


def _fit_length(wav, segs, total, work, external=False):
    """Speed the voice up just enough to end under MAX_LEN, scaling all timings with it."""
    if external or total <= MAX_LEN:  # a video for someone else keeps its own length
        return wav, segs, total
    k = min(MAX_TEMPO, total / (MAX_LEN - 1.0))
    out = os.path.join(work, "voice_fit.wav")
    subprocess.run([FFMPEG, "-y", "-v", "error", "-i", wav, "-af", f"atempo={k:.4f}", out], check=True)
    segs = [dict(start=g["start"] / k, dur=g["dur"] / k, words=[[w, a / k, b / k] for w, a, b in g["words"]]) for g in segs]
    print(f"  voice sped up x{k:.3f} to fit {MAX_LEN:.0f}s ({total:.1f}s -> {total / k:.1f}s)")
    if total / k > MAX_LEN:
        print("  WARNING: script still too long for 40 s, shorten it")
    return out, segs, total / k


def _probe(video):
    r = subprocess.run([FFMPEG, "-i", video], capture_output=True, text=True).stderr
    import re
    m = re.search(r"Video:.*?(\d{3,4})x(\d{3,4})", r)
    return (int(m.group(1)), int(m.group(2))) if m else None


# Phone safe zone, same numbers as SAFE_* in anim/src/parts/Text.tsx.
SAFE_X, SAFE_TOP, SAFE_BOTTOM = 170, 190, 1490


def text_check(video, scenes, thumbs, out):
    """Full-size crops of every scene's title + narration (and the thumbnails' titles) for inspection."""
    from PIL import Image
    tiles = []
    for s in scenes:
        t = s["start"] + min(1.2, s["dur"] * 0.5)
        raw = subprocess.run([FFMPEG, "-v", "error", "-ss", f"{t:.2f}", "-i", video, "-frames:v", "1",
                              "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
        if len(raw) == FORMAT[0] * FORMAT[1] * 3:
            im = Image.frombytes("RGB", FORMAT, raw)
            tiles.append(im.crop((0, 130, 1080, 760)))
    for p in thumbs:
        if os.path.exists(p):
            tiles.append(Image.open(p).convert("RGB").resize(FORMAT).crop((0, 150, 1080, 780)))
    if not tiles:
        return None
    from PIL import ImageDraw
    for tl in tiles:  # phone safe-zone edges (SAFE_X in Text.tsx): no letter may cross the red lines
        d = ImageDraw.Draw(tl)
        for x in (SAFE_X, FORMAT[0] - SAFE_X):
            d.line([(x, 0), (x, tl.height)], fill=(255, 40, 40), width=3)
    sheet = Image.new("RGB", (1080 * 2, 630 * ((len(tiles) + 1) // 2)), (255, 0, 255))
    for i, tl in enumerate(tiles):
        sheet.paste(tl, ((i % 2) * 1080, (i // 2) * 630))
    sheet = sheet.resize((sheet.width // 2, sheet.height // 2))
    sheet.save(out)
    return out


def _frame_stats(video, t):
    """Mean brightness (0-255) and colour saturation (0-1) of one frame."""
    import numpy as np
    raw = subprocess.run([FFMPEG, "-v", "error", "-ss", f"{t:.2f}", "-i", video, "-frames:v", "1", "-vf", "scale=270:480",
                          "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
    if len(raw) != 270 * 480 * 3:
        return None
    a = np.frombuffer(raw, np.uint8).reshape(480, 270, 3).astype(float) / 255
    lum = float((0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]).mean() * 255)
    mx, mn = a.max(2), a.min(2)
    return lum, float(((mx - mn) / np.maximum(mx, 1e-6)).mean())


def hook_check(video, scenes, first):
    """HOOK RULES (CLAUDE.md) checked on the rendered file: the first second must be bright and colourful,
    the voice must start at once, and scene 1 must be a 2-4 word title without a sub. Warnings only."""
    out, ok = [], True
    for t in (0.0, 0.5, 1.5):
        st = _frame_stats(video, t)
        if not st:
            continue
        lum, sat = st
        bad = lum < 70 or (sat < 0.3 and not scenes[0].get("clip"))
        ok &= not bad
        out.append(f"t={t:.1f}s brightness {lum:.0f} colour {sat:.2f}" + ("  <-- too dark/pale for a hook" if bad else ""))
    w = scenes[0]["words"]
    if w and w[0][1] > 0.4:
        ok = False; out.append(f"voice starts at {w[0][1]:.2f}s (should say the claim from 0.0 s)")
    n = len((first.get("title") or "").split())
    if not 2 <= n <= 4 or first.get("sub"):
        ok = False; out.append(f"scene 1 title has {n} words{' and a sub' if first.get('sub') else ''} (rule: 2-4 words, no sub)")
    return [f"hook check: {'OK' if ok else 'LOOK AT THIS'}"] + ["  " + x for x in out]


def _srt_time(t):
    ms = int(round(t * 1000)); h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def write_srt(segs, path, n=4):
    lines, k = [], 1
    for sg in segs:
        w = sg["words"]
        for i in range(0, len(w), n):
            ch = w[i:i + n]
            end = w[i + n][1] if i + n < len(w) else sg["start"] + sg["dur"] - 0.05
            lines.append(f"{k}\n{_srt_time(ch[0][1])} --> {_srt_time(end)}\n{' '.join(x[0] for x in ch)}\n")
            k += 1
    open(path, "w", encoding="utf-8").write("\n".join(lines))


def _npx(args, tries=3):
    """Remotion CLI. Fonts load from Google on each render: give them time, retry on a hiccup."""
    for i in range(tries):
        r = subprocess.run("npx " + args + " --timeout=90000", cwd=ANIM, shell=True)
        if r.returncode == 0:
            return
        print(f"  render attempt {i + 1} failed, retrying...")
    raise RuntimeError("Remotion failed: " + args[:80])


def _prep_clips(topic, segs, work, pub, slug):
    """Hybrid videos: scenes with "clip": {"q": query, "pick": n, "start": s, "focus": x} play real, free-licensed
    footage (Pixabay / Wikimedia Commons, fetched by `wild.py fetch`) under the scene's overlay drawing.
    Each clip is cut to the scene length (looped if short), cropped to 9:16 around `focus` and made silent.
    Returns {scene index: public path}. Credits are written by upload.py from the same manifests."""
    from . import media
    clips = {}
    for i, (sg, sc) in enumerate(zip(segs, topic["scenes"])):
        c = sc.get("clip")
        if not c:
            continue
        items = media.fetch_query(c["q"], topic["queries"][c["q"]], os.path.join(work, "media"))
        it = items[c.get("pick", 0)]
        lic = it.get("license", "")
        if not (lic in ("Pixabay Content License", "Pexels License") or media.NO_CREDIT.search(lic)):
            raise RuntimeError(f"scene {i + 1}: clip {c['q']}[{c.get('pick', 0)}] is {lic}, which needs a credit; "
                               "use only CC0 / public domain / Pixabay (owner 2026-12-11)")
        if "ai generated" in it.get("title", "").lower():
            raise RuntimeError(f"scene {i + 1}: clip {c['q']}[{c.get('pick', 0)}] is AI-generated, pick another")
        need = sg["dur"] + 1.2
        fx = c.get("focus", 0.5)
        dst = os.path.join(pub, f"clip_{i}.mp4")
        if it.get("kind") == "image":
            # a real photo (no free video exists, e.g. opossum): 9:16 crop around focus + a slow, smooth zoom
            # ("zoom": "in" default, or "out"). The scale runs per frame, so the move has no zoompan jitter.
            fy = c.get("focus_y", 0.5)
            z = f"(162-162*t/{need:.2f})" if c.get("zoom") == "out" else f"(162*t/{need:.2f})"  # extra width, px
            vf = (f"scale=1242:2208:force_original_aspect_ratio=increase:flags=lanczos,"
                  f"crop=1242:2208:'max(0,min(iw-1242,iw*{fx}-621))':'max(0,min(ih-2208,ih*{fy}-1104))',"
                  f"fps=30,scale=w='2*trunc((1080+{z})/2)':h=-2:eval=frame:flags=bicubic,"
                  f"crop=1080:1920:'(iw-1080)/2':'(ih-1920)/2',setsar=1")
            cmd = [FFMPEG, "-y", "-v", "error", "-loop", "1", "-i", it["path"]]
        else:
            vf = (f"scale=-2:1920:flags=lanczos,crop=1080:1920:'max(0,min(iw-1080,iw*{fx}-540))':0,"
                  f"scale=1080:1920,setsar=1,fps=30")
            cmd = [FFMPEG, "-y", "-v", "error", "-stream_loop", "-1", "-ss", str(c.get("start", 0)), "-i", it["path"]]
        if c.get("eq"):                                # e.g. "gamma=1.3:saturation=1.25" to lift a dark hook clip
            vf += f",eq={c['eq']}"
        subprocess.run(cmd + ["-t", f"{need:.2f}", "-vf", vf, "-an", "-c:v", "libx264", "-crf", "18", "-preset", "fast",
                              "-pix_fmt", "yuv420p", dst], check=True)
        clips[i] = f"{slug}/clip_{i}.mp4"
    return clips


_DEVA = re.compile("[\u0900-\u097F]")


def hinglish_check(topic):
    """Hindi channel (owner's order 2026-12-11): ALL on-screen text is Hinglish (Hindi in English letters).
    Only the voice script (scene "hi") stays in Devanagari, for correct pronunciation. Checks titles, subs,
    thumbnails and the text inside the scene components the topic uses. Returns a list of problems."""
    errs = []
    for where, items in (("scene", topic.get("scenes", [])), ("thumb", topic.get("thumbs", []))):
        for i, it in enumerate(items, 1):
            for k in ("title", "sub"):
                if _DEVA.search(it.get(k) or ""):
                    errs.append(f"{where} {i} {k} {it[k]!r}")
            for k in ("counter", "map"):
                if _DEVA.search(str((it.get(k) or {}).get("label", ""))):
                    errs.append(f"{where} {i} {k} label")
    used = {it.get("visual") for it in topic.get("scenes", []) + topic.get("thumbs", [])} - {None}
    parts = os.path.join(ANIM, "src", "parts")
    srcs = {fn: open(os.path.join(parts, fn), encoding="utf-8").read().splitlines()
            for fn in sorted(os.listdir(parts)) if fn.endswith(".tsx")}
    comps = set()                                   # component names the used visuals map to (e.g. hb_hook: HbHook)
    for lines in srcs.values():
        for ln in lines:
            for v in used:
                m = re.search(rf"\b{re.escape(v)}\s*:\s*([A-Za-z_]\w*)", ln)
                if m:
                    comps.add(m.group(1))
    top = re.compile(r"^(export )?(const|function) ")
    for fn, lines in srcs.items():                  # scan only those components' own code (not other videos' scenes)
        inside = False
        for n, line in enumerate(lines, 1):
            if top.match(line):
                inside = any(re.match(rf"^(export )?(const|function) {c}\b", line) for c in comps)
            code = line.split("//")[0]
            if inside and _DEVA.search(code):
                errs.append(f"{fn}:{n} {code.strip()[:70]}")
    return errs


def do_anim(topic, preview=False):
    slug = topic["slug"]
    work = os.path.join(ROOT, "build", slug); out = os.path.join(ROOT, "output", slug)
    pub = os.path.join(ANIM, "public", slug)
    for p in (work, out, pub):
        os.makedirs(p, exist_ok=True)
    # "external": true = a video for someone else (not our channels): any length, no upload pack.
    external = bool(topic.get("external"))
    if not preview and not external:      # fail early, before spending a voice request
        from . import upload
        errs = upload.check(topic)
        if errs:
            raise RuntimeError("Fix the topic's \"upload\" block first: " + "; ".join(errs))
    st = topic.get("style", {})
    lang = topic.get("lang", "hi")
    if lang == "hi" and not external and not st.get("devanagari_text"):
        errs = hinglish_check(topic)
        if errs:
            raise RuntimeError("Hindi channel on-screen text must be Hinglish (English letters), found Devanagari in: "
                               + "; ".join(errs[:12]) + (f" ... (+{len(errs) - 12} more)" if len(errs) > 12 else ""))

    print("Voice...")
    vcfg = topic.setdefault("style", {}).setdefault("voice", {})
    vcfg[lang] = {**MANDATORY_VOICE, **vcfg.get(lang, {})}
    st = topic["style"]
    wav, segs, total = voice.narrate(topic, lang, work)
    wav, segs, total = _fit_length(wav, segs, total, work, external)
    if st.get("loop_test") and not external:
        # Hindi 5:45 PM loop test (owner OK 2026-12-14): 22-30 s, last line leads back into the hook.
        if not 22.0 <= total <= 30.0:
            print(f"  LOOK AT THIS: loop test wants 22-30 s, got {total:.1f}s; adjust the script")
    elif total < MIN_LEN and not external:
        print(f"  NOTE: {total:.1f}s is under {MIN_LEN:.0f}s, consider a longer script")
    shutil.copy(wav, os.path.join(pub, "voice.wav"))

    print("Music + sfx...")
    pts = [(0.0, 0.5)] + [(sg["start"] + sg["dur"] / 2, sc.get("intensity", 0.45)) for sg, sc in zip(segs, topic["scenes"])] + [(total + 3, 0.2)]
    m = musicgen.generate(total, pts, os.path.join(work, "music.wav"), mood=st.get("music", "deep"))
    shutil.copy(m, os.path.join(pub, "music.wav"))
    sfx.make_all(os.path.join(ANIM, "public", "sfx"))
    paper_texture.ensure(os.path.join(ANIM, "public", "fx", "paper.png"))  # cinematic finish (Finish.tsx)
    drums = None
    if st.get("drums"):
        sfx.drum_loop(total, st.get("bpm", 84), os.path.join(pub, "drums.wav"))
        drums = f"{slug}/drums.wav"
    if st.get("ambience") == "wind":
        sfx.wind_loop(total, os.path.join(pub, "wind.wav"))
        drums = f"{slug}/wind.wav"

    clips = _prep_clips(topic, segs, work, pub, slug)
    scenes = []
    for sg, sc in zip(segs, topic["scenes"]):
        scenes.append(dict(start=sg["start"], dur=sg["dur"], text=sc[lang], words=sg["words"],
                           title=sc.get("title"), sub=sc.get("sub"), visual=sc.get("visual", "outro"),
                           mood=sc.get("mood", "dusk"), highlight=sc.get("highlight", []),
                           counter=sc.get("counter"), sfx=sc.get("sfx", []),
                           clip=clips.get(len(scenes)),
                           **{k: sc[k] for k in ("in", "cam", "fg", "map") if k in sc}))  # cinematic options
    props = dict(total=round(total + 0.3, 2), voice=f"{slug}/voice.wav", music=f"{slug}/music.wav",
                 musicVol=st.get("music_vol", 0.22), drums=drums, scenes=scenes, thumb=topic.get("thumb"),
                 particles=st.get("particles", "ember"), captions=st.get("captions", lang != "hi"),
                 finish=st.get("finish", True))  # Hindi channel: no on-screen subtitles (owner 2026-12-09)
    pfile = os.path.join(work, "props.json")
    json.dump(props, open(pfile, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"Script length {total:.1f}s, {len(scenes)} scenes")

    raw = os.path.join(work, "render_raw.mp4")
    scale = " --scale=0.5" if preview else ""
    cores = int(os.environ.get("WILD_CONCURRENCY") or max(1, (os.cpu_count() or 4) // 2))
    print("Rendering animation (Remotion)...")
    _npx(f'remotion render src/index.ts Story "{raw}" --props="{pfile}" --concurrency={cores}{scale} --crf=18 --log=warn')

    video = os.path.join(out, f"{slug}{'_preview' if preview else ''}.mp4")
    subprocess.run([FFMPEG, "-y", "-v", "error", "-i", raw, "-c:v", "copy", "-af", "loudnorm=I=-14:TP=-1.5",
                    "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", video], check=True)
    mids = [s["start"] + s["dur"] * 0.6 for s in scenes]
    sheet = render.review_sheet(video, mids, os.path.join(work, "review.png"), [f"{i + 1}: {t:.1f}s" for i, t in enumerate(mids)],
                                safe=(SAFE_X, SAFE_TOP, FORMAT[0] - SAFE_X, SAFE_BOTTOM))
    if not preview and external:                      # our own Shorts: only <slug>.mp4 + upload.md (owner 2026-12-11)
        if lang != "hi":
            write_srt(segs, os.path.join(out, "subtitles.srt"))
        for i, th in enumerate(topic.get("thumbs", [None])[:2]):
            p2 = dict(props, thumb=th) if th else props
            tf = os.path.join(work, f"thumb_props_{i}.json")
            json.dump(p2, open(tf, "w", encoding="utf-8"), ensure_ascii=False)
            _npx(f'remotion still src/index.ts Thumbnail "{os.path.join(out, f"thumbnail_{i + 1}.png")}" --props="{tf}" --log=warn')
    for line in hook_check(video, scenes, topic["scenes"][0]):
        print("  " + line)
    if not preview:
        size = _probe(video)
        if size != FORMAT:
            raise RuntimeError(f"Wrong format {size}, must be {FORMAT} (9:16)")
        thumbs = [os.path.join(out, f"thumbnail_{i + 1}.png") for i in range(2)] if external else []
        tc = text_check(video, scenes, thumbs, os.path.join(work, "text_check.png"))
        print(f"  format {size[0]}x{size[1]} (9:16) OK\n  text check: {tc}")
    if not preview and not external:
        from . import upload
        print(f"  upload pack: {upload.write(topic, out, total)}")  # clip credits go inside upload.md
    print(f"{video} ({total:.1f}s)\n  review: {sheet}")
    return video, total
