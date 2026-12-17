"""Long 16:9 videos (1920x1080), e.g. a mythology ranking for someone else ("external").

Same voice as the channel (Gemini Algenib), but read one SECTION at a time (a 14-minute script is too
long for one TTS take), then joined with a short breath between sections. Visuals: Remotion "Epic"
composition (anim/src/epic/), driven by each scene's "set" / "bg" + "cast" + "fx" fields.

  python wild.py epic  <topic.json>            # voice + music + full render + thumbnails
  python wild.py epic  <topic.json> --prep     # voice + music + props only (no render)
  python wild.py epic  <topic.json> --frames 0-300 --scale 0.5   # quick partial check
"""
import json, os, re, shutil, subprocess, unicodedata, wave
import numpy as np
from .config import ROOT, FFMPEG, SR, LANGS
from . import voice, music as musicgen, sfx
from .anim import MANDATORY_VOICE, ANIM, _npx

EW, EH = 1920, 1080
STYLE = ("Read the following Hindi script aloud as a gripping Indian male storyteller narrating an epic Mahabharat "
         "ranking video on YouTube: confident, dramatic, full of awe and suspense, warm and conversational, smooth "
         "continuous flow with only short natural pauses. Speak only the script.")

# default sound effects per set piece: (seconds into the scene, name)
SET_SFX = {"rank": [(0.0, "impact"), (0.05, "whoosh")], "title": [(0.0, "impact")], "countdown": [(0.1, "impact")],
           "astra": [(0.2, "whoosh"), (-1, "impact")], "shakti": [(0.3, "whoosh"), (-1, "impact")],
           "verdict": [(0.3, "chime")], "vs": [(0.0, "impact")], "chakravyuh": [(0.2, "whoosh")],
           "board": [(0.2, "whoosh")], "onevsmany": [(-1, "impact")], "kavach": [(0.4, "chime")]}


def _norm(s):
    s = unicodedata.normalize("NFC", s)
    return re.sub(r"[।,?!.:“”\"'‘’]", "", s)


def narrate(topic, work):
    cfg = {**LANGS["hi"], **MANDATORY_VOICE, "max_gap": 0.55, "style": STYLE, **topic.get("style", {}).get("voice", {}).get("hi", {})}
    gap = topic.get("style", {}).get("gap", 0.7)
    parts, segs, t = [], [], 0.0
    for i, sec in enumerate(topic["sections"]):
        sw = os.path.join(work, f"sec{i:02d}")
        os.makedirs(sw, exist_ok=True)
        scenes = [dict(sc) for sc in sec["scenes"]]
        scenes[-1]["pause"] = gap
        print(f"  section {i + 1}/{len(topic['sections'])}: {sec['name']}")
        # a section may override voice settings, e.g. {"model": ...} when the daily quota of the main TTS model ran out
        wav, ss, total = voice._narrate_gemini({"scenes": scenes, "style": {}}, "hi", sw, {**cfg, **sec.get("voice", {})})
        with wave.open(wav, "rb") as w:
            parts.append(np.frombuffer(w.readframes(w.getnframes()), np.int16))
        for g in ss:
            segs.append(dict(start=g["start"] + t, dur=g["dur"],
                             words=[[x, a + t, b + t] for x, a, b in g["words"]]))
        t += total
    pcm = np.concatenate(parts)
    raw = os.path.join(work, "voice_raw.wav")
    with wave.open(raw, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
    out = os.path.join(work, "voice.wav")
    subprocess.run([FFMPEG, "-y", "-v", "error", "-i", raw, "-af", cfg["fx"], "-ar", str(SR), out], check=True)
    return out, segs, len(pcm) / SR


def marks(sc, seg):
    """Times (s, relative to scene start) of the scene's "marks" words: names/items pop in as they are said."""
    want = sc.get("marks") or []
    if not want:
        return []
    words, out, j = seg["words"], [], 0
    for k, m in enumerate(want):
        hit = None
        for i in range(j, len(words)):
            if _norm(words[i][0]) == _norm(m):
                hit = i; break
        if hit is None:
            out.append(seg["dur"] * (k + 1) / (len(want) + 1))
        else:
            out.append(max(0.0, words[hit][1] - seg["start"])); j = hit + 1
    return out


def make_music(topic, segs, total, work):
    """One original score per section (procedural, no samples), joined with 2 s crossfades."""
    secs, k = [], 0
    for sec in topic["sections"]:
        n = len(sec["scenes"])
        a = segs[k]["start"]; b = segs[k + n - 1]["start"] + segs[k + n - 1]["dur"]
        secs.append((a, b, sec)); k += n
    msr, xf = musicgen.SR, 2.0
    mix = np.zeros((int((total + 3) * msr), 2))
    for i, (a, b, sec) in enumerate(secs):
        dur = b - a + xf
        hi = 0.7 if sec.get("rank") in (1, 2, 3) else 0.55 if sec.get("rank") else 0.45
        pts = [(0, hi * 0.8), (dur * 0.5, hi), (dur, hi * 0.85)]
        p = os.path.join(work, f"music_{i:02d}.wav")
        if not os.path.exists(p):
            musicgen.generate(dur, pts, p, mood="deep", seed=11 + i)
        with wave.open(p, "rb") as w:
            x = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, 2).astype(float) / 32767
        s0 = int(max(0, a - xf / 2) * msr)
        x = x[: max(0, min(len(x), len(mix) - s0))]
        env = np.ones(len(x))
        f = int(xf * msr)
        env[:f] = np.linspace(0, 1, f)[: len(env[:f])]
        env[-f:] = np.linspace(1, 0, f)[-len(env[-f:]):]
        mix[s0:s0 + len(x)] += x * env[:, None]
    mix /= np.abs(mix).max() + 1e-9
    out = os.path.join(work, "music.wav")
    with wave.open(out, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(msr)
        w.writeframes((mix * 0.8 * 32767).astype(np.int16).tobytes())
    return out


def _srt(segs, path, n=7):
    def ts(t):
        ms = int(round(t * 1000)); h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); s, ms = divmod(ms, 1000)
        return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"
    lines, k = [], 1
    for sg in segs:
        w = sg["words"]
        for i in range(0, len(w), n):
            ch = w[i:i + n]
            end = w[i + n][1] if i + n < len(w) else ch[-1][2] + 0.3
            lines.append(f"{k}\n{ts(ch[0][1])} --> {ts(end)}\n{' '.join(x[0] for x in ch)}\n"); k += 1
    open(path, "w", encoding="utf-8").write("\n".join(lines))


def review(video, times, out, labels):
    from PIL import Image, ImageDraw, ImageFont
    f = ImageFont.truetype(r"C:\Windows\Fonts\arialbd.ttf", 18)
    W, H = 384, 216
    cols = 6
    rows = (len(times) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * W, rows * (H + 24)), (15, 15, 15))
    d = ImageDraw.Draw(sheet)
    for i, t in enumerate(times):
        raw = subprocess.run([FFMPEG, "-v", "error", "-ss", f"{t:.2f}", "-i", video, "-frames:v", "1", "-vf", f"scale={W}:{H}",
                              "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
        im = Image.frombytes("RGB", (W, H), raw) if len(raw) == W * H * 3 else Image.new("RGB", (W, H))
        x, y = (i % cols) * W, (i // cols) * (H + 24)
        sheet.paste(im, (x, y)); d.text((x + 4, y + H + 2), labels[i], font=f, fill=(255, 220, 0))
    sheet.save(out)
    return out


def do_epic(topic, prep=False, frames=None, scale=None, sections=None):
    """sections=N: only the first N sections (e.g. when the daily voice quota ran out); renders render_partA.mp4."""
    if sections:
        topic = dict(topic, sections=topic["sections"][:int(sections)])
    slug = topic["slug"]
    work = os.path.join(ROOT, "build", slug); out = os.path.join(ROOT, "output", slug)
    pub = os.path.join(ANIM, "public", slug)
    for p in (work, out, pub):
        os.makedirs(p, exist_ok=True)
    print("Voice (one Gemini take per section)...")
    wav, segs, total = narrate(topic, work)
    shutil.copy(wav, os.path.join(pub, "voice.wav"))
    print(f"  {total / 60:.1f} min")
    print("Music + sfx...")
    shutil.copy(make_music(topic, segs, total, work), os.path.join(pub, "music.wav"))
    sfx.make_all(os.path.join(ANIM, "public", "sfx"))

    flat = [(sec, sc) for sec in topic["sections"] for sc in sec["scenes"]]
    scenes = []
    for (sec, sc), sg in zip(flat, segs):
        d = {k: v for k, v in sc.items() if k not in ("hi", "marks")}
        fx = [(sg["dur"] * 0.45 if at < 0 else at, n) for at, n in SET_SFX.get(sc.get("set"), [])]
        if "flash" in sc.get("fx", []):
            fx.append((0.1, "impact"))
        scenes.append(dict(d, start=round(sg["start"], 3), dur=round(sg["dur"], 3), words=sg["words"],
                           marks=marks(sc, sg), rank=sec.get("rank"), sec=sec["name"], sfx=fx))
    props = dict(total=round(total + 0.5, 2), voice=f"{slug}/voice.wav", music=f"{slug}/music.wav", musicVol=0.16,
                 scenes=scenes, ranks=topic["ranks"], honours=topic["honours"], title=topic["title"])
    pfile = os.path.join(work, "props.json")
    json.dump(props, open(pfile, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"  {len(scenes)} scenes, props: {pfile}")
    if prep:
        return
    n = os.cpu_count() or 4                          # normal mode: 1/4 of the cores; --fast: 1/2 (owner 2026-12-14)
    cores = int(os.environ.get("WILD_CONCURRENCY") or max(1, n // 2 if os.environ.get("WILD_FAST") else n // 4))
    raw = os.path.join(work, "render_partA.mp4" if sections else "render_raw.mp4" if not frames else "render_part.mp4")
    extra = (f" --frames={frames}" if frames else "") + (f" --scale={scale}" if scale else "")
    print("Rendering (Remotion, 1920x1080)...")
    _npx(f'remotion render src/index.ts Epic "{raw}" --props="{pfile}" --concurrency={cores} --crf=18 --log=warn{extra}')
    name = f"{slug}.mp4" if not frames else f"{slug}_part.mp4"
    video = os.path.join(out, name)
    subprocess.run([FFMPEG, "-y", "-v", "error", "-i", raw, "-c:v", "copy", "-af", "loudnorm=I=-14:TP=-1.5",
                    "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", video], check=True)
    if frames or sections:
        print(video); return video
    mids = [s["start"] + s["dur"] * 0.55 for s in scenes]
    sheet = review(video, mids, os.path.join(work, "review.png"), [f"{i + 1}: {int(t // 60)}:{t % 60:04.1f}" for i, t in enumerate(mids)])
    _srt(segs, os.path.join(out, "subtitles.srt"))
    for i, th in enumerate(topic.get("thumbs", [])[:2]):
        tf = os.path.join(work, f"thumb_props_{i}.json")
        json.dump(dict(th, ranks=topic["ranks"]), open(tf, "w", encoding="utf-8"), ensure_ascii=False)
        _npx(f'remotion still src/index.ts EpicThumb "{os.path.join(out, f"thumbnail_{i + 1}.png")}" --props="{tf}" --log=warn')
    r = subprocess.run([FFMPEG, "-i", video], capture_output=True, text=True).stderr
    m = re.search(r"Video:.*?(\d{3,4})x(\d{3,4})", r)
    print(f"  format {m.group(1)}x{m.group(2)}\n{video} ({total / 60:.1f} min)\n  review: {sheet}")
    return video
