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


def generate(total, intensity_points, out, mood="deep", chord_len=5.0, seed=1):
    """intensity_points: [(time_s, 0..1), ...] — music swells/settles with the story."""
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
