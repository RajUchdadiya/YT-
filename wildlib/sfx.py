"""Sound effects and a soft hand-drum loop, synthesised from scratch (no samples, no copyright)."""
import os, wave
import numpy as np

SR = 48000


def _save(x, path, stereo=True):
    x = np.clip(x / (np.max(np.abs(x)) + 1e-9) * 0.9, -1, 1)
    data = np.stack([x, x], 1) if stereo else x
    with wave.open(path, "wb") as w:
        w.setnchannels(2 if stereo else 1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((data * 32767).astype(np.int16).tobytes())


def _env(n, a, d):
    t = np.arange(n) / SR
    return np.minimum(t / max(a, 1e-4), 1) * np.exp(-t / d)


def impact(rng):
    n = int(1.6 * SR); t = np.arange(n) / SR
    f = 120 * np.exp(-t * 6) + 38                       # pitch-dropping boom
    boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * _env(n, 0.003, 0.45)
    hit = rng.standard_normal(n) * _env(n, 0.001, 0.04) * 0.5
    return boom + hit


def whoosh(rng):
    n = int(1.0 * SR); t = np.arange(n) / SR
    noise = rng.standard_normal(n)
    out, y = np.zeros(n), 0.0
    for i in range(n):                                  # sweeping one-pole low-pass
        k = 0.02 + 0.25 * np.sin(np.pi * t[i] / t[-1]) ** 2
        y += k * (noise[i] - y); out[i] = y
    return out * np.sin(np.pi * t / t[-1]) ** 1.5


def chime(rng):
    n = int(2.2 * SR); t = np.arange(n) / SR
    x = sum(np.sin(2 * np.pi * f * t) * g for f, g in [(1318.5, 1), (1975.5, 0.5), (2637, 0.25)])
    return x * _env(n, 0.002, 0.6)


def drum(n, f0, rng, d=0.25):
    t = np.arange(n) / SR
    body = np.sin(2 * np.pi * np.cumsum(f0 * (1 + 0.6 * np.exp(-t * 30))) / SR) * _env(n, 0.002, d)
    slap = rng.standard_normal(n) * _env(n, 0.0005, 0.015) * 0.25
    return body + slap


def drum_loop(total, bpm, path, seed=3):
    """Low, slow djembe-like pattern (savanna feel). Quiet under the voice."""
    rng = np.random.default_rng(seed)
    n = int((total + 1) * SR); out = np.zeros(n)
    beat = 60 / bpm
    pattern = [(0, 80, 1.0), (1.5, 80, 0.55), (2, 120, 0.7), (3, 80, 0.8), (3.5, 160, 0.4)]  # (beat, Hz, gain)
    bar = 0.0
    while bar * SR < n:
        for b, f, g in pattern:
            i = int((bar + b * beat) * SR)
            if i >= n: break
            hit = drum(min(int(0.6 * SR), n - i), f, rng) * g * (0.85 + 0.3 * rng.random())
            out[i:i + len(hit)] += hit
        bar += 4 * beat
    fade = np.ones(n); k = int(1.5 * SR)
    fade[:k] = np.linspace(0, 1, k); fade[-k:] = np.linspace(1, 0, k)
    _save(out * fade, path)


def make_all(folder):
    os.makedirs(folder, exist_ok=True)
    rng = np.random.default_rng(7)
    for name, fn in [("impact", impact), ("whoosh", whoosh), ("chime", chime)]:
        p = os.path.join(folder, f"{name}.wav")
        if not os.path.exists(p):
            _save(fn(rng), p)


def wind_loop(total, path, seed=5):
    """Cold, howling polar wind: band-passed noise with slow gusts (no samples)."""
    rng = np.random.default_rng(seed)
    n = int((total + 1) * SR); t = np.arange(n) / SR
    spec = np.fft.rfft(rng.standard_normal(n))
    fr = np.fft.rfftfreq(n, 1 / SR)
    spec *= np.exp(-((np.log(fr + 1) - np.log(420)) ** 2) / 0.9)       # soft band around ~400 Hz
    x = np.fft.irfft(spec, n)
    gust = 0.55 + 0.45 * np.sin(2 * np.pi * t / 7.3) * np.sin(2 * np.pi * t / 3.1 + 1)
    fade = np.minimum(1, np.minimum(t / 1.5, (t[-1] - t) / 1.5))
    _save(x * gust * fade, path)
