"""
WildLife Shorts generator
-------------------------
Makes a vertical 1080x1920 YouTube Short from a list of scenes:
  - AI voiceover (Microsoft Edge neural voices via edge-tts)
  - animated ocean-style background with rising bubbles
  - big "stat" headline per scene with a pop-in animation
  - word-chunk captions (yellow highlight), progress bar

Usage:
  .venv\\Scripts\\python make_short.py            -> builds output/mantis_shrimp_short.mp4

To make a new video: copy the SCENES list, change the text/stats/colours, and change OUT_NAME.
"""
import asyncio, math, os, random, subprocess, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import edge_tts, imageio_ffmpeg

# ---------------------------------------------------------------- settings
OUT_NAME = "mantis_shrimp_short"
VOICE = "en-US-ChristopherNeural"   # try: en-US-GuyNeural, en-GB-RyanNeural, en-IN-PrabhatNeural
RATE = "+8%"
W, H, FPS = 1080, 1920, 30
PAUSE = 0.25                        # silence after each scene (seconds)

# Each scene: what the voice says, the big headline, a small label, and 2 background colours.
SCENES = [
    dict(say="This tiny animal punches as fast as a bullet.",
         stat="FASTEST\nPUNCH", label="ON EARTH?", c1=(8, 20, 60), c2=(10, 90, 120)),
    dict(say="Meet the mantis shrimp. It's smaller than your hand.",
         stat="MANTIS\nSHRIMP", label="smaller than your hand", c1=(10, 40, 80), c2=(0, 120, 110)),
    dict(say="Its club-like arm strikes at around eighty kilometres per hour, faster than you can blink.",
         stat="80 KM/H", label="faster than a blink", c1=(60, 10, 40), c2=(160, 40, 30)),
    dict(say="The strike is so fast, the water can't keep up, and tiny bubbles form.",
         stat="BUBBLES", label="cavitation", c1=(5, 30, 70), c2=(20, 110, 160)),
    dict(say="When those bubbles collapse, they release a flash of light and heat of thousands of degrees.",
         stat="1000s °C", label="for a split second", c1=(70, 20, 0), c2=(200, 90, 0)),
    dict(say="So its prey gets hit twice. Once by the club, and once by the bubble.",
         stat="HIT x2", label="club + bubble", c1=(40, 0, 60), c2=(120, 30, 140)),
    dict(say="Some have even cracked aquarium glass.",
         stat="GLASS\nCRACKED", label="true story", c1=(20, 20, 30), c2=(70, 80, 100)),
    dict(say="And its eyes? We have three types of colour receptors. The mantis shrimp has up to sixteen.",
         stat="16 vs 3", label="colour receptors", c1=(0, 60, 50), c2=(110, 40, 150)),
    dict(say="Which animal should I cover next? Tell me in the comments, and follow for more.",
         stat="FOLLOW", label="for more wild facts", c1=(8, 20, 60), c2=(10, 90, 120)),
]

ROOT = os.path.dirname(os.path.abspath(__file__))
WORK = os.path.join(ROOT, "build", OUT_NAME)
OUT = os.path.join(ROOT, "output", OUT_NAME + ".mp4")
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
SR = 24000

def font(name, size):
    for n in (name, "arialbd.ttf"):
        try: return ImageFont.truetype(os.path.join(r"C:\Windows\Fonts", n), size)
        except OSError: pass
    return ImageFont.load_default()

F_STAT = font("impact.ttf", 190)
F_LABEL = font("arialbd.ttf", 56)
F_CAP = font("arialbd.ttf", 78)
F_BRAND = font("arialbd.ttf", 40)

# ---------------------------------------------------------------- voice
async def tts(text, path):
    await edge_tts.Communicate(text, VOICE, rate=RATE).save(path)

def to_pcm(mp3):
    out = subprocess.run([FFMPEG, "-v", "error", "-i", mp3, "-f", "s16le", "-ac", "1", "-ar", str(SR), "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(out, dtype=np.int16)

def build_audio():
    os.makedirs(WORK, exist_ok=True)
    parts, durs = [], []
    for i, s in enumerate(SCENES):
        mp3 = os.path.join(WORK, f"vo_{i:02d}.mp3")
        if not os.path.exists(mp3):
            asyncio.run(tts(s["say"], mp3))
        pcm = to_pcm(mp3)
        pcm = np.concatenate([pcm, np.zeros(int(PAUSE * SR), np.int16)])
        parts.append(pcm); durs.append(len(pcm) / SR)
    wav = os.path.join(WORK, "voice.wav")
    with wave.open(wav, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(np.concatenate(parts).tobytes())
    return wav, durs

# ---------------------------------------------------------------- visuals
def gradient(c1, c2):
    t = np.linspace(0, 1, H)[:, None, None]
    g = (np.array(c1) * (1 - t) + np.array(c2) * t).astype(np.uint8)
    return np.broadcast_to(g, (H, W, 3)).copy()

def chunks(text, n=3):
    words = text.split()
    return [" ".join(words[i:i + n]) for i in range(0, len(words), n)]

def text_center(d, y, txt, f, fill, stroke=8):
    for line in txt.split("\n"):
        bw = d.textlength(line, font=f)
        d.text(((W - bw) / 2, y), line, font=f, fill=fill, stroke_width=stroke, stroke_fill=(0, 0, 0))
        y += f.size * 1.05
    return y

random.seed(7)
BUBBLES = [dict(x=random.uniform(0, W), y=random.uniform(0, H), r=random.uniform(6, 34),
                v=random.uniform(60, 220), ph=random.uniform(0, 6.28)) for _ in range(45)]

def frame(scene, bg, t_scene, dur, t_total, total):
    img = Image.fromarray(bg)
    over = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(over)
    # rising bubbles
    for b in BUBBLES:
        y = (b["y"] - b["v"] * t_total) % (H + 80) - 40
        x = b["x"] + 25 * math.sin(t_total * 1.5 + b["ph"])
        d.ellipse([x - b["r"], y - b["r"], x + b["r"], y + b["r"]], outline=(255, 255, 255, 90), width=3)
    # soft light ray
    d.polygon([(W * 0.2, 0), (W * 0.45, 0), (W * 0.8, H), (W * 0.3, H)], fill=(255, 255, 255, 12))
    img = Image.alpha_composite(img.convert("RGBA"), over)

    d = ImageDraw.Draw(img)
    # pop-in stat (scale 0.6 -> 1.08 -> 1.0)
    p = min(t_scene / 0.35, 1.0)
    scale = 0.6 + 0.48 * p if p < 1 else 1.08 - 0.08 * min((t_scene - 0.35) / 0.2, 1)
    layer = Image.new("RGBA", (W, 700), (0, 0, 0, 0))
    ld = ImageDraw.Draw(layer)
    y = text_center(ld, 40, scene["stat"], F_STAT, (255, 255, 255), 10)
    text_center(ld, y + 20, scene["label"].upper(), F_LABEL, (255, 214, 0), 5)
    lw, lh = int(W * scale), int(700 * scale)
    layer = layer.resize((lw, lh), Image.LANCZOS)
    img.alpha_composite(layer, ((W - lw) // 2, int(560 - (lh - 700) / 2)))

    # captions: chunk timed by character share
    cs = chunks(scene["say"])
    speech = max(dur - PAUSE, 0.1)
    lens = np.cumsum([len(c) + 1 for c in cs]) / (len(scene["say"]) + 1) * speech
    idx = int(np.searchsorted(lens, t_scene, side="right")); idx = min(idx, len(cs) - 1)
    cap = cs[idx].upper()
    f = F_CAP
    while d.textlength(cap, font=f) > W - 120: f = font("arialbd.ttf", f.size - 6)
    bw = d.textlength(cap, font=f)
    d.rounded_rectangle([(W - bw) / 2 - 30, 1380, (W + bw) / 2 + 30, 1380 + f.size + 40], 24, fill=(0, 0, 0, 150))
    d.text(((W - bw) / 2, 1398), cap, font=f, fill=(255, 230, 0), stroke_width=6, stroke_fill=(0, 0, 0))

    # progress bar + brand tag
    d.rectangle([0, 0, W * t_total / total, 14], fill=(255, 214, 0))
    d.text((48, 60), "WILD FACTS", font=F_BRAND, fill=(255, 255, 255, 200), stroke_width=3, stroke_fill=(0, 0, 0))
    return img.convert("RGB").tobytes()

def main():
    wav, durs = build_audio()
    total = sum(durs)
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    cmd = [FFMPEG, "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS),
           "-i", "-", "-i", wav, "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p",
           "-c:a", "aac", "-b:a", "160k", "-shortest", "-movflags", "+faststart", OUT]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    n = int(total * FPS); start = 0.0; si = 0
    bgs = [gradient(s["c1"], s["c2"]) for s in SCENES]
    for k in range(n):
        t = k / FPS
        while si < len(SCENES) - 1 and t >= start + durs[si]:
            start += durs[si]; si += 1
        proc.stdin.write(frame(SCENES[si], bgs[si], t - start, durs[si], t, total))
        if k % 150 == 0: print(f"  frame {k}/{n}")
    proc.stdin.close(); proc.wait()
    print(f"Done: {OUT}  ({total:.1f}s)")

if __name__ == "__main__":
    main()
