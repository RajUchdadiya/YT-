"""Checks that stop the same mistake from happening twice (owner 2026-12-31: every video must be our 100%).

script(topic)          before a voice request: flat or hard-to-speak writing, missing acting directions
video(...)             after the render: sound, silences, black / frozen pictures, every scene's words really heard
Both return lists of lines; a line starting with "FIX" must be solved before delivering, "LOOK" must be judged by eye/ear.
"""
import os, re, subprocess
from concurrent.futures import ThreadPoolExecutor
from .config import FFMPEG

# Words that fill time without telling anything: rewrite the line instead.
FLAT = {"hi": ["दरअसल", "वास्तव में", "आपको बता दें", "क्या आप जानते हैं", "यह एक", "ये एक ऐसा", "काफ़ी", "बहुत ही", "इसके अलावा",
               "के बारे में", "माना जाता है", "द्वारा", "अत्यंत", "विभिन्न", "महत्वपूर्ण"],
        "en": ["actually", "did you know", "in fact", "basically", "it is known", "very", "various", "in addition", "furthermore"]}


def _scenes(topic):
    return topic.get("scenes") or [c for sec in topic.get("sections", []) for c in sec["scenes"]]


def script(topic):
    lang = topic.get("lang", "hi")
    sc, out = _scenes(topic), []
    n = lambda s: len(s.split())
    acts = [s.get("act") for s in sc]
    for i, s in enumerate(sc, 1):
        t = s[lang]
        if not s.get("act"):
            out.append(f"FIX scene {i}: no \"act\" (how the line is spoken)")
        elif n(s["act"]) > 9:
            out.append(f"FIX scene {i}: act has {n(s['act'])} words; keep 2-8, long directions make the voice drift")
        elif re.search(r"whisper|breath|silent|murmur", s["act"], re.I):
            out.append(f"LOOK scene {i}: act {s['act']!r}: whispering came out 8 dB too quiet and lost the voice; prefer \"low, tense\"")
        elif not s["act"].isascii():
            out.append(f"FIX scene {i}: act must be in English")
        for line in re.split(r"(?<=[।?!.])\s+", t):
            if n(line) > 18:
                out.append(f"LOOK scene {i}: {n(line)}-word sentence, split it: {line[:60]}...")
        for w in FLAT[lang]:
            if re.search(rf"(^|\s){re.escape(w)}(\s|[,।?!.]|$)", t, re.I):
                out.append(f"LOOK scene {i}: flat words \"{w}\"")
        if "..." in t or "…" in t:
            out.append(f"FIX scene {i}: \"...\" makes odd stops in the voice")
        if lang == "hi" and re.search(r"[A-Za-z0-9]", t):
            out.append(f"FIX scene {i}: English letters or digits in the Hindi script, write them as spoken words")
    for i in range(len(sc) - 2):
        first = [s[lang].split()[0].strip(",") for s in sc[i:i + 3]]
        if len(set(first)) == 1:
            out.append(f"LOOK scenes {i + 1}-{i + 3}: all start with \"{first[0]}\"")
    turns = sum(1 for a in acts if a and a != "plain")
    if len(sc) >= 5 and turns > len(sc) * 0.6:
        out.append(f"LOOK: {turns} of {len(sc)} scenes are acted: jumps in tone sound like bad acting; use \"plain\" for most lines and act only where the story turns")
    if len(sc) >= 5 and len(set(acts)) == 1:
        out.append("LOOK: one act for the whole story sounds flat")
    if not any("?" in s[lang] for s in sc[:3]):
        out.append("LOOK: no question or open promise in the first 3 scenes")
    return out


def _ff(args):
    return subprocess.run([FFMPEG, "-hide_banner", "-nostats", *args, "-f", "null", "-"], capture_output=True, text=True,
                          encoding="utf-8", errors="replace").stderr


def _heard(script_words, heard):
    from . import align
    return align.quality(script_words, heard)


def _by_scene(path, scenes, lang, most=12.0):
    """Word timings of the finished sound, heard in parts of up to ~12 s cut where a scene starts."""
    from . import align
    cuts, end = [0.0], scenes[-1]["start"] + scenes[-1]["dur"] + 0.5
    for s, n in zip(scenes[1:], scenes[2:] + [None]):
        if (n["start"] if n else end) - cuts[-1] > most:
            cuts.append(s["start"])
    out = []
    for a, b in zip(cuts, cuts[1:] + [end]):
        part = f"{path}.part.wav"
        subprocess.run([FFMPEG, "-y", "-v", "error", "-ss", f"{a:.2f}", "-t", f"{b - a:.2f}", "-i", path, "-vn", "-ac", "1", "-ar", "16000", part], check=True)
        out += [(w, x + a, y + a) for w, x, y in align.transcribe(part, lang)]
        os.remove(part)
    return out


def video(path, scenes, lang, holds=None):
    """scenes = [{"start", "dur", "words": [[w, a, b]], "visual"}], from the render's props. Runs its parts side by side."""
    from . import align
    wav = path + ".check.wav"
    subprocess.run([FFMPEG, "-y", "-v", "error", "-i", path, "-vn", "-ac", "1", "-ar", "16000", wav], check=True)
    small = "scale=320:-2,"
    try:
        with ThreadPoolExecutor(3) as ex:
            loud = ex.submit(_ff, ["-i", path, "-vn", "-af", "silencedetect=n=-45dB:d=0.8,ebur128=peak=true"])
            pic = ex.submit(_ff, ["-i", path, "-an", "-vf", small + "blackdetect=d=0.25:pix_th=0.10,freezedetect=n=0.0005:d=2"])
            ear = ex.submit(align.transcribe, wav, lang)
            loud, pic, heard = loud.result(), pic.result(), ear.result()
    finally:
        os.remove(wav)
    out = []
    at = lambda t: next((f"scene {i + 1} {s.get('visual') or ''}".strip() for i, s in enumerate(scenes) if s["start"] <= t < s["start"] + s["dur"]), "end")
    tail = loud[loud.rfind("Summary:"):]
    lufs, peak = re.search(r"I:\s*(-?[\d.]+) LUFS", tail), re.search(r"Peak:\s*(-?[\d.]+) dBFS", tail)
    if lufs and not -16.5 <= float(lufs[1]) <= -12.5:
        out.append(f"FIX loudness {lufs[1]} LUFS (aim -14)")
    if peak and float(peak[1]) > -0.8:
        out.append(f"FIX sound peak {peak[1]} dBFS, may crackle")
    for m in re.finditer(r"black_start:([\d.]+) black_end:([\d.]+)", pic):
        out.append(f"FIX black picture {float(m[1]):.1f}-{float(m[2]):.1f}s ({at(float(m[1]))})")
    for m in re.finditer(r"freeze_start: ([\d.]+)", pic):
        out.append(f"LOOK picture stands still from {float(m[1]):.1f}s ({at(float(m[1]))})")
    words = [w for s in scenes for w in s["words"]]
    if words and words[0][1] > 0.35:
        out.append(f"FIX voice starts late, {words[0][1]:.2f}s")
    q = _heard([w[0] for w in words], heard)
    if q < 0.6 and len(scenes) > 1:                 # whisper itself sometimes garbles a whole take (chhachhundar_hi 2027-01-01:
        h2 = _by_scene(path, scenes, lang)          # 13% in one go, 72-87% in parts): listen again in parts cut between scenes
        q2 = _heard([w[0] for w in words], h2)
        if q2 > q:
            print(f"  heard again in parts: {q2:.0%} (in one go {q:.0%})")
            q, heard = q2, h2
    if q < (0.6 if lang == "en" else 0.5):
        out.append(f"FIX speech hard to hear in the finished video ({q:.0%} recognised)")
    t = scenes[0]["start"] if scenes else 0         # words that should be there, but nothing was heard for 2+ s
    for h in [*heard, ("", scenes[-1]["start"] + scenes[-1]["dur"], 0)] if scenes else []:
        lost = [w[0] for w in words if w[1] >= t - 0.1 and w[2] <= h[1] + 0.1]
        if h[1] - t > 2.0 and len(lost) >= 4:
            out.append(f"FIX no speech heard {t:.1f}-{h[1]:.1f}s, should say: {' '.join(lost[:8])}")
        t = max(t, h[2])
    for m in re.finditer(r"silence_start: ([\d.]+)[\s\S]*?silence_duration: ([\d.]+)", loud):
        out.append(f"LOOK total silence (no music either) for {float(m[2]):.1f}s at {float(m[1]):.1f}s: only right if it is an acted silence")
    for i, s in enumerate(scenes):                  # a skipped or swallowed line hides inside a good total
        if len(s["words"]) < 4:
            continue
        a, b = s["start"] - 0.3, s["start"] + s["dur"] + 0.3
        k = _heard([w[0] for w in s["words"]], [h for h in heard if h[1] < b and h[2] > a])
        if k < 0.35:
            out.append(f"LOOK scene {i + 1} {s.get('visual') or ''}: only {k:.0%} of its words recognised, listen for a skipped or unclear line")
        wps = len(s["words"]) / max(0.1, s["words"][-1][2] - s["words"][0][1])
        if not 1.2 < wps < 5.2:
            out.append(f"LOOK scene {i + 1} {s.get('visual') or ''}: {wps:.1f} words a second, odd pace")
        gap = max((y[1] - x[2] for x, y in zip(s["words"], s["words"][1:])), default=0)
        if gap > 0.9:
            out.append(f"FIX scene {i + 1}: {gap:.1f}s silence in the middle of the line")
    head = f"QUALITY GATE: {'FIX BEFORE DELIVERING' if any(x.startswith('FIX') for x in out) else 'PASS'}"
    info = f" ({lufs[1] if lufs else '?'} LUFS, peak {peak[1] if peak else '?'} dBFS, {q:.0%} of the words recognised)"
    return [head + info] + ["  - " + x for x in out]
