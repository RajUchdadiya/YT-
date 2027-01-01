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


def _t(sec):
    return np.arange(int(sec * SR)) / SR


def _tone(f, t):
    return np.sin(2 * np.pi * np.cumsum(np.broadcast_to(f, t.shape)) / SR)


def buzz(rng):
    """A wasp flying by."""
    t = _t(1.3); f = 205 + 28 * np.sin(2 * np.pi * 1.1 * t) + 6 * np.sin(2 * np.pi * 23 * t)
    x = sum(_tone(f * k, t) / k ** 0.8 for k in range(1, 9))
    return np.tanh(x) * (0.75 + 0.25 * np.sin(2 * np.pi * 31 * t)) * np.sin(np.pi * t / t[-1]) ** 0.8


def sting(rng):
    """Sharp stab, then a short electric zap."""
    t = _t(0.7)
    zap = np.sign(_tone(1500 * np.exp(-t * 5) + 180, t)) * np.exp(-t / 0.12) * 0.5
    return zap + rng.standard_normal(len(t)) * np.exp(-t / 0.02) + _tone(110 * np.exp(-t * 9) + 45, t) * np.exp(-t / 0.18)


def wobble(rng):
    """Dizzy, brain-gone-funny warble."""
    t = _t(1.3); return _tone(420 - 190 * t + 90 * np.sin(2 * np.pi * 6 * t), t) * np.exp(-t / 0.7) * np.minimum(1, t / 0.02)


def pop(rng):
    t = _t(0.16); return _tone(380 + 5200 * t, t) * np.exp(-t / 0.045) * np.minimum(1, t / 0.003)


def boing(rng):
    t = _t(0.75); f = 190 + 120 * t / t[-1] + 55 * np.sin(2 * np.pi * 13 * t) * np.exp(-t * 3)
    return (_tone(f, t) + 0.4 * _tone(2 * f, t)) * np.exp(-t / 0.25)


def click(rng):
    t = _t(0.18); x = rng.standard_normal(len(t)) * np.exp(-t / 0.004)
    return x + np.roll(x, int(0.07 * SR)) * 0.7 + _tone(np.full(len(t), 1900.0), t) * np.exp(-t / 0.02) * 0.6


def stone(rng):
    """Heavy stone dropping into place."""
    t = _t(1.0); n = np.convolve(rng.standard_normal(len(t)), np.ones(40) / 40, "same") * 6
    return _tone(85 * np.exp(-t * 8) + 36, t) * np.exp(-t / 0.22) * 1.3 + n * np.exp(-t / 0.13)


def kick(rng):
    """Cartoon punch: whip, smack, boom."""
    t = _t(0.9); s = rng.standard_normal(len(t))
    return s * np.exp(-t / 0.035) * 1.2 + _tone(170 * np.exp(-t * 11) + 42, t) * np.exp(-t / 0.25) * 1.5


def flyaway(rng):
    """Falling-star whistle as somebody is kicked out of the picture."""
    t = _t(0.95); return _tone(1900 * np.exp(-t * 1.9) + 25 * np.sin(2 * np.pi * 9 * t), t) * np.minimum(1, t / 0.03) * np.exp(-t / 0.5)


def groan(rng):
    """Sleepy zombie groan (comic, not scary)."""
    t = _t(1.2); f = 98 + 16 * np.sin(2 * np.pi * 0.8 * t) - 14 * t
    x = sum(_tone(f * k, t) * a for k, a in [(1, .6), (2, .8), (3, 1), (4, .9), (5, .5), (6, .35), (7, .5), (8, .25)])
    return np.tanh(x * 0.8) * np.sin(np.pi * t / t[-1]) ** 0.7


def glass(rng):
    """A bottle smashing: crack, then ringing shards."""
    t = _t(1.1); x = rng.standard_normal(len(t)) * np.exp(-t / 0.03) * 1.1
    for _ in range(26):
        d = int((rng.random() ** 1.8) * 0.45 * SR); f = 2300 + rng.random() * 5200; tt = t[:len(t) - d]
        x[d:] += _tone(np.full(len(tt), f), tt) * np.exp(-tt / (0.03 + 0.07 * rng.random())) * (0.14 + 0.3 * rng.random())
    return x + _tone(150 * np.exp(-t * 14) + 50, t) * np.exp(-t / 0.08) * 0.8


def snore(rng):
    """Cartoon snore: a rattling breath in, a whistle out."""
    t = _t(1.7); a = np.convolve(rng.standard_normal(len(t)), np.ones(60) / 60, "same") * 8
    rasp = (a * 0.6 + np.tanh(3 * _tone(np.full(len(t), 74.0), t))) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 27 * t)))
    rasp = np.convolve(rasp, np.ones(24) / 24, "same") * np.sin(np.pi * np.clip(t / 0.85, 0, 1)) ** 1.2
    w = np.clip((t - 0.95) / 0.7, 0, 1); return rasp + 0.22 * _tone(980 - 330 * w, t) * np.sin(np.pi * w)


def gulp(rng):
    """Glug, glug, glug."""
    t = _t(1.0); x = np.zeros(len(t))
    for i in range(4):
        d = int(i * 0.23 * SR); tt = t[:len(t) - d]
        x[d:] += _tone(190 + 340 * np.minimum(1, tt / 0.1), tt) * np.exp(-tt / 0.05) * np.minimum(1, tt / 0.01)
    return x


def rewind(rng):
    """Tape spooling backwards."""
    t = _t(0.8); f = 700 + 1500 * t + 260 * np.sin(2 * np.pi * 17 * t)
    n = rng.standard_normal(len(t)) * 0.3
    return (np.tanh(2 * _tone(f, t)) * 0.5 + n) * (0.6 + 0.4 * np.sin(2 * np.pi * 30 * t)) * np.sin(np.pi * t / t[-1]) ** 0.6


def creak(rng):
    """A door opening slowly."""
    t = _t(0.9); f = 210 + 160 * t + 40 * np.sin(2 * np.pi * 3 * t)
    p = (np.cumsum(f * 0.35) / SR) % 1; x = np.exp(-p * 9) * _tone(f * 4, t)
    return x * np.sin(np.pi * t / t[-1]) ** 0.7


def crunch(rng):
    """Biting into chips."""
    t = _t(0.5); x = np.zeros(len(t))
    for i in range(14):
        d = int(rng.random() * 0.26 * SR); tt = t[:len(t) - d]; x[d:] += rng.standard_normal(len(tt)) * np.exp(-tt / 0.008) * (0.4 + rng.random())
    return x


def ding(rng):
    """Service-counter bell."""
    t = _t(1.2); return sum(_tone(np.full(len(t), f), t) * g for f, g in [(2093.0, 1), (4186.0, .4), (5587.0, .25)]) * np.exp(-t / 0.3)


def gavel(rng):
    """Wooden knock."""
    t = _t(0.5); return _tone(330 * np.exp(-t * 10) + 120, t) * np.exp(-t / 0.05) * 1.4 + rng.standard_normal(len(t)) * np.exp(-t / 0.006)


def howl(rng):
    """A dog howling at the moon: a long rising-falling "auuu" with soft vibrato."""
    t = _t(2.0); env = np.minimum(1, t / 0.15) * np.clip((2.0 - t) / 0.5, 0, 1)
    f = 430 + 260 * np.sin(np.pi * np.clip(t / 1.6, 0, 1)) ** 0.7 + 9 * np.sin(2 * np.pi * 5.5 * t)
    x = sum(_tone(f * k, t) * a for k, a in [(1, 1), (2, .35), (3, .15), (4, .06)])
    return x * env + rng.standard_normal(len(t)) * 0.02 * env


def siren(rng):
    """A far-away siren: two tones, soft."""
    t = _t(2.2); f = np.where((t * 1.6) % 1 < 0.5, 760.0, 980.0)
    return np.tanh(1.5 * _tone(f, t)) * np.minimum(1, t / 0.3) * np.clip((2.2 - t) / 0.5, 0, 1)


def meow(rng):
    t = _t(0.7); f = 520 + 420 * np.sin(np.pi * t / 0.7) ** 1.5 - 120 * t
    return sum(_tone(f * k, t) * a for k, a in [(1, 1), (2, .5), (3, .25)]) * np.sin(np.pi * t / 0.7) ** 0.8


def _band(rng, n, f0, w):
    """Noise around f0 Hz (w = width in log units)."""
    sp = np.fft.rfft(rng.standard_normal(n)); fr = np.fft.rfftfreq(n, 1 / SR)
    x = np.fft.irfft(sp * np.exp(-((np.log(fr + 1) - np.log(f0)) ** 2) / w), n)
    return x / (np.std(x) + 1e-9)


def shriek(rng):
    """Barn owl: a long, hoarse, rising screech."""
    t = _t(1.5); f = 1500 + 900 * np.minimum(1, t / 0.5) - 350 * np.clip((t - 1.0) / 0.5, 0, 1) + 70 * np.sin(2 * np.pi * 41 * t)
    x = np.tanh(1.6 * (_tone(f, t) + 0.6 * _tone(2 * f, t))) * 0.5 + _band(rng, len(t), 2600, 0.12) * 0.55
    return x * (0.8 + 0.2 * np.sin(2 * np.pi * 57 * t)) * np.minimum(1, t / 0.07) * np.clip((1.5 - t) / 0.3, 0, 1)


def rasp(rng):
    """Hungry owl chick: a hissing snore, "khrrr"."""
    t = _t(0.85); x = _band(rng, len(t), 1500, 0.35)
    return x * (0.55 + 0.45 * np.sign(np.sin(2 * np.pi * 34 * t))) * np.sin(np.pi * t / 0.85) ** 0.8


def phoo(rng):
    """Blowing out a lamp."""
    t = _t(0.6); return _band(rng, len(t), 900, 0.6) * np.minimum(1, t / 0.04) * np.exp(-t / 0.18)


def chhap(rng):
    """A rubber slipper slapping a roof."""
    t = _t(0.35); return _band(rng, len(t), 1100, 0.5) * np.exp(-t / 0.028) + _tone(150 * np.exp(-t * 9) + 60, t) * np.exp(-t / 0.07) * 1.1


def tap(rng):
    """A bare paw on the same roof: softer and duller."""
    t = _t(0.3); return _tone(230 * np.exp(-t * 14) + 70, t) * np.exp(-t / 0.05) + _band(rng, len(t), 420, 0.4) * np.exp(-t / 0.02) * 0.4


def heart(rng):
    """Two heartbeats."""
    t = _t(1.6); x = np.zeros(len(t))
    for d in (0, 0.22, 0.85, 1.07):
        k = int(d * SR); tt = t[:len(t) - k]; x[k:] += _tone(75 * np.exp(-tt * 7) + 42, tt) * np.exp(-tt / 0.08)
    return x


def bark(rng):
    t = _t(0.62); x = np.zeros(len(t))
    for d in (0, 0.3):
        k = int(d * SR); tt = t[:len(t) - k]; f = 520 * np.exp(-tt * 5) + 190
        x[k:] += np.tanh(2 * sum(_tone(f * j, tt) / j for j in range(1, 6))) * np.minimum(1, tt / 0.01) * np.exp(-tt / 0.07)
    return x + _band(rng, len(t), 1400, 0.5) * np.abs(x) * 0.25


def purr(rng):
    t = _t(1.5)
    amp = 0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 24 * t))
    breath = np.clip(np.sin(2 * np.pi * 0.7 * t) * 0.5 + 0.6, 0, 1)
    return _band(rng, len(t), 180, 160) * amp * breath * _env(len(t), 0.1, 0.4) * 1.2


def moo(rng):
    """A buffalo: low, nasal, falling at the end."""
    t = _t(1.5); f = 118 + 46 * np.sin(np.pi * np.minimum(1, t / 1.1)) - 22 * t + 3 * np.sin(2 * np.pi * 6 * t)
    x = sum(_tone(f * k, t) * a for k, a in [(1, 1), (2, .9), (3, .8), (4, .5), (5, .35), (6, .2), (7, .15)])
    return np.tanh(x * 0.6) * np.minimum(1, t / 0.16) * np.clip((1.5 - t) / 0.45, 0, 1)


def cry(rng):
    """Something in the dark that sounds like a small child: two soft wails (no words)."""
    t = _t(2.3); x = np.zeros(len(t))
    for d, L in ((0, 0.95), (1.15, 1.1)):
        k = int(d * SR); tt = t[:min(len(t) - k, int(L * SR))]; u = tt / L
        f = 430 + 170 * np.sin(np.pi * np.minimum(1, u * 1.5)) - 130 * u + 9 * np.sin(2 * np.pi * 6.5 * tt)
        x[k:k + len(tt)] += sum(_tone(f * m, tt) * a for m, a in [(1, 1), (2, .75), (3, .4), (4, .18)]) * np.sin(np.pi * u) ** 0.6
    return x


def flutter(rng):
    """Wings beating close by."""
    t = _t(1.1); b = np.clip(np.sin(2 * np.pi * (15 - 3 * t) * t), 0, 1) ** 2
    return _band(rng, len(t), 620, 0.7) * b * np.minimum(1, t / 0.03) * np.clip((1.1 - t) / 0.35, 0, 1)


def engine(rng):
    """An old jeep coming up and stopping."""
    t = _t(2.4); f = 46 + 26 * np.sin(np.pi * np.minimum(1, t / 2.0)) ** 2
    x = np.tanh(1.8 * (_tone(f, t) + 0.7 * _tone(2 * f, t) + 0.4 * _tone(3.02 * f, t))) + _band(rng, len(t), 240, 0.5) * 0.35
    return x * (0.8 + 0.2 * np.sin(2 * np.pi * f / 2 * t)) * np.minimum(1, t / 0.5) * np.clip((2.4 - t) / 0.6, 0, 1)


def splash(rng):
    t = _t(0.9); return _band(rng, len(t), 1500, 0.9) * (np.exp(-t / 0.12) + 0.35 * np.exp(-((t - 0.28) / 0.1) ** 2)) * np.minimum(1, t / 0.01)


def make_all(folder):
    os.makedirs(folder, exist_ok=True)
    rng = np.random.default_rng(7)
    for name, fn in [("impact", impact), ("whoosh", whoosh), ("chime", chime), ("buzz", buzz), ("sting", sting), ("wobble", wobble),
                     ("pop", pop), ("boing", boing), ("click", click), ("stone", stone), ("kick", kick), ("flyaway", flyaway), ("groan", groan),
                     ("glass", glass), ("snore", snore), ("gulp", gulp), ("rewind", rewind), ("creak", creak), ("crunch", crunch), ("ding", ding), ("gavel", gavel), ("howl", howl), ("siren", siren), ("meow", meow),
                     ("shriek", shriek), ("rasp", rasp), ("phoo", phoo), ("chhap", chhap), ("tap", tap), ("heart", heart), ("bark", bark), ("purr", purr),
                     ("moo", moo), ("cry", cry), ("flutter", flutter), ("engine", engine), ("splash", splash)]:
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
