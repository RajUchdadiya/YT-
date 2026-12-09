"""Shots (Ken Burns photos / cropped video), ASS captions, final assembly, review sheets."""
import hashlib, os, random, shutil, subprocess
import numpy as np
from PIL import Image, ImageOps, ImageFilter, ImageDraw, ImageFont
from .config import W, H, FPS, FFMPEG, LANGS, FONT_FILES

ENC = ["-c:v", "libx264", "-preset", "veryfast", "-crf", "17", "-pix_fmt", "yuv420p", "-r", str(FPS),
       "-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
       "-video_track_timescale", "15360"]


def run(cmd, cwd=None):
    r = subprocess.run(cmd, cwd=cwd, capture_output=True, text=True, encoding="utf-8", errors="replace")
    if r.returncode:
        raise RuntimeError(f"ffmpeg failed:\n{' '.join(cmd)}\n{r.stderr[-2000:]}")


# ------------------------------------------------------------------ shots
def _cover(im, w, h):
    return ImageOps.fit(im, (w, h), Image.LANCZOS)


def _fit_blur(im, w, h):
    bg = _cover(im, w // 4, h // 4).filter(ImageFilter.GaussianBlur(12)).resize((w, h), Image.BILINEAR)
    bg = Image.blend(bg, Image.new("RGB", bg.size, (0, 0, 0)), 0.35)
    fg = ImageOps.contain(im, (w, h), Image.LANCZOS)
    bg.paste(fg, ((w - fg.width) // 2, (h - fg.height) // 2))
    return bg


def kenburns(path, dur, out, mode="cover", seed=0, focus=(0.5, 0.5)):
    im = ImageOps.exif_transpose(Image.open(path)).convert("RGB")
    M = 1.2
    CW, CH = int(W * M), int(H * M)
    if mode == "fit":
        canvas = _fit_blur(im, CW, CH)
    else:  # cover, honouring a horizontal/vertical focus point (0..1)
        s = max(CW / im.width, CH / im.height)
        im = im.resize((max(CW, round(im.width * s)), max(CH, round(im.height * s))), Image.LANCZOS)
        x = int((im.width - CW) * focus[0]); y = int((im.height - CH) * focus[1])
        canvas = im.crop((x, y, x + CW, y + CH))
    rnd = random.Random(seed)
    z0, z1 = (1.0, 1.16) if rnd.random() < 0.6 else (1.16, 1.0)
    p0 = (rnd.uniform(-0.8, 0.8), rnd.uniform(-0.6, 0.6)); p1 = (-p0[0] * 0.6, -p0[1] * 0.6)
    n = max(int(round(dur * FPS)), 1)
    proc = subprocess.Popen([FFMPEG, "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                             "-r", str(FPS), "-i", "-", *ENC, out], stdin=subprocess.PIPE)
    for k in range(n):
        u = k / max(n - 1, 1)
        u = 0.7 * u + 0.3 * (0.5 - 0.5 * np.cos(np.pi * u))  # gentle ease, never stops moving
        z = z0 + (z1 - z0) * u
        vw = CW / z; vh = vw * H / W
        cx = CW / 2 + (p0[0] + (p1[0] - p0[0]) * u) * (CW - vw) / 2
        cy = CH / 2 + (p0[1] + (p1[1] - p0[1]) * u) * (CH - vh) / 2
        s = vw / W
        fr = canvas.transform((W, H), Image.AFFINE, (s, 0, cx - vw / 2, 0, s, cy - vh / 2), Image.BICUBIC)
        proc.stdin.write(fr.tobytes())
    proc.stdin.close(); proc.wait()


def video_shot(path, dur, out, mode="cover", start=0.0):
    cover = f"scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H}"
    if mode == "fit":
        vf = (f"split[a][b];[a]{cover},boxblur=30,eq=brightness=-0.12[bg];"
              f"[b]scale={W}:{H}:force_original_aspect_ratio=decrease[fg];[bg][fg]overlay=(W-w)/2:(H-h)/2")
    else:
        vf = cover
    run([FFMPEG, "-y", "-v", "error", "-stream_loop", "-1", "-ss", str(start), "-i", path, "-t", f"{dur:.3f}",
         "-filter_complex", f"[0:v]{vf},fps={FPS},setsar=1[v]", "-map", "[v]", "-an", *ENC, out])


def render_shot(item, dur, mode, seed, focus, start, cache):
    key = hashlib.md5(f"{item['path']}|{dur:.2f}|{mode}|{seed}|{focus}|{start}".encode()).hexdigest()[:12]
    out = os.path.join(cache, f"shot_{key}.mp4")
    if not os.path.exists(out):
        if item["kind"] == "video":
            video_shot(item["path"], dur, out, mode, start)
        else:
            kenburns(item["path"], dur, out, mode, seed, focus)
    return out


# ------------------------------------------------------------------ captions
def _t(x):
    x = max(x, 0); h = int(x // 3600); m = int(x % 3600 // 60); s = x % 60
    return f"{h}:{m:02d}:{s:05.2f}"


STYLE_DEFAULT = dict(captions="pop", grade="punchy", transition=None, xfade=0.5, counter=None, music_vol=0.09)

GRADES = {
    "punchy": "eq=contrast=1.06:saturation=1.18",
    "deep": "colorbalance=rs=-0.06:gs=0.0:bs=0.08:rm=-0.04:bm=0.05:rh=-0.02:bh=0.03,"
            "eq=contrast=1.08:saturation=1.15:brightness=0.025,vignette=angle=PI/5,noise=c0s=5:allf=t",
    "warm": "colorbalance=rs=0.05:bs=-0.05:rm=0.04:bm=-0.03,eq=contrast=1.08:saturation=1.12,"
            "vignette=angle=PI/4.5,noise=c0s=5:allf=t",
}


def style_of(topic):
    return {**STYLE_DEFAULT, **topic.get("style", {})}


def _chunks(words, max_words, max_chars):
    chunks, cur = [], []
    for w in words:
        if cur and (len(cur) >= max_words or len(" ".join(x[0] for x in cur + [w])) > max_chars):
            chunks.append(cur); cur = []
        cur.append(w)
    if cur:
        chunks.append(cur)
    return chunks


def _spread(text, words):
    """Subtitles in another language than the voice: spread the text's words across the spoken span."""
    toks = text.split()
    if not words or not toks:
        return []
    a, b = words[0][1], words[-1][2]
    w = [len(x) + 1 for x in toks]
    cum = np.concatenate([[0], np.cumsum(w)]) / sum(w)
    return [[tok, a + (b - a) * cum[i], a + (b - a) * cum[i + 1]] for i, tok in enumerate(toks)]


def ass(topic, voice_lang, segs, total, out, text_lang=None):
    """voice_lang = language spoken; text_lang = language of on-screen text/subtitles."""
    lang = text_lang or voice_lang
    cfg = LANGS[lang]
    st = style_of(topic)
    story = st["captions"] == "story"
    hi = lang == "hi"
    hf, cf = cfg["head_font"], cfg["cap_font"]
    if story and not hi:
        hf, cf = "Georgia", "Georgia"
    fmt = ("Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, "
           "Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, "
           "MarginL, MarginR, MarginV, Encoding")
    if story:
        styles = [
            f"Style: Cap,{cf},{80 if not hi else 82},&H00FFFFFF,&H000000FF,&H00101010,&HA0000000,-1,0,0,0,100,100,0,0,1,3,2,2,90,90,470,1",
            f"Style: Head,{hf},{132 if not hi else 112},&H00FFFFFF,&H000000FF,&H00000000,&H80000000,-1,0,0,0,100,100,"
            f"{0 if hi else 6},0,1,4,3,5,60,60,0,1",
            f"Style: Count,{hf},64,&H00FFFFFF,&H000000FF,&H00000000,&H80000000,-1,0,0,0,100,100,0,0,1,3,2,8,60,60,150,1",
            "Style: Bar,Arial,10,&H60FFFFFF,&H000000FF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,0,0,7,0,0,0,1"]
    else:
        styles = [
            f"Style: Cap,{cf},86,&H00FFFFFF,&H000000FF,&H00000000,&H90000000,-1,0,0,0,100,100,0,0,1,7,4,2,70,70,560,1",
            f"Style: Head,{hf},{124 if not hi else 104},&H00FFFFFF,&H000000FF,&H00000000,&H90000000,-1,0,0,0,"
            f"100,100,0,0,1,8,5,8,60,60,230,1",
            f"Style: Count,{hf},64,&H00FFFFFF,&H000000FF,&H00000000,&H80000000,-1,0,0,0,100,100,0,0,1,4,2,8,60,60,150,1",
            "Style: Bar,Arial,10,&H0000D7FF,&H000000FF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,0,0,7,0,0,0,1"]
    L = ["[Script Info]", "ScriptType: v4.00+", f"PlayResX: {W}", f"PlayResY: {H}", "WrapStyle: 0",
         "ScaledBorderAndShadow: yes", "", "[V4+ Styles]", fmt, *styles, "", "[Events]",
         "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text"]
    L.append(f"Dialogue: 5,{_t(0)},{_t(total)},Bar,,0,0,0,,{{\\pos(0,0)\\clip(0,0,0,10)"
             f"\\t(0,{int(total * 1000)},\\clip(0,0,{W},10))\\p1}}m 0 0 l {W} 0 {W} 10 0 10{{\\p0}}")
    hl = r"{\c&H0080D8FF&}" if story else r"{\c&H0000E6FF&}"
    for sc, seg in zip(topic["scenes"], segs):
        a, b = seg["start"], seg["start"] + seg["dur"]
        head = sc.get("head", {}).get(lang, "")
        if head:
            head = head.replace("\n", "\\N")
            if story:   # cinematic title card, centre screen, slow push-in
                ms = int((b - a) * 1000)
                L.append(f"Dialogue: 2,{_t(a)},{_t(b)},Head,,0,0,0,,{{\\fad(350,350)\\blur1\\fscx96\\fscy96"
                         f"\\t(0,{ms},\\fscx106\\fscy106)}}{head}")
            else:
                L.append(f"Dialogue: 2,{_t(a)},{_t(b)},Head,,0,0,0,,{{\\fscx65\\fscy65\\t(0,140,\\fscx110\\fscy110)"
                         f"\\t(140,240,\\fscx100\\fscy100)\\fad(0,100)}}{head}")
        if sc.get("no_captions"):
            continue
        words = seg["words"] if lang == voice_lang else _spread(sc[lang], seg["words"])
        chunks = _chunks(words, 4 if story else 3, (26 if story else cfg["chunk_chars"]))
        for ci, ch in enumerate(chunks):
            nxt = chunks[ci + 1][0][1] if ci + 1 < len(chunks) else b
            cend = min(nxt, b)
            for j, w in enumerate(ch):
                ws = a if (ci == 0 and j == 0) else w[1]
                we = ch[j + 1][1] if j + 1 < len(ch) else cend
                txt = " ".join((hl + x[0] + r"{\c&H00FFFFFF&}") if k == j else x[0] for k, x in enumerate(ch))
                if cfg["upper"] and not story:
                    txt = txt.upper().replace("\\C&H", "\\c&H")
                if j == 0:
                    pre = r"{\fad(120,0)}" if story else r"{\fscx90\fscy90\t(0,90,\fscx100\fscy100)}"
                else:
                    pre = ""
                L.append(f"Dialogue: 3,{_t(ws)},{_t(we)},Cap,,0,0,0,,{pre}{txt}")
    # rising counter, e.g. MONTH 1 -> 53 across chosen scenes
    c = st.get("counter")
    if c:
        s0, s1 = segs[c["from_scene"] - 1], segs[c["to_scene"] - 1]
        ta, tb = s0["start"], s1["start"] + s1["dur"]
        hold = segs[c.get("hold_until", c["to_scene"]) - 1]
        th = hold["start"] + hold["dur"]
        label = c["label"][lang]
        step, t = 0.1, ta
        while t < th:
            u = min((t - ta) / max(tb - ta, 0.1), 1.0)
            v = round(c["start"] + (c["end"] - c["start"]) * u ** 1.6)
            big = v == c["end"]
            col = r"\c&H0080D8FF&" if big else ""
            L.append(f"Dialogue: 4,{_t(t)},{_t(min(t + step, th))},Count,,0,0,0,,"
                     f"{{\\fs54\\alpha&H30&}}{label}\\N{{\\fs{190 if big else 150}\\alpha&H00&{col}}}{v}")
            t += step
    open(out, "w", encoding="utf-8-sig").write("\n".join(L) + "\n")


# ------------------------------------------------------------------ final
def gradient_png(out):
    a = np.zeros((H, W), np.float32)
    y = np.arange(H)[:, None] / H
    a += np.clip((0.22 - y) / 0.22, 0, 1) ** 1.5 * 0.55           # top (headline)
    a += np.clip((y - 0.50) / 0.50, 0, 1) ** 1.3 * 0.75           # bottom (captions)
    img = np.zeros((H, W, 4), np.uint8); img[..., 3] = (np.clip(a, 0, 1) * 255).astype(np.uint8)
    Image.fromarray(img, "RGBA").save(out)


def assemble(work, lang, shot_list, wav, total, music, out, style=None):
    """shot_list: [(clip_path, seconds_on_screen)]. With style transition='fade' clips must be xfade seconds longer."""
    st = {**STYLE_DEFAULT, **(style or {})}
    fonts = os.path.join(work, "fonts"); os.makedirs(fonts, exist_ok=True)
    for f in FONT_FILES:
        src = os.path.join(r"C:\Windows\Fonts", f)
        if os.path.exists(src) and not os.path.exists(os.path.join(fonts, f)):
            shutil.copy(src, fonts)
    grad = os.path.join(work, "grad.png")
    if not os.path.exists(grad):
        gradient_png(grad)
    rel = lambda p: os.path.relpath(p, work).replace(os.sep, "/")
    fc = []
    if st["transition"]:
        X = st["xfade"]
        cmd = [FFMPEG, "-y", "-v", "error"]
        for p, *_ in shot_list:
            cmd += ["-i", rel(p)]
        n = len(shot_list)
        for i, (_, d, *_r) in enumerate(shot_list):
            fc.append(f"[{i}:v]trim=0:{d + X:.3f},setpts=PTS-STARTPTS,settb=1/{FPS * 512}[s{i}]")
        prev, off = "s0", 0.0
        for i in range(1, n):
            off += shot_list[i - 1][1]
            tr = shot_list[i][2] if len(shot_list[i]) > 2 and shot_list[i][2] else st["transition"]
            fc.append(f"[{prev}][s{i}]xfade=transition={tr}:duration={X}:offset={off:.3f}[x{i}]")
            prev = f"x{i}"
        base = f"[{prev}]"
        gi, vi = n, n + 1
    else:
        lst = os.path.join(work, f"concat_{lang}.txt")
        with open(lst, "w", encoding="utf-8") as fh:
            for item in shot_list:
                fh.write(f"file '{rel(item[0])}'\noutpoint {item[1]:.3f}\n")
        cmd = [FFMPEG, "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", os.path.basename(lst)]
        base = "[0:v]"
        gi, vi = 1, 2
    cmd += ["-loop", "1", "-i", "grad.png", "-i", os.path.basename(wav)]
    grade = GRADES.get(st["grade"], st["grade"])
    fc.append(f"{base}setpts=PTS-STARTPTS,{grade}[b]")
    fc.append(f"[b][{gi}:v]overlay=0:0:shortest=1,subtitles=subs_{lang}.ass:fontsdir=fonts[v]")
    fc.append(f"[{vi}:a]aresample=48000,volume=1.0[vo]")
    if music:
        cmd += ["-stream_loop", "-1", "-i", os.path.abspath(music)]
        fc.append(f"[{vi + 1}:a]aresample=48000,volume={st['music_vol']}[mu]")
        fc.append("[vo][mu]amix=inputs=2:duration=first:normalize=0[mx]")
        last = "[mx]"
    else:
        last = "[vo]"
    fc.append(f"{last}loudnorm=I=-14:TP=-1.5:LRA=11[a]")
    cmd += ["-filter_complex", ";".join(fc), "-map", "[v]", "-map", "[a]", "-t", f"{total:.3f}",
            "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-pix_fmt", "yuv420p", "-r", str(FPS),
            "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", os.path.abspath(out)]
    run(cmd, cwd=work)


def review_sheet(video, times, out, labels=None, safe=None):
    f = ImageFont.truetype(r"C:\Windows\Fonts\arialbd.ttf", 26)
    tiles = []
    for t in times:
        raw = subprocess.run([FFMPEG, "-v", "error", "-ss", f"{t:.2f}", "-i", video, "-frames:v", "1",
                              "-vf", "scale=270:480", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
                             capture_output=True).stdout
        tiles.append(Image.frombytes("RGB", (270, 480), raw) if len(raw) == 270 * 480 * 3
                     else Image.new("RGB", (270, 480)))
    cols = min(len(tiles), 5)
    rows = (len(tiles) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * 270, rows * 510), (15, 15, 15))
    d = ImageDraw.Draw(sheet)
    for i, im in enumerate(tiles):
        x, y = (i % cols) * 270, (i // cols) * 510
        sheet.paste(im, (x, y))
        if safe:  # phone safe zone (1080x1920 coords), drawn at 1/4 scale
            d.rectangle([x + safe[0] // 4, y + safe[1] // 4, x + safe[2] // 4, y + safe[3] // 4], outline=(255, 40, 40), width=1)
        d.text((x + 6, y + 482), labels[i] if labels else f"{times[i]:.1f}s", font=f, fill=(255, 220, 0))
    sheet.save(out)
    return out
