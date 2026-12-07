import os
import imageio_ffmpeg

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W, H, FPS = 1080, 1920, 30
SR = 24000                 # voice sample rate
PAUSE = 0.18               # silence between scenes (s)
UA = "WildlifeShortsPipeline/1.0"
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()

# Voice + fonts per language. Change voices here (list: edge-tts --list-voices).
LANGS = {
    "en": dict(voice="en-US-AndrewMultilingualNeural", backup_voice="en-US-ChristopherNeural", rate="+6%",
               head_font="Impact", cap_font="Arial", upper=True, chunk_chars=16),
    "hi": dict(voice="hi-IN-MadhurNeural", backup_voice="hi-IN-SwaraNeural", rate="+4%",
               head_font="Nirmala UI", cap_font="Nirmala UI", upper=False, chunk_chars=18),
}
FONT_FILES = ["impact.ttf", "arialbd.ttf", "Nirmala.ttf", "NirmalaB.ttf", "georgia.ttf", "georgiab.ttf"]


def load_env():
    """Read KEY=VALUE lines from .env into os.environ (API keys)."""
    p = os.path.join(ROOT, ".env")
    if os.path.exists(p):
        for line in open(p, encoding="utf-8"):
            line = line.strip()
            if line and not line.startswith("#") and "=" in line:
                k, v = line.split("=", 1)
                os.environ.setdefault(k.strip(), v.strip().strip('"'))
