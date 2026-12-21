"""Original procedural soundtrack (copyright-free: generated from scratch, no samples).

mood "deep": slow A-minor pads + low drone + soft music-box arpeggio, shaped by a per-scene
intensity curve, then reverb/lowpass via ffmpeg.
"""
import os, subprocess, wave
import numpy as np
from .config import FFMPEG

SR = 48000
NOTE = {n: i for i, n in enumerate(["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"])}


def hz(name, octave):
    return 440.0 * 2 ** ((NOTE[name] + 12 * (octave - 4) - 9) / 12)


PROGRESSIONS = {
    # emotional / mysterious minor: Am - F - C - G  |  Am - F - Dm - E
    "deep": [("A", "C", "E"), ("F", "A", "C"), ("C", "E", "G"), ("G", "B", "D"),
             ("A", "C", "E"), ("F", "A", "C"), ("D", "F", "A"), ("E", "G#", "B")],
    "wonder": [("C", "E", "G"), ("A", "C", "E"), ("F", "A", "C"), ("G", "B", "D")],
}


def _soft_saw(f, t, n=6):
    return sum(np.sin(2 * np.pi * f * k * t) / k ** 1.4 for k in range(1, n + 1))


def _sneaky(total, points, out, seed=1, bpm=116):
    """Tiptoe comedy-horror: plucked creeping bass, offbeat plucks, soft shaker, a little theremin. For funny-spooky Shorts.
    Starts at full level (no slow fade-in), because the hook needs energy at 0.0 s."""
    rng = np.random.default_rng(seed); n = int((total + 1.5) * SR); L = np.zeros(n); R = np.zeros(n)
    xs, ys = zip(*sorted(points)); beat = 60 / bpm; e = beat / 2

    def put(x, t0, g, pan=0.5):
        i = int(t0 * SR); x = x[:max(0, n - i)]; L[i:i + len(x)] += x * g * (1 - pan) * 2; R[i:i + len(x)] += x * g * pan * 2

    def pluck(f, d=0.16, bright=5):
        t = np.arange(int(0.6 * SR)) / SR
        return sum(np.sin(2 * np.pi * f * k * t) / k ** 1.1 * np.exp(-t * k / (d * 2.2)) for k in range(1, bright + 1)) * np.minimum(1, t / 0.003)
    bass = [[("A", 2), None, ("C", 3), None, ("E", 3), None, ("D#", 3), None], [("A", 2), None, ("C", 3), ("B", 2), ("A", 2), None, ("G#", 2), None],
            [("D", 3), None, ("F", 3), None, ("A", 3), None, ("G#", 3), None], [("E", 3), None, ("D#", 3), ("D", 3), ("C", 3), None, ("B", 2), None]]
    top = [("A", "C"), ("A", "C"), ("D", "F"), ("G#", "B")]
    i = 0
    while i * e < total + 0.5:
        t0 = i * e; lv = float(np.interp(t0, xs, ys)); bar = (i // 8) % 4; k = i % 8
        if bass[bar][k]:
            put(pluck(hz(*bass[bar][k]), 0.2), t0, 0.5)
        if k % 2 and lv > 0.3:
            for j, nm in enumerate(top[bar]):
                put(pluck(hz(nm, 4), 0.07, 4), t0, 0.12 + 0.1 * lv, 0.3 + 0.4 * j)
        if lv > 0.6 and k in (0, 3, 6):                          # glassy celesta answers when it gets tense
            nm = top[bar][(i // 3) % 2]; t = np.arange(int(1.0 * SR)) / SR; f = hz(nm, 6)
            put((np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * f * 2.76 * t)) * np.exp(-t * 6), t0, 0.09 * lv, 0.7)
        t = np.arange(int(0.05 * SR)) / SR; h = np.diff(rng.standard_normal(len(t) + 1)) * np.exp(-t / 0.012)
        put(h, t0, 0.05 if k % 2 else 0.025, 0.6)
        i += 1
    t = np.arange(n) / SR; lv = np.interp(t, xs, ys)             # theremin wail, louder in the scary parts
    f = 440 * 2 ** ((3 * np.sin(2 * np.pi * t / (16 * beat)) + 0.25 * np.sin(2 * np.pi * 5.6 * t)) / 12)
    th = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.07 * np.clip((lv - 0.55) * 2.5, 0, 1)
    fade = np.clip((total + 0.6 - t) / 0.6, 0, 1); st = np.stack([(L + th) * fade, (R + th) * fade], 1); st /= np.abs(st).max() + 1e-9
    dry = out.replace(".wav", "_dry.wav")
    with wave.open(dry, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 0.85 * 32767).astype(np.int16).tobytes())
    subprocess.run([FFMPEG, "-y", "-v", "error", "-i", dry, "-af", "lowpass=f=7500,aecho=0.8:0.6:60|110:0.18|0.1,loudnorm=I=-20:TP=-3",
                    "-ar", str(SR), out], check=True)
    os.remove(dry)
    return out


def generate(total, intensity_points, out, mood="deep", chord_len=5.0, seed=1):
    """intensity_points: [(time_s, 0..1), ...] — music swells/settles with the story."""
    if mood == "sneaky":
        return _sneaky(total, intensity_points, out, seed)
    rng = np.random.default_rng(seed)
    n = int((total + 2.5) * SR)
    t = np.arange(n) / SR
    L = np.zeros(n); R = np.zeros(n)
    xs, ys = zip(*sorted(intensity_points))
    inten = np.interp(t, xs, ys)
    prog = PROGRESSIONS.get(mood, PROGRESSIONS["deep"])

    # low drone (root A) with slow breathing
    drone = (np.sin(2 * np.pi * hz("A", 1) * t) * 0.5 + np.sin(2 * np.pi * hz("E", 2) * t) * 0.25)
    drone *= 0.55 + 0.45 * np.sin(2 * np.pi * t / 9.0) ** 2
    L += drone * 0.35; R += drone * 0.35

    # pads: each chord fades in/out, overlapping, voices detuned left/right
    k = 0
    start = 0.0
    while start < total + 2:
        chord = prog[k % len(prog)]
        a, b = int(start * SR), min(int((start + chord_len + 2.0) * SR), n)
        seg = t[a:b] - start
        env = np.clip(seg / 1.8, 0, 1) * np.clip((chord_len + 2.0 - seg) / 2.0, 0, 1)
        env = env ** 1.5
        for j, name in enumerate(chord):
            f = hz(name, 3 if j == 0 else 4)
            vl = _soft_saw(f * 0.997, seg) ; vr = _soft_saw(f * 1.003, seg)
            L[a:b] += vl * env * 0.10; R[a:b] += vr * env * 0.10
        # bass note
        fb = hz(chord[0], 2)
        bass = np.sin(2 * np.pi * fb * seg) * env * 0.25
        L[a:b] += bass; R[a:b] += bass
        start += chord_len; k += 1

    # music-box arpeggio, only when the story builds
    step = chord_len / 8
    i = 0
    while i * step < total:
        t0 = i * step
        lvl = np.interp(t0, xs, ys)
        if lvl > 0.35 and rng.random() < 0.85:
            chord = prog[int(t0 // chord_len) % len(prog)]
            name = chord[[0, 1, 2, 1, 0, 2, 1, 2][i % 8]]
            f = hz(name, 5 + (i % 8 == 5))
            a = int(t0 * SR); b = min(a + int(2.5 * SR), n)
            seg = t[a:b] - t0
            note = (np.sin(2 * np.pi * f * seg) + 0.3 * np.sin(4 * np.pi * f * seg)) * np.exp(-seg * 2.2)
            note *= np.clip(seg / 0.005, 0, 1) * 0.11 * lvl
            pan = 0.5 + 0.35 * np.sin(i * 1.7)
            L[a:b] += note * (1 - pan) * 2; R[a:b] += note * pan * 2
        i += 1

    gain = 0.45 + 0.55 * inten
    fade = np.clip((total + 2.0 - t) / 2.5, 0, 1) * np.clip(t / 1.5, 0, 1)
    L *= gain * fade; R *= gain * fade
    st = np.stack([L, R], 1)
    st /= np.abs(st).max() + 1e-9
    dry = out.replace(".wav", "_dry.wav")
    with wave.open(dry, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((st * 0.85 * 32767).astype(np.int16).tobytes())
    subprocess.run([FFMPEG, "-y", "-v", "error", "-i", dry, "-af",
                    "lowpass=f=4200,aecho=0.8:0.82:70|140|260|420:0.35|0.28|0.22|0.16,"
                    "aecho=0.8:0.7:900|1400:0.18|0.12,loudnorm=I=-20:TP=-3", "-ar", str(SR), out], check=True)
    os.remove(dry)
    return out
