"""AI voiceover with per-word timings (edge-tts neural voices)."""
import asyncio, hashlib, json, os, re, shutil, subprocess, wave
import numpy as np
import edge_tts
from .config import FFMPEG, SR, PAUSE, LANGS


async def _synth(text, voice, rate, pitch="+0Hz"):
    c = edge_tts.Communicate(text, voice, rate=rate, pitch=pitch, boundary="WordBoundary")
    audio, words = bytearray(), []
    async for ch in c.stream():
        if ch["type"] == "audio":
            audio += ch["data"]
        elif ch["type"] == "WordBoundary":
            words.append([ch["text"], ch["offset"] / 1e7, (ch["offset"] + ch["duration"]) / 1e7])
    return bytes(audio), words


def _synth_retry(text, cfg):
    """The free voice service sometimes drops connections: retry, then fall back to the backup voice."""
    import time
    voices = [cfg["voice"]] * 3 + [cfg.get("backup_voice", cfg["voice"])] * 2
    for i, v in enumerate(voices):
        try:
            audio, words = asyncio.run(_synth(text, v, cfg["rate"], cfg.get("pitch", "+0Hz")))
            if audio and words:
                if v != cfg["voice"]:
                    print(f"  (used backup voice {v})")
                return audio, words
        except Exception as e:
            print(f"  voice retry {i + 1}: {type(e).__name__}")
        time.sleep(3 * (i + 1))
    raise RuntimeError(f"Voice service failed for: {text[:60]}")


def _pcm(mp3):
    raw = subprocess.run([FFMPEG, "-v", "error", "-i", mp3, "-f", "s16le", "-ac", "1", "-ar", str(SR), "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.int16)


def _trim(pcm, thr=300):
    idx = np.where(np.abs(pcm) > thr)[0]
    if not len(idx):
        return pcm, 0.0
    a, b = max(idx[0] - int(0.03 * SR), 0), min(idx[-1] + int(0.08 * SR), len(pcm))
    return pcm[a:b], a / SR


def _cap_gaps(pcm, words, max_gap, thr=300, win=0.02):
    """Ease long silences inside the speech without making them all alike.
    Until 2026-12-31 every pause over max_gap was cut to exactly max_gap: all pauses came out the same length and the
    owner heard at once that the voice was not a real person. Now a longer pause stays longer (max_gap 0.4: 0.5 s -> 0.44,
    1.0 -> 0.62, 1.7 -> 0.86), the cut is made in the quietest spot so breaths survive, and the join is blended.
    Word timings after each cut are shifted to stay in sync."""
    hop, n0 = int(win * SR), int(0.012 * SR)
    n = len(pcm) // hop
    loud = np.array([np.abs(pcm[i * hop:(i + 1) * hop]).max() > thr for i in range(n)])
    energy = np.concatenate([[0.0], np.cumsum(pcm.astype(float) ** 2)])
    keep, cuts, pos, i = [], [], 0, 0          # cuts: (time_s, seconds_removed)
    while i < n:
        j = i
        while j < n and not loud[j]:
            j += 1
        run = (j - i) * win
        if run > max_gap and i > 0 and j < n:
            d = int((run - max_gap) * 0.65 * SR)
            lo, hi = i * hop + n0 * 3, j * hop - n0 * 3 - d
            if d > n0 * 2 and hi > lo:
                at = np.arange(lo, hi, 48)
                a = int(at[np.argmin(energy[at + d] - energy[at])])
                left = pcm[pos:a].astype(float)
                f = np.linspace(0, 1, n0)
                left[-n0:] = left[-n0:] * (1 - f) + pcm[a + d - n0:a + d] * f
                keep.append(left.astype(np.int16))
                cuts.append((a / SR, d / SR))
                pos = a + d
        i = max(j, i + 1)
    keep.append(pcm[pos:])
    def shift(t):   # a time inside a removed stretch lands at its cut point (before 2026-12-23 it jumped back past it)
        return t - sum(min(d, t - at) for at, d in cuts if t > at)
    return np.concatenate(keep), [[w, shift(a), shift(b)] for w, a, b in words]


def sc_pause(scene, default):
    return scene.get("pause", default)


def _letters(s):
    import unicodedata
    s = unicodedata.normalize("NFD", s)
    return "".join(ch for ch in s if ch.isalnum() or "ऀ" <= ch <= "ॿ" and ch not in "।॥")


def _narrate_whole(topic, lang, work, cfg):
    """Read the WHOLE script in one take (natural flow like a person reading), then split it
    into scenes using the word timings. No artificial silence is added between scenes."""
    texts = [s[lang] for s in topic["scenes"]]
    text = " ".join(texts)
    pk = f"|{cfg['pitch']}" if cfg.get("pitch") else ""
    key = hashlib.md5(f"whole|{cfg['voice']}|{cfg['rate']}{pk}|{text}".encode()).hexdigest()[:10]
    mp3 = os.path.join(work, f"vo_{lang}_whole_{key}.mp3")
    if not os.path.exists(mp3):
        audio, words = _synth_retry(text, cfg)
        open(mp3, "wb").write(audio)
        json.dump(words, open(mp3 + ".json", "w", encoding="utf-8"), ensure_ascii=False)
    words = json.load(open(mp3 + ".json", encoding="utf-8"))
    pcm, lead = _trim(_pcm(mp3))
    words = [[w, max(a - lead, 0), max(b - lead, 0)] for w, a, b in words]
    if cfg.get("max_gap"):
        pcm, words = _cap_gaps(pcm, words, cfg["max_gap"])
    tail = topic["scenes"][-1].get("pause", 0.6)
    pcm = np.concatenate([pcm, np.zeros(int(tail * SR), np.int16)])
    total = len(pcm) / SR
    # assign spoken words to scenes by matching letters
    groups, wi = [], 0
    for tx in texts:
        need, got, g = len(_letters(tx)), 0, []
        while wi < len(words) and (got < need or not g):
            g.append(words[wi]); got += len(_letters(words[wi][0])); wi += 1
        groups.append(g)
    groups[-1] += words[wi:]
    starts = [0.0] + [max(0.0, g[0][1] - 0.12) if g else 0.0 for g in groups[1:]]
    segs = []
    for i, g in enumerate(groups):
        end = starts[i + 1] if i + 1 < len(groups) else total
        segs.append(dict(start=starts[i], dur=end - starts[i], words=g))
    wav = os.path.join(work, f"voice_{lang}.wav")
    with wave.open(wav, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    return wav, segs, total


# Who is speaking, in a few words. It goes in front of every scene's own "act". Short on purpose: long style texts
# make the voice drift (Gemini docs), and instructions never go into the spoken text.
# "smooth connected speech, hardly pausing" is what makes it sound like a person: measured 2026-12-31 on one story,
# "narrator" or "casual, relaxed" styles were silent 38-41% of the time, this one 22% (good Shorts: 16-24%).
GEMINI_STYLE = "lively Indian friend telling a funny scary true story, full of energy, smooth connected speech, hardly pausing"
GEMINI_STYLE_EN = "lively American friend telling a true story, warm and clear, smooth connected speech"
# Optional mood of the whole video: topic["style"]["tone"].
TONES = {"dramatic": "gripping and suspenseful", "wonder": "amazed and curious", "funny": "playful and witty"}

# Sounds a voice can make in the middle of a line, written in the script as <gasp>. Never drawn on screen.
TAGS = {"gasp", "laugh", "chuckle", "giggle", "sigh", "scream", "shriek", "sob", "yawn", "sneeze", "phew", "groan",
        "throat-clearing", "tsk", "short pause"}
_TAG = re.compile(r"<([^<>]*)>\s*")


def prepare(topic):
    """Split the script into what is acted (say_hi, with <gasp> tags) and the plain words (hi) that everything else uses."""
    for s in topic.get("scenes", []) + [c for sec in topic.get("sections", []) for c in sec.get("scenes", [])]:
        for lang in ("hi", "en"):
            if isinstance(s.get(lang), str) and "<" in s[lang]:
                bad = [t for t in _TAG.findall(s[lang]) if t not in TAGS]
                if bad:
                    raise ValueError(f"unknown voice sound {bad}, use one of {sorted(TAGS)}")
                s[f"say_{lang}"] = s[lang]
                s[lang] = _TAG.sub("", s[lang]).strip()
    return topic


def _turns(scenes, lang, cfg, tone):
    """One turn per scene (neighbours with the same speaker and act are joined), each with its own direction."""
    base = cfg.get("style") or (GEMINI_STYLE if lang == "hi" else GEMINI_STYLE_EN)
    who_style = cfg.get("speaker_styles", {})       # {"Dadi": "funny, bossy old Indian grandmother"}
    out = []
    for s in scenes:
        style = ", ".join(x for x in (who_style.get(s.get("who"), base), TONES[tone] if tone and not s.get("act") else None, None if s.get("act") == "plain" else s.get("act")) if x)
        text = s.get(f"say_{lang}", s[lang])
        if lang == "hi":                            # the voice stops ~0.7 s at every comma, a person does not
            text = text.replace(",", "")
        t = {"text": text, "style": style}
        if cfg.get("speakers"):
            t["speaker"] = s["who"]
        if out and (out[-1]["style"], out[-1].get("speaker")) == (style, t.get("speaker")):
            out[-1]["text"] += " " + t["text"]
        else:
            out.append(t)
    return out


def _flow(pcm):
    """(share of silence, seconds of talk between pauses): a halting voice sounds like a machine. Good takes: 16-24%, 1.4+ s."""
    e = np.sqrt((pcm[:len(pcm) // 480 * 480].astype(float).reshape(-1, 480) ** 2).mean(1)) > 260
    on = np.where(e)[0]
    if not len(on):
        return 1.0, 0.0
    runs, k = [], 0
    for v in e[on[0]:on[-1] + 1]:
        if v:
            runs += [k] if k >= 12 else []
            k = 0
        else:
            k += 1
    n = on[-1] + 1 - on[0]
    return sum(runs) / n, (n - sum(runs)) * 0.02 / (len(runs) + 1)


def _even_out(pcm, segs, limit=4.0):
    """Lift lines spoken much quieter than the rest (hushed acting measured 8 dB down: lost on a phone speaker)
    and calm lines that jump out. The acting stays, only its volume comes within `limit` dB of the middle."""
    def level(g):
        x = pcm[int(g["start"] * SR):int((g["start"] + g["dur"]) * SR)].astype(float) / 32768
        e = np.sqrt((x[:len(x) // 480 * 480].reshape(-1, 480) ** 2).mean(1)) if len(x) >= 480 else np.zeros(1)
        e = e[e > 0.01]
        return 20 * np.log10(np.sqrt((e ** 2).mean())) if len(e) else None
    lv = [level(g) for g in segs]
    mid = np.median([v for v in lv if v is not None] or [0])
    gain = np.array([0.0 if v is None else float(np.clip(mid - v, -99, 99) - np.clip(mid - v, -limit, limit)) for v in lv])
    if np.abs(gain).max() < 0.5:
        return pcm
    t = np.concatenate([[g["start"], g["start"] + max(0.06, g["dur"] - 0.06)] for g in segs])
    curve = np.interp(np.arange(len(pcm)) / SR, t, np.repeat(np.clip(gain, -10, 10), 2))
    y = pcm.astype(float) * 10 ** (curve / 20)
    print("  volume evened out: " + ", ".join(f"scene {i + 1} {g:+.0f} dB" for i, g in enumerate(gain) if abs(g) >= 0.5))
    return np.clip(y, -32000, 32000).astype(np.int16)


def _late_start(raw, words, heard):
    """Seconds to cut when the script's first word sits late and English was heard before it, else None.

    script_start() compares spellings and can miss a long preamble when whisper writes the Hindi hook oddly
    (chhat_kaun_1_hi 2026-12-29: 17 s of "Read this Hindi night suspense story aloud" stayed in, hook at 17.6 s).
    Cuts at the end of the longest pause around the first word, so the hook's first sound is never clipped."""
    t = words[0][1] if words else 0.0
    before = [h[0] for h in heard if h[2] < t]
    if t < 2.0 or sum(bool(re.search(r"[A-Za-z]", w)) for w in before) < max(3, len(before) * 0.4):
        return None
    with wave.open(raw, "rb") as w:
        sr = w.getframerate()
        x = np.abs(np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float))
    win = int(sr * 0.02)
    e = x[:len(x) // win * win].reshape(-1, win).mean(1)
    quiet = e < e.max() * 0.03
    best, run = (0, None), 0
    for i in range(int((t - 1.2) / 0.02), min(len(e), int((t + 1.2) / 0.02))):
        if quiet[i]:
            run += 1
        else:
            if run > best[0]:
                best = (run, i)
            run = 0
    return max(0.0, (best[1] * 0.02 if best[1] else t) - 0.08)


def _narrate_gemini(topic, lang, work, cfg):
    """Natural Gemini voice for the whole script in one take; word timings via align.py."""
    from . import gemini_tts, align
    texts = [s[lang] for s in topic["scenes"]]
    text = " ".join(texts)
    tone = topic.get("style", {}).get("tone")
    if tone and tone not in TONES:
        raise ValueError(f"unknown tone {tone!r}, use one of {sorted(TONES)}")
    acted = any(sc.get("act") for sc in topic["scenes"])
    style = cfg.get("style", TONES[tone] if tone else (GEMINI_STYLE if lang == "hi" else GEMINI_STYLE_EN))
    model = cfg.get("model", gemini_tts.DEFAULT_MODEL)
    tempo = cfg.get("tempo", 1.0)                  # >1 = faster speech, same pitch (time-stretch)
    tk = f"|t{tempo}" if tempo != 1.0 else ""
    speakers = cfg.get("speakers")                  # character dialogue: {"Dadi": "Gacrux", "Ullu": "Algenib"}, scene "who"
    if speakers:
        lines = []
        for s in topic["scenes"]:
            who = s.get("who")
            if who not in speakers:
                raise ValueError(f"scene {s.get('title')!r}: 'who' must be one of {list(speakers)}")
            if lines and lines[-1][0] == who:
                lines[-1][1].append(s[lang])
            else:
                lines.append((who, [s[lang]]))
        prompt_text = "\n".join(f"{w}: {' '.join(t)}" for w, t in lines)
        tk += "|sp" + json.dumps(speakers, sort_keys=True) + prompt_text
    turns = _turns(topic["scenes"], lang, cfg, tone)
    if acted:                                       # takes made before 2026-12-31 (no "act") keep their old cache name
        tk += "|act" + json.dumps(turns, ensure_ascii=False, sort_keys=True)
    key = hashlib.md5(f"gemini|{model}|{cfg['voice']}|{style}|{text}{tk}".encode()).hexdigest()[:10]
    raw = os.path.join(work, f"vo_{lang}_gemini_{key}.wav")
    wj = raw + ".json"
    if not os.path.exists(wj):
        if os.path.exists(raw):                       # voice already made (e.g. alignment failed last time): no new request
            print("  reusing the saved Gemini take (no new voice request)")
            with wave.open(raw, "rb") as w:
                n_samples = w.getnframes() / (w.getframerate() / gemini_tts.SR)
            pcm_len = int(n_samples * 2 * tempo)      # file is already tempo-adjusted
        else:
            missing = [i + 1 for i, sc in enumerate(topic["scenes"]) if not sc.get("act")]
            if missing:                                # owner 2026-12-31: the listener must get lost in the voice
                raise RuntimeError(f"no voice made: scenes {missing} have no \"act\" (how this line is spoken, 2-8 English words)")
            pcm = gemini_tts.synth(turns, voice=cfg["voice"], model=model, speakers=speakers)
            with wave.open(raw, "wb") as w:
                w.setnchannels(1); w.setsampwidth(2); w.setframerate(gemini_tts.SR)
                w.writeframes(pcm)
            pcm_len = len(pcm)
            if tempo != 1.0:
                tmp = raw + ".tmp.wav"
                subprocess.run([FFMPEG, "-y", "-v", "error", "-i", raw, "-af", f"atempo={tempo}", tmp], check=True)
                os.replace(tmp, raw)
        tokens = text.split()
        heard = align.hear(raw, tokens, lang)
        dur = pcm_len / 2 / gemini_tts.SR / tempo
        i0 = align.script_start(tokens, heard)
        if i0 > 0 and lang != "en":
            # The instructions are English, the script is not: never cut past the first script word after the LAST English
            # word heard (billi_rasta_hi 2026-12-23: the cut landed 1.4 s late and ate the hook "रुको! बिल्ली ने").
            lat = [j for j in range(i0) if re.search(r"[A-Za-z]", heard[j][0])]
            if lat and lat[-1] + 1 < i0:
                print(f"  cut moved back to just after the last English word ({heard[lat[-1]][0].strip()!r})")
                i0 = lat[-1] + 1
        if lang != "en":
            # English words still in front of the first Hindi word are left-over instructions ("the quick, lively pace"
            # stayed in sherni_thukra_hi 2026-12-28 and the hook started 2.4 s late): cut them too.
            lead = 0
            while lead < min(12, len(heard)) and not re.search(r"[\u0900-\u097F]", heard[lead][0]):
                lead += 1
            if lead > i0 and any(re.search(r"[A-Za-z]", h[0]) for h in heard[:lead]):
                print(f"  {lead - i0} more English word(s) before the script: cut later")
                i0 = lead
        if i0 > 0:                                    # the model read the instructions first: cut them off
            cut = max(0.0, heard[i0][1] - 0.08)
            shutil.copy(raw, raw + ".orig.wav")       # keep the full take: a wrong cut must never lose the voice
            tmp = raw + ".cut.wav"
            subprocess.run([FFMPEG, "-y", "-v", "error", "-ss", f"{cut:.3f}", "-i", raw, tmp], check=True)
            os.replace(tmp, raw)
            heard = [(w, a - cut, b - cut) for w, a, b in heard[i0:]]
            dur -= cut
            print(f"  cut {cut:.1f}s of read-aloud instructions before the script")
        words = align.align(tokens, heard, dur)
        if i0 == 0 and words and words[0][1] > 2.0:   # whisper garbled the opening (bhasmasur_mohini_hi 2026-12-14:
            print("  word timing starts late, timing the take again")  # 1st word put at 7.8 s, a 2nd run was right)
            words2 = align.align(tokens, align.transcribe(raw, lang), dur)
            if words2[0][1] < words[0][1]:
                words = words2
        cut = _late_start(raw, words, heard) if lang != "en" and i0 == 0 else None
        if cut:                                       # instructions the checks above missed (chhat_kaun_1_hi, 17 s)
            shutil.copy(raw, raw + ".orig.wav")
            tmp = raw + ".cut.wav"
            subprocess.run([FFMPEG, "-y", "-v", "error", "-ss", f"{cut:.3f}", "-i", raw, tmp], check=True)
            os.replace(tmp, raw)
            print(f"  cut {cut:.1f}s of read-aloud instructions (found by the word timing), timing the clean take again")
            words = align.align(tokens, align.transcribe(raw, lang), dur - cut)
        json.dump(words, open(wj, "w", encoding="utf-8"), ensure_ascii=False)
    words = json.load(open(wj, encoding="utf-8"))
    pcm = _pcm(raw)                                   # resampled to SR
    pcm, lead = _trim(pcm)
    words = [[w, max(a - lead, 0), max(b - lead, 0)] for w, a, b in words]
    if cfg.get("max_gap"):
        pcm, words = _cap_gaps(pcm, words, cfg["max_gap"])
    tail = topic["scenes"][-1].get("pause", 0.6)
    pcm = np.concatenate([pcm, np.zeros(int(tail * SR), np.int16)])
    total = len(pcm) / SR
    groups, wi = [], 0
    for tx in texts:                                  # script tokens map 1:1 onto aligned words
        n = len(tx.split())
        groups.append(words[wi:wi + n]); wi += n
    loud = np.abs(pcm) > 300
    for g in groups[1:]:   # a scene's first word placed in silence (whisper guessed early): move it to where speech starts
        if g:
            a = int(g[0][1] * SR)
            if a < len(loud) and not loud[max(0, a - int(0.03 * SR)):a + int(0.03 * SR)].any():
                on = np.argmax(loud[a:a + int(0.8 * SR)])
                if loud[a:a + int(0.8 * SR)].any():
                    t = (a + on) / SR
                    g[0] = [g[0][0], t, max(g[0][2], t + 0.1)]
    starts = [0.0]
    for i, g in enumerate(groups[1:], 1):
        s = max(0.0, g[0][1] - 0.12)
        # a scene never starts before the previous scene's last word has ended (billi_rasta_hi 2026-12-23: whisper put
        # "गलत" 0.3 s too early, so Ullu's scene began while Dadi was still saying "काट दिया")
        prev_end = groups[i - 1][-1][2] if groups[i - 1] else s
        if prev_end > s + 0.12 and (len(g) < 2 or prev_end < g[1][1]):
            s = prev_end - 0.05
            g[0] = [g[0][0], max(g[0][1], prev_end), max(g[0][2], prev_end + 0.1)]
        starts.append(max(s, starts[-1] + 0.3))
    segs = [dict(start=starts[i], dur=(starts[i + 1] if i + 1 < len(groups) else total) - starts[i], words=g)
            for i, g in enumerate(groups)]
    if acted:
        quiet, talk = _flow(pcm)
        print(f"  flow: silent {quiet:.0%}, talks {talk:.1f}s between pauses"
              + ("  LOOK AT THIS: halting, sounds like a machine; fewer full stops, simpler acts" if quiet > 0.28 else ""))
        pcm = _even_out(pcm, segs)
    wav = os.path.join(work, f"voice_{lang}.wav")
    with wave.open(wav, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    return wav, segs, total


def narrate(topic, lang, work):
    """Returns (wav_path, scenes[{start,dur,words}], total_seconds)."""
    cfg = {**LANGS[lang], **topic.get("style", {}).get("voice", {}).get(lang, {})}
    pause = topic.get("style", {}).get("pause", PAUSE)
    if cfg.get("engine") == "gemini" or cfg.get("whole"):
        fn = _narrate_gemini if cfg.get("engine") == "gemini" else _narrate_whole
        wav, segs, t = fn(topic, lang, work, cfg)
        if cfg.get("fx"):
            fx = os.path.join(work, f"voice_{lang}_fx.wav")
            subprocess.run([FFMPEG, "-y", "-v", "error", "-i", wav, "-af", cfg["fx"], "-ar", str(SR), fx], check=True)
            wav = fx
        return wav, segs, t
    segs, parts, t = [], [], 0.0
    for i, s in enumerate(topic["scenes"]):
        text = s[lang]
        pk = f"|{cfg['pitch']}" if cfg.get("pitch") else ""
        key = hashlib.md5(f"{cfg['voice']}|{cfg['rate']}{pk}|{text}".encode()).hexdigest()[:10]
        mp3 = os.path.join(work, f"vo_{lang}_{i:02d}_{key}.mp3")
        if not os.path.exists(mp3):
            audio, words = _synth_retry(text, cfg)
            open(mp3, "wb").write(audio)
            json.dump(words, open(mp3 + ".json", "w", encoding="utf-8"), ensure_ascii=False)
        words = json.load(open(mp3 + ".json", encoding="utf-8"))
        pcm, lead = _trim(_pcm(mp3))
        words = [[w, max(a - lead, 0), max(b - lead, 0)] for w, a, b in words]
        lead = 0.0
        if cfg.get("max_gap"):
            pcm, words = _cap_gaps(pcm, words, cfg["max_gap"])
        speech = len(pcm) / SR
        dur = speech + sc_pause(s, pause)
        segs.append(dict(start=t, dur=dur,
                         words=[[w, max(a - lead, 0) + t, max(b - lead, 0) + t] for w, a, b in words]))
        parts += [pcm, np.zeros(int(sc_pause(s, pause) * SR), np.int16)]
        t += dur
    wav = os.path.join(work, f"voice_{lang}.wav")
    with wave.open(wav, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(np.concatenate(parts).tobytes())
    if cfg.get("fx"):  # voice colouring (EQ/compressor); must not change timing
        fx = os.path.join(work, f"voice_{lang}_fx.wav")
        subprocess.run([FFMPEG, "-y", "-v", "error", "-i", wav, "-af", cfg["fx"], "-ar", str(SR), fx], check=True)
        wav = fx
    return wav, segs, t
