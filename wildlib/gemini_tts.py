"""Natural voice from Google Gemini TTS (needs GEMINI_API_KEY in .env).

Gemini returns raw 24 kHz 16-bit mono PCM and no word timings; timings come from align.py.
"""
import base64, json, os, time, urllib.error, urllib.request

URL = "https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
DEFAULT_MODEL = "gemini-3.8-flash-tts"
SR = 24000


def synth(text, voice="Charon", style="", model=DEFAULT_MODEL, tries=4, speakers=None):
    """Returns raw PCM bytes (s16le, 24 kHz, mono).
    speakers = {"Dadi": "Gacrux", "Ullu": "Algenib"}: a two-voice dialogue in one take; text lines start "Dadi: ..."."""
    key = os.environ.get("GEMINI_API_KEY")
    if not key:
        raise RuntimeError("GEMINI_API_KEY missing in .env")
    prompt = f"{style.strip()}\n\n{text}" if style else text
    if speakers:
        speech = {"multiSpeakerVoiceConfig": {"speakerVoiceConfigs": [
            {"speaker": n, "voiceConfig": {"prebuiltVoiceConfig": {"voiceName": v}}} for n, v in speakers.items()]}}
    else:
        speech = {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice}}}
    parts = [{"text": prompt}]
    if speakers:                                  # the API wants one text part per line, each naming its speaker
        parts = []
        for ln in text.splitlines():
            who, _, line = ln.partition(":")
            parts.append({"text": line.strip(), "speechMetadata": {"speaker": who.strip()}})
        if style:
            parts[0]["text"] = f"{style.strip()} {parts[0]['text']}"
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
            return base64.b64decode(part["inlineData"]["data"])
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
