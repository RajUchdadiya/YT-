"""Word timings for voices that don't provide them (e.g. Gemini TTS).

faster-whisper transcribes the audio with word timestamps; the script's own words are then matched
to it letter by letter, so captions show the exact script text in sync with the voice.
"""
import difflib, unicodedata
import numpy as np

_MODEL = {}


def _norm(s):
    s = unicodedata.normalize("NFD", s)
    return "".join(ch for ch in s if (ch.isalnum() or "ऀ" <= ch <= "ॿ") and ch not in "।॥़")


def transcribe(wav, lang="hi", size="small"):
    """Runs whisper in a separate process: its native libraries otherwise crash the later Remotion render."""
    import json, os, subprocess, sys
    env = dict(os.environ, PYTHONIOENCODING="utf-8")
    r = subprocess.run([sys.executable, "-m", "wildlib.align", os.path.abspath(wav), lang, size], capture_output=True,
                       text=True, encoding="utf-8", cwd=os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
                       env=env)
    if r.returncode:
        raise RuntimeError("whisper failed: " + r.stderr[-800:])
    return [tuple(x) for x in json.loads(r.stdout.strip().splitlines()[-1])]


def _transcribe_here(wav, lang, size):
    from faster_whisper import WhisperModel
    if size not in _MODEL:
        _MODEL[size] = WhisperModel(size, device="cpu", compute_type="int8")
    segs, _ = _MODEL[size].transcribe(wav, language=lang, word_timestamps=True, beam_size=5, vad_filter=False)
    return [(w.word.strip(), w.start, w.end) for s in segs for w in s.words]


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
    print(json.dumps(_transcribe_here(sys.argv[1], sys.argv[2], sys.argv[3]), ensure_ascii=False))
