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
# 3. Length: free (owner 2026-12-23), never time-stretched; over the Shorts limit the story must be cut.
MIN_LEN, MAX_LEN, MAX_TEMPO = 15.0, 175.0, 1.15  # owner 2026-12-23: no fixed length; YouTube Shorts allow up to 3 min
# 4. Text never cut: enforced in anim/src/parts/Text.tsx (fitSize, paragraphSize, gradientTitle);
#    text_check.png (full-size title + narration crops of every scene and thumbnail) must be inspected.


def _fit_length(wav, segs, total, work, external=False):
    """No speed-up, ever (owner 2026-12-23): a short video gets a shorter story, never a faster voice.
    Only refuses a voice longer than the YouTube Shorts limit."""
    if not external and total > MAX_LEN:
        raise RuntimeError(f"voice is {total:.0f}s, over the Shorts limit: shorten the story (no speed-up allowed)")
    return wav, segs, total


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


def hook_sheet(video, dst):
    """The first second as 4 big frames (0, 0.25, 0.5, 1.0 s). Brightness numbers cannot tell whether a viewer
    understands frame 0: owl_head_en passed the hook check but opened on a close-up of feathers (39.5% stayed).
    Look at this sheet for every video: the whole animal and the strange thing must be readable at 0.0 s."""
    sel = "+".join(f"eq(n\\,{n})" for n in (0, 7, 15, 30))
    subprocess.run([FFMPEG, "-y", "-v", "error", "-i", video, "-vf", f"select='{sel}',scale=405:720,tile=4x1",
                    "-frames:v", "1", dst], check=True)
    return dst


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
        if it.get("kind") == "image" and not c.get("wide"):
            # a real photo (no free video exists, e.g. opossum): 9:16 crop around focus + a slow, smooth zoom
            # ("zoom": "in" default, or "out"). The scale runs per frame, so the move has no zoompan jitter.
            fy = c.get("focus_y", 0.5)
            # extra width, px; clamped to 0..162: the last frame can fall just past `need`, and a width under 1080
            # made the 1080x1920 crop crash ffmpeg (0xC0000005) on "zoom": "out" (otter_hands_en, 2026-12-16)
            z = (f"max(0,162-162*t/{need:.2f})" if c.get("zoom") == "out" else f"min(162,162*t/{need:.2f})")
            # "rot": 90 / -90 / 180 turns a top-down landscape photo upright (two otters side by side fit 9:16 that way).
            # Done with PIL: ffmpeg's transpose crashed (0xC0000005) when started from Python on this PC.
            src = it["path"]
            if c.get("rot"):
                from PIL import Image
                src = f"{os.path.splitext(it['path'])[0]}_rot{c['rot']}.png"
                if not os.path.exists(src):
                    Image.open(it["path"]).convert("RGB").rotate(-int(c["rot"]), expand=True).save(src)
            vf = (f"scale=1242:2208:force_original_aspect_ratio=increase:flags=lanczos,"
                  f"crop=1242:2208:'max(0,min(iw-1242,iw*{fx}-621))':'max(0,min(ih-2208,ih*{fy}-1104))',"
                  f"fps=30,scale=w='2*trunc((1080+{z})/2)':h=-2:eval=frame:flags=bicubic,"
                  f"crop=1080:1920:'(iw-1080)/2':'(ih-1920)/2',setsar=1")
            cmd = [FFMPEG, "-y", "-v", "error", "-loop", "1", "-i", src]
        elif c.get("wide"):
            # "wide": k (e.g. 1.4) zooms the clip out by k when the animal fills the source frame so a plain 9:16 crop
            # shows only fur/feathers. The sharp clip sits in the middle, a blurred copy fills the bands above and below.
            h = int(1920 / float(c["wide"])) // 2 * 2
            vf = (f"split[a][b];[a]scale=-2:1920,crop=1080:1920:'max(0,min(iw-1080,iw*{fx}-540))':0,"
                  f"boxblur=40:2,eq=brightness=-0.06[bg];"
                  f"[b]scale=-2:{h}:flags=lanczos,crop=1080:{h}:'max(0,min(iw-1080,iw*{fx}-540))':0[fg];"
                  f"[bg][fg]overlay=0:{(1920 - h) // 2},setsar=1,fps=30")
            # also for a landscape photo whose animal sits low in the frame (sea otter mother, 2026-12-16)
            cmd = ([FFMPEG, "-y", "-v", "error", "-loop", "1", "-i", it["path"]] if it.get("kind") == "image" else
                   [FFMPEG, "-y", "-v", "error", "-stream_loop", "-1", "-ss", str(c.get("start", 0)), "-i", it["path"]])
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
            code = re.sub(r"\bat\(sc, '[^']*'", "at(sc, ''", code)  # spoken-word timing lookup, never drawn on screen
            if inside and _DEVA.search(code):
                errs.append(f"{fn}:{n} {code.strip()[:70]}")
    return errs


def _sfx_times(items, sg):
    """[at, name, volume?]: `at` is seconds into the scene, or "@word" / "@word:2" / "@word+0.3" = when that
    word is spoken (its nth time), so sounds hit exactly with the action."""
    out = []
    for it in items:
        at = it[0]
        if isinstance(at, str):
            m = re.match(r"@([^:+\-]+)(?::(\d+))?([+-][\d.]+)?$", at)
            hits = [a for w, a, b in sg["words"] if m.group(1).lower() in w.lower()]
            n = int(m.group(2) or 1)
            if len(hits) < n:
                raise RuntimeError(f"sfx {at}: word not found in {[w for w, a, b in sg['words']]}")
            at = max(0.0, hits[n - 1] - sg["start"] + float(m.group(3) or 0))
        out.append([round(at, 3), *it[1:]])
    return out


def _like(spec, sg):
    """Scene "like": "@word" or {"at": "@word", "text": "..."}: the like button pops on that word (LikePop.tsx)."""
    if not spec:
        return None
    if not isinstance(spec, dict):
        spec = {"at": spec}
    out = {"at": _sfx_times([[spec["at"], ""]], sg)[0][0]}
    if spec.get("text"):
        out["text"] = spec["text"]
    return out


def quality_gate(video, topic, scenes, lang, total, vc):
    """Small things that quietly fail a Short, checked on the FINAL file (owner 2026-12-23: "chote chote effect hee
    daily hmare video ko fail kar rahe he"). Prints PASS or a list of problems to fix before delivering."""
    from . import align
    bad = []
    if float(vc.get("tempo", 1.0)) > 1.0:
        bad.append(f"voice sped up (tempo {vc['tempo']})")
    nwords = sum(len(sc[lang].split()) for sc in topic["scenes"])
    wpm = nwords / max(total, 1) * 60
    if lang == "en" and wpm > 175:
        bad.append(f"English speech {wpm:.0f} words/min (aim 150-165)")
    w0 = scenes[0]["words"][0][1] if scenes[0]["words"] else 0
    if w0 > 0.35:
        bad.append(f"voice starts late at {w0:.2f}s (hook must speak from 0.0 s)")
    gaps = [(b[1] - a[2], a[0]) for sc in scenes for a, b in zip(sc["words"], sc["words"][1:]) if b[1] - a[2] > 0.9]
    if gaps:
        bad.append(f"{len(gaps)} long silence(s) inside the speech (longest {max(gaps)[0]:.1f}s)")
    try:                                            # can the words still be heard over music + sfx?
        tmp = os.path.join(os.path.dirname(video), "_qc.wav")
        subprocess.run([FFMPEG, "-y", "-v", "error", "-i", video, "-vn", "-ac", "1", "-ar", "16000", tmp], check=True)
        heard = align.transcribe(tmp, lang)
        os.remove(tmp)
        q = align.quality([w for sc in topic["scenes"] for w in sc[lang].split()], heard)
        if q < (0.6 if lang == "en" else 0.5):
            bad.append(f"speech hard to hear in the final mix (only {q:.0%} recognised): lower music/sfx")
    except Exception as e:
        bad.append(f"could not check speech clarity ({type(e).__name__})")
    return [f"QUALITY GATE: {'PASS' if not bad else 'FIX BEFORE DELIVERING'} ({wpm:.0f} wpm, {total:.1f}s)"] + ["  - " + b for b in bad]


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
    # NEVER speed the voice up to make a video fit (owner 2026-12-23: "short ho to kahani hee short honi chahiye,
    # na ki speed zyada karke"). A short video gets a shorter story, never a faster voice.
    if float(vcfg[lang].get("tempo", 1.0)) > 1.0 and not external:
        raise RuntimeError(f"style.voice.{lang}.tempo = {vcfg[lang]['tempo']}: speeding the voice up is not allowed; "
                           "remove tempo and shorten the story instead")
    if "fast" in vcfg[lang].get("style", "").lower() and lang == "en" and not external:
        raise RuntimeError("the English voice style asks for 'fast' speech: use a clear, relaxed, natural pace")
    st = topic["style"]
    wav, segs, total = voice.narrate(topic, lang, work)
    wav, segs, total = _fit_length(wav, segs, total, work, external)
    # owner 2026-12-23: "duration fix 25 nahi, jitni chahe utni": the story sets the length (Shorts max 3 min)
    print(f"  length {total:.1f}s (no fixed target; the story decides)")
    # Speaking speed (owner 2026-12-23: the English voice was far too fast). Recent Shorts ran at ~200-210 words a
    # minute with tempo 1.06-1.08 and a "fast" style line; cleaner_fish_en (best avg viewed, ~109%) ran at ~159 wpm.
    # Target 150-165 wpm: about 60-70 words for 25 s, no tempo, no "fast" in the style line.
    nwords = sum(len(sc[lang].split()) for sc in topic["scenes"])
    wpm = nwords / max(total, 1) * 60
    print(f"  speaking speed {wpm:.0f} words/min ({nwords} words)" + ("  LOOK AT THIS: too fast, aim 150-165 (fewer words, no tempo)" if wpm > (175 if lang == "en" else 225) and not external else ""))  # Hindi at ~200 is fine (owner)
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
                           counter=sc.get("counter"), sfx=_sfx_times(sc.get("sfx", []), sg),
                           clip=clips.get(len(scenes)), like=_like(sc.get("like"), sg),
                           **{k: sc[k] for k in ("in", "cam", "fg", "map") if k in sc}))  # cinematic options
    props = dict(total=round(total + 0.3, 2), voice=f"{slug}/voice.wav", music=f"{slug}/music.wav",
                 musicVol=st.get("music_vol", 0.22), drums=drums, scenes=scenes, thumb=topic.get("thumb"),
                 particles=st.get("particles", "ember"), captions=st.get("captions", lang != "hi"),
                 finish=st.get("finish", True), look=st.get("look"), three=bool(st.get("three")))  # Hindi channel: no on-screen subtitles (owner 2026-12-09)
    pfile = os.path.join(work, "props.json")
    json.dump(props, open(pfile, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"Script length {total:.1f}s, {len(scenes)} scenes")

    raw = os.path.join(work, "render_raw.mp4")
    gl = " --gl=angle" if st.get("three") else ""      # 3D scenes (anim/src/three) need the graphics chip
    scale = " --scale=0.5" if preview else ""
    n = os.cpu_count() or 4                          # normal mode: 1/4 of the cores; --fast: 1/2 (owner 2026-12-14)
    cores = int(os.environ.get("WILD_CONCURRENCY") or max(1, n // 2 if os.environ.get("WILD_FAST") else n // 4))
    print("Rendering animation (Remotion)...")
    _npx(f'remotion render src/index.ts Story "{raw}" --props="{pfile}" --concurrency={cores}{scale} --crf=18 --log=warn{gl}')

    video = os.path.join(out, f"{slug}{'_preview' if preview else ''}.mp4")
    subprocess.run([FFMPEG, "-y", "-v", "error", "-i", raw, "-c:v", "copy", "-af", "loudnorm=I=-14:TP=-1.5",
                    "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", video], check=True)
    mids = [s["start"] + s["dur"] * 0.6 for s in scenes]
    sheet = render.review_sheet(video, mids, os.path.join(work, "review.png"), [f"{i + 1}: {t:.1f}s" for i, t in enumerate(mids)],
                                safe=(SAFE_X, SAFE_TOP, FORMAT[0] - SAFE_X, SAFE_BOTTOM))
    if not preview and not external and st.get("thumbnail", True):  # one best thumbnail with EVERY video (owner 2026-12-22)
        tf = os.path.join(work, "thumb_props_0.json")
        json.dump(dict(props, thumb=topic.get("thumb")), open(tf, "w", encoding="utf-8"), ensure_ascii=False)
        _npx(f'remotion still src/index.ts Thumbnail "{os.path.join(out, "thumbnail.png")}" --props="{tf}" --log=warn{gl}')
    if not preview and external:                      # our own Shorts: only <slug>.mp4 + upload.md (owner 2026-12-11)
        if lang != "hi":
            write_srt(segs, os.path.join(out, "subtitles.srt"))
        for i, th in enumerate(topic.get("thumbs", [None])[:2]):
            p2 = dict(props, thumb=th) if th else props
            tf = os.path.join(work, f"thumb_props_{i}.json")
            json.dump(p2, open(tf, "w", encoding="utf-8"), ensure_ascii=False)
            _npx(f'remotion still src/index.ts Thumbnail "{os.path.join(out, f"thumbnail_{i + 1}.png")}" --props="{tf}" --log=warn')
    if not preview and not external:
        for line in quality_gate(video, topic, scenes, lang, total, vcfg[lang]):
            print("  " + line)
    for line in hook_check(video, scenes, topic["scenes"][0]):
        print("  " + line)
    print(f"  hook frames: {hook_sheet(video, os.path.join(work, 'hook.png'))}  (look: whole animal + the strange thing at 0.0 s?)")
    if not preview:
        size = _probe(video)
        if size != FORMAT:
            raise RuntimeError(f"Wrong format {size}, must be {FORMAT} (9:16)")
        thumbs = [os.path.join(out, f"thumbnail_{i + 1}.png") for i in range(2)] if external else []
        if not external and st.get("thumbnail", True):
            thumbs = [os.path.join(out, "thumbnail.png")]
        tc = text_check(video, scenes, thumbs, os.path.join(work, "text_check.png"))
        print(f"  format {size[0]}x{size[1]} (9:16) OK\n  text check: {tc}")
    if not preview and not external:
        from . import upload
        print(f"  upload pack: {upload.write(topic, out, total)}")  # clip credits go inside upload.md
    print(f"{video} ({total:.1f}s)\n  review: {sheet}")
    return video, total
