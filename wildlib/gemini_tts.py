"""Natural voice from Google Gemini TTS (needs GEMINI_API_KEY in .env).

Gemini returns raw 24 kHz 16-bit mono PCM and no word timings; timings come from align.py.
"""
import base64, json, os, time, urllib.error, urllib.request

URL = "https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
DEFAULT_MODEL = "gemini-3.8-flash-tts"
SR = 24000


def synth(text, voice="Charon", style="", model=DEFAULT_MODEL, tries=4):
    """Returns raw PCM bytes (s16le, 24 kHz, mono)."""
    key = os.environ.get("GEMINI_API_KEY")
    if not key:
        raise RuntimeError("GEMINI_API_KEY missing in .env")
    prompt = f"{style.strip()}\n\n{text}" if style else text
    body = json.dumps({
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {
            "responseModalities": ["AUDIO"],
            "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice}}},
        },
    }).encode()
    last = None
    for i in range(tries):
        req = urllib.request.Request(URL.format(model=model), data=body,
                                     headers={"Content-Type": "application/json", "x-goog-api-key": key})
        try:
            r = json.load(urllib.request.urlopen(req, timeout=180))
            part = r["candidates"][0]["content"]["parts"][0]
            return base64.b64decode(part["inlineData"]["data"])
        except urllib.error.HTTPError as e:
            last = f"HTTP {e.code}: {e.read()[:2000].decode('utf-8', 'replace')}"
            if e.code not in (429, 500, 503):
                break
        except Exception as e:  # network hiccup / empty answer
            last = f"{type(e).__name__}: {e}"
        time.sleep(5 * (i + 1))
    raise RuntimeError(f"Gemini TTS failed: {last}")
