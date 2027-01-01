"""Natural voice from Google Gemini TTS (needs GEMINI_API_KEY in .env).

Gemini returns 24 kHz 16-bit mono sound and no word timings; timings come from align.py.
"""
import base64, io, json, os, time, urllib.error, urllib.request, wave

URL = "https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
DEFAULT_MODEL = "gemini-3.8-flash-tts"
SR = 24000


def _samples(data):
    """The 3.8 models answer with a WAV file, older ones with bare samples. The WAV header used to be kept as sound:
    a tiny click at the start of every take (found 2026-12-31)."""
    if data[:4] != b"RIFF":
        return data
    with wave.open(io.BytesIO(data), "rb") as w:
        if (w.getframerate(), w.getnchannels(), w.getsampwidth()) != (SR, 1, 2):
            raise RuntimeError(f"unexpected voice format {w.getparams()}")
        return w.readframes(w.getnframes())


def synth(turns, voice="Algenib", model=DEFAULT_MODEL, tries=4, speakers=None):
    """Returns raw PCM bytes (s16le, 24 kHz, mono).
    turns = [{"text", "style", "speaker"?}]: every turn has its own acting direction, sent as speechMetadata, NEVER
    inside the text (directions inside the text were read aloud in many videos before 2026-12-31).
    speakers = {"Dadi": "Gacrux", "Kahani": "Algenib"}: two voices in one take (at most 2)."""
    key = os.environ.get("GEMINI_API_KEY")
    if not key:
        raise RuntimeError("GEMINI_API_KEY missing in .env")
    if not model.startswith("gemini-3.8"):
        raise RuntimeError(f"{model}: acting directions need a gemini-3.8 TTS model (flash or flash-lite)")
    if speakers:
        speech = {"multiSpeakerVoiceConfig": {"speakerVoiceConfigs": [
            {"speaker": n, "voiceConfig": {"prebuiltVoiceConfig": {"voiceName": v}}} for n, v in speakers.items()]}}
    else:
        speech = {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice}}}
    parts = [{"text": t["text"], "speechMetadata": {k: t[k] for k in ("speaker", "style") if t.get(k)}} for t in turns]
    body = json.dumps({
        "contents": [{"parts": parts}],
        "generationConfig": {"responseModalities": ["AUDIO"], "speechConfig": speech},
    }).encode()
    last = None
    for i in range(tries):
        req = urllib.request.Request(URL.format(model=model), data=body,
                                     headers={"Content-Type": "application/json", "x-goog-api-key": key})
        try:
            r = json.load(urllib.request.urlopen(req, timeout=1200))  # a ~7-min one-take long voice can take minutes
            part = r["candidates"][0]["content"]["parts"][0]
            return _samples(base64.b64decode(part["inlineData"]["data"]))
        except urllib.error.HTTPError as e:
            last = f"HTTP {e.code}: {e.read()[:2000].decode('utf-8', 'replace')}"
            # Never retry HTTP 429: quota resets after ~22 h and retrying burns requests uselessly.
            if e.code not in (500, 503):
                break
        except (TimeoutError, OSError) as e:  # timed out waiting: the server may still have counted it, never re-send
            last = f"{type(e).__name__}: {e}"
            if isinstance(e, TimeoutError) or "timed out" in str(e):
                break
        except Exception as e:  # network hiccup / empty answer
            last = f"{type(e).__name__}: {e}"
        time.sleep(5 * (i + 1))
    raise RuntimeError(f"Gemini TTS failed: {last}")
