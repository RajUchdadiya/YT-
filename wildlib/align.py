"""Word timings for voices that don't provide them (e.g. Gemini TTS).

faster-whisper transcribes the audio with word timestamps; the script's own words are then matched
to it letter by letter, so captions show the exact script text in sync with the voice.
"""
import difflib, os, unicodedata
import numpy as np

_MODEL = {}


def _norm(s):
    s = unicodedata.normalize("NFD", s)
    return "".join(ch for ch in s if (ch.isalnum() or "ऀ" <= ch <= "ॿ") and ch not in "।॥़")


def transcribe(wav, lang="hi", size="small"):
    """Word timings. A long take (> 45 s) is timed in short pieces cut in its pauses: whisper drifts on long audio,
    and fixed 30 s pieces (cut through words) still garbled 20 s stretches and hid read-aloud instructions
    (haveli_chudail_hi, 2026-12-30)."""
    import os, subprocess, wave as _w
    with _w.open(wav, "rb") as w:
        total = w.getnframes() / w.getframerate()
    if total <= 45:
        heard = _transcribe_proc(wav, lang, size)
        # whisper sometimes stops early (reborn_chooha_ep3_hi, 2026-12-17: nothing heard after 14.9 s of a 30 s take,
        # scenes 4-6 got squeezed into 1 s). Transcribe the rest from the last heard word and join.
        last = heard[-1][2] if heard else 0.0
        if total - last > 3.0:
            # one long rest piece looped into garbage too, so go on in short 8 s pieces, each starting at the end of
            # the last word heard (no cut through a word).
            from .config import FFMPEG
            stop0, out = last, f"{wav}.rest.wav"
            while total - last > 1.5:
                t0 = max(0.0, last - 0.05)
                ln = _quiet_cut(wav, t0, total)   # end the piece in a pause, never inside a word
                subprocess.run([FFMPEG, "-y", "-v", "error", "-ss", f"{t0:.3f}", "-t", f"{ln:.3f}", "-i", wav, out], check=True)
                rest = [(w, a + t0, b + t0) for w, a, b in _transcribe_proc(out, lang, size) if a + t0 >= last - 0.05 and len(w) < 30]
                if not rest:
                    break
                heard += rest
                last = rest[-1][2]
            if os.path.exists(out):
                os.remove(out)
            print(f"  whisper stopped at {stop0:.1f}s of {total:.1f}s: re-timed the rest in short pieces, now to {last:.1f}s")
        return heard
    return _transcribe_proc(wav, lang, size, pieces=True)


def _quiet_cut(wav, t0, total, lo=5.0, hi=8.0):
    """Length of a piece starting at t0 that ends in the quietest 0.2 s between lo and hi seconds."""
    import wave as _w
    if t0 + hi >= total:
        return total - t0 + 0.2
    with _w.open(wav, "rb") as w:
        sr, ch = w.getframerate(), w.getnchannels()
        w.setpos(int((t0 + lo) * sr))
        a = np.frombuffer(w.readframes(int((hi - lo) * sr)), dtype=np.int16).reshape(-1, ch)[:, 0].astype(float)
    win = int(0.2 * sr)
    if len(a) < win * 2:
        return hi
    e = np.convolve(a * a, np.ones(win), "valid")
    return lo + (int(np.argmin(e)) + win / 2) / sr


def _transcribe_proc(wav, lang="hi", size="small", pieces=False):
    """Runs whisper in a separate process: its native libraries otherwise crash the later Remotion render."""
    import json, os, subprocess, sys
    env = dict(os.environ, PYTHONIOENCODING="utf-8")
    run = lambda sz: subprocess.run([sys.executable, "-m", "wildlib.align", os.path.abspath(wav), lang, sz, *(["pieces"] if pieces else [])], capture_output=True,
                                    text=True, encoding="utf-8", cwd=os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
                                    env=env)
    r = run(size)
    if r.returncode and "alloc" in r.stderr and size != "base":   # low RAM: the smaller model needs much less
        print("  whisper ran out of memory, retrying with the smaller 'base' model")
        r = run("base")
    if r.returncode:
        raise RuntimeError("whisper failed: " + r.stderr[-800:])
    return [tuple(x) for x in json.loads(r.stdout.strip().splitlines()[-1])]


def _transcribe_here(wav, lang, size):
    from faster_whisper import WhisperModel
    if size not in _MODEL:
        _MODEL[size] = WhisperModel(size, device="cpu", compute_type="int8",
                                     cpu_threads=4 if os.environ.get("WILD_FAST") else 2)
    segs, _ = _MODEL[size].transcribe(wav, language=lang, word_timestamps=True, beam_size=5, vad_filter=False,
                                     condition_on_previous_text=False)  # no repeat loops
    return [(w.word.strip(), w.start, w.end) for s in segs for w in s.words]


def _transcribe_pieces(wav, lang, size, lo=4.5, hi=9.0):
    """Like _transcribe_here, but in 4.5-9 s pieces that end in the quietest spot, with one loaded model."""
    import wave as _w
    from faster_whisper import WhisperModel
    with _w.open(wav, "rb") as w:
        sr, ch = w.getframerate(), w.getnchannels()
        x = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, ch)[:, 0].astype(np.float32) / 32768
    total, e = len(x) / sr, np.convolve(x * x, np.ones(int(0.25 * sr), np.float32), "same")
    m = WhisperModel(size, device="cpu", compute_type="int8", cpu_threads=4 if os.environ.get("WILD_FAST") else 3)
    out, t = [], 0.0
    while t < total - 0.4:
        if t + hi >= total:
            u = total
        else:
            a = int((t + lo) * sr)
            u = (a + int(np.argmin(e[a:int((t + hi) * sr)]))) / sr
        seg = x[int(t * sr):int(u * sr)]
        y = np.interp(np.arange(int(len(seg) * 16000 / sr)) * sr / 16000, np.arange(len(seg)), seg)
        y = np.concatenate([np.zeros(3200), y, np.zeros(8000)]).astype(np.float32)     # 0.2 s before, 0.5 s after
        ss, _ = m.transcribe(y, language=lang, word_timestamps=True, beam_size=5, condition_on_previous_text=False)
        out += [(w.word.strip(), max(t, w.start - 0.2 + t), min(u, w.end - 0.2 + t)) for s in ss for w in s.words if len(w.word) < 30]
        t = u
    return out


def script_start(script_words, heard, k=8):
    """Index of the heard word where the script begins (0 if it begins at once).

    Gemini TTS sometimes reads its style instructions aloud before the script, mostly when both are in
    the same language (English). Compares the script's first k words with every window of k heard words,
    letter by letter (fuzzy: whisper often misspells Hindi, e.g. टाइगर -> तैगर, which broke the old exact
    match and put the voice start at 11 s on tiger_dhaari_hi). Keeps 0 unless the start clearly doesn't match.
    """
    want = "".join(_norm(w).lower() for w in script_words[:k])
    got = [_norm(w[0]).lower() for w in heard]
    if not want or not got:
        return 0
    score = lambda i: difflib.SequenceMatcher(None, want, "".join(got[i:i + k]), autojunk=False).ratio()
    if heard[0][0] == "\u2014":                      # hear() already skipped read-aloud instructions
        return 2 + max(range(min(6, len(got) - 2)), key=lambda i: score(i + 2))
    s0 = score(0)
    if s0 >= 0.55:
        return 0
    # a read-aloud preamble comes BEFORE the whole script, so enough heard words must be left after the cut.
    # (makaradhwaj_janm, 2026-12-11: the hook line came back later in the story, the old check matched it there
    # and cut 105 s of the real script.)
    need = int(len(script_words) * 0.8)
    ok = [i for i in range(len(got)) if len(got) - i >= need]
    if not ok:
        return 0
    best = max(ok, key=score)
    return best if score(best) > s0 + 0.15 else 0


def quality(script_words, heard):
    """0..1: how much of the script whisper really heard (a good Hindi take scores ~0.75+, a garbled one < 0.5)."""
    a, b = "".join(_norm(w).lower() for w in script_words), "".join(_norm(w[0]).lower() for w in heard)
    return difflib.SequenceMatcher(None, a, b, autojunk=False).ratio() if a and b else 0.0


def _skipped(script_words, heard):
    """How many script words come before the place where `heard` begins (0 = it begins with the script)."""
    own = [i for i, w in enumerate(script_words) for _ in _norm(w)]
    a, b = "".join(_norm(w).lower() for w in script_words), "".join(_norm(w[0]).lower() for w in heard[:12])
    if not b or len(own) != len(a):
        return 0
    i = max(range(0, max(1, len(a) - len(b))), key=lambda i: difflib.SequenceMatcher(None, a[i:i + len(b)], b, autojunk=False).ratio())
    return own[i]


def hear(wav, script_words, lang="hi", good=0.65, tries=6):
    """transcribe(), but checked against the script. When Gemini reads its English instructions before a Hindi script,
    whisper garbles the first ~25 s of the take and every timing is wrong (zombie_cockroach_hi, 2026-12-21: both takes).
    Then listen again from later pauses in the first 14 s, past the instructions, and keep the best hearing."""
    import subprocess
    from .config import FFMPEG
    best = transcribe(wav, lang)
    q = quality(script_words, best)
    if q >= good:
        return best
    sr = 16000
    x = np.frombuffer(subprocess.run([FFMPEG, "-v", "error", "-i", wav, "-f", "s16le", "-ac", "1", "-ar", str(sr), "-"],
                                     capture_output=True, check=True).stdout, np.int16).astype(float)
    hop = sr // 50
    loud = np.sqrt(np.convolve(x ** 2, np.ones(hop) / hop, "same")[::hop]) > 0.06 * np.abs(x).max()
    pauses, run = [], 0
    for i, on in enumerate(loud[:14 * 50]):
        if on and run >= 10 and i > 50:
            pauses.append((run, max(0.0, i / 50 - 0.08)))
        run = 0 if on else run + 1
    for _, cut in sorted(sorted(pauses, reverse=True)[:tries], key=lambda c: c[1]):
        part = wav + ".part.wav"
        subprocess.run([FFMPEG, "-y", "-v", "error", "-ss", f"{cut:.2f}", "-i", wav, part], check=True)
        h = [(w, a + cut, b + cut) for w, a, b in transcribe(part, lang)]
        os.remove(part)
        k = quality(script_words, h)
        print(f"  whisper garbled the start; from {cut:.1f}s it hears {k:.0%} of the script (was {q:.0%})")
        if k > q:
            best, q = h, k
        if q >= 0.8:
            break
    # The best hearing may begin in the MIDDLE of the script: then the part before it is our own first line, only badly
    # heard, not instructions (chhachhundar_hi 2027-01-01: the whole hook was cut off). Keep it and hear it by itself.
    if best and best[0][1] > 1.0:
        skipped = _skipped(script_words, best)
        if skipped >= 4:
            cut = best[0][1] - 0.05
            part = wav + ".part.wav"
            subprocess.run([FFMPEG, "-y", "-v", "error", "-i", wav, "-t", f"{cut:.2f}", part], check=True)
            head = [(w, a, min(b, cut)) for w, a, b in transcribe(part, lang)]
            os.remove(part)
            if head and quality(script_words[:skipped], head) >= 0.35:
                print(f"  the first {skipped} script words are in the part before {cut:.1f}s: nothing is cut")
                return head + best
    # everything before the best cut is instructions, so make script_start cut there even if the words begin at once
    return [("\u2014", 0.0, 0.1)] * 2 + best if best and best[0][1] > 1.0 else best


def align(script_words, heard, total):
    """script_words: list[str]; heard: [(word, start, end)] -> [[word, start, end], ...] for the script words."""
    # character strings with a time for every heard character
    h_chars, h_times = [], []
    for w, a, b in heard:
        n = _norm(w)
        for i, ch in enumerate(n):
            h_chars.append(ch); h_times.append(a + (b - a) * (i + 0.5) / max(1, len(n)))
    s_chars, s_owner = [], []
    for wi, w in enumerate(script_words):
        for ch in _norm(w):
            s_chars.append(ch); s_owner.append(wi)
    t = [None] * len(s_chars)
    sm = difflib.SequenceMatcher(None, s_chars, h_chars, autojunk=False)
    for a, b, n in sm.get_matching_blocks():
        for k in range(n):
            t[a + k] = h_times[b + k]
    starts = [None] * len(script_words)
    for ci, wi in enumerate(s_owner):
        if t[ci] is not None and starts[wi] is None:
            starts[wi] = t[ci]
    # fill unmatched words by spreading them by length between known neighbours
    idx = [i for i, s in enumerate(starts) if s is not None]
    if not idx:
        lens = np.cumsum([0] + [max(1, len(_norm(w))) for w in script_words])
        return [[w, total * lens[i] / lens[-1], total * lens[i + 1] / lens[-1]] for i, w in enumerate(script_words)]
    first_t = heard[0][1] if heard else 0.0
    last_t = heard[-1][2] if heard else total
    known = [(-1, first_t)] + [(i, starts[i]) for i in idx] + [(len(script_words), last_t)]
    for (i0, t0), (i1, t1) in zip(known, known[1:]):
        gap = list(range(i0 + 1, i1))
        if not gap:
            continue
        w = [max(1, len(_norm(script_words[g]))) for g in gap]
        c = np.cumsum([0] + w)
        span = max(0.0, t1 - t0)
        lo = t0 if i0 >= 0 else first_t
        for k, g in enumerate(gap):
            starts[g] = lo + span * c[k] / (c[-1] + (1 if i1 < len(script_words) else 0))
    # keep times increasing, end = next start
    for i in range(1, len(starts)):
        starts[i] = max(starts[i], starts[i - 1] + 0.05)
    out = []
    for i, w in enumerate(script_words):
        end = starts[i + 1] - 0.02 if i + 1 < len(starts) else min(total, starts[i] + 0.6)
        out.append([w, round(starts[i], 3), round(max(end, starts[i] + 0.05), 3)])
    return out


if __name__ == "__main__":
    import json, sys, warnings
    warnings.filterwarnings("ignore")
    fn = _transcribe_pieces if sys.argv[4:] == ["pieces"] else _transcribe_here
    print(json.dumps(fn(sys.argv[1], sys.argv[2], sys.argv[3]), ensure_ascii=False))
