"""Upload pack for every video: output/<slug>/upload.md (owner's standing order, 2026-12-08).

Everything the owner pastes into YouTube Studio, in one file, in Studio's order: channel, schedule time,
titles, thumbnail, playlist, audience, tags, location, category, language, subtitles,
pinned comment. YouTube's limits are checked here so nothing gets rejected or silently cut.

Topic JSON needs an "upload" block:
  "upload": {
    "titles": ["best title", "option 2", "option 3"],      # first = recommended
    "hashtags": ["#Octopus", "#DeepSea", "#Shorts"],        # first 3 show above the title
    "tags": ["octopus", "deep sea", ...],
    "location": "Monterey Canyon, California, USA",         # where the story happened
    "playlist": "Ocean Weirdos",
    "pinned_comment": "Would you wait 53 months for anything? 👇",
    "thumbnail": 1                                          # which thumbnail_N.png to use
  }
"""
import os
import re

CHANNELS = {
    "en": dict(name="Unbelievably Wild (@UnbelievablyWild)", time="10:00 PM IST", lang="English",
               ai="Voice generated with AI. Animation, music and sound effects are original, made in code.",
               sources="Sources:", follow="Follow for a new true animal story every day."),
    "hi": dict(name="जानवर के राज़ (@JaanwarKeRaaz)", time="5:45 PM IST", lang="Hindi",
               ai="आवाज़ AI से बनाई गई है। एनिमेशन, म्यूज़िक और साउंड इफ़ेक्ट ओरिजिनल हैं, कोड से बनाए गए।",
               sources="स्रोत (Sources):", follow="ऐसी ही सच्ची कहानियों के लिए Subscribe करें, रोज़ नया Short!"),
}
LIMITS = dict(title=100, title_good=60, description=5000, tags=500, hashtags=15)


def _tags_len(tags):
    """Studio counts commas and adds quotes around tags with spaces."""
    return sum(len(t) + (2 if " " in t else 0) for t in tags) + max(0, len(tags) - 1)


def check(topic):
    up = topic.get("upload")
    if not up:
        return ["topic has no \"upload\" block"]
    errs = []
    for t in up.get("titles", []):
        if re.search(r"[ऀ-ॿ]", t):  # owner's rule (2026-12-09): titles in English letters on both channels
            errs.append(f"title must be in English letters (romanise the Hindi): {t}")
    for t in titles(topic):
        if ylen(t) > LIMITS["title"]:
            errs.append(f"title over {LIMITS['title']} chars: {t}")
        if t.count("#") < 2:
            errs.append(f"title has room for fewer than 2 hashtags, shorten it: {t}")
    bad_h = [h for h in up.get("hashtags", []) + up.get("title_hashtags", []) if not h.isascii() or " " in h]
    if bad_h:
        errs.append("hashtags must be English letters with no spaces: " + ", ".join(bad_h))
    if len(up.get("titles", [])) < 3:
        errs.append("give 3 titles")
    for k in ("tags", "hashtags", "location", "playlist", "pinned_comment"):
        if not up.get(k):
            errs.append(f"missing {k}")
    bad = [t for t in up.get("tags", []) if not t.isascii()]
    if bad:  # owner's rule (2026-12-08): tags in English letters on both channels (Hindi words romanised)
        errs.append("tags must be in English letters, romanise these: " + ", ".join(bad))
    if _tags_len(up.get("tags", [])) > LIMITS["tags"]:
        errs.append(f"tags {_tags_len(up['tags'])} chars, limit {LIMITS['tags']}: remove some")
    if len(up.get("hashtags", [])) > LIMITS["hashtags"]:
        errs.append("too many hashtags (YouTube ignores all of them above 15)")
    return errs


def ylen(s):
    """Title length as YouTube may count it: emoji (outside the basic plane) count as 2, to stay safe."""
    return sum(2 if ord(c) > 0xFFFF else 1 for c in s)


def title_tags(topic):
    """Hashtags for titles, in priority order: title_hashtags first, then the topic's hashtags (no duplicates)."""
    up, seen, out = topic.get("upload", {}), set(), []
    for h in up.get("title_hashtags", ["#shorts"]) + up.get("hashtags", []):
        if h.lower() not in seen:
            seen.add(h.lower()); out.append(h.lower())
    return out


def titles(topic):
    """Owner's rule (2026-12-09): Shorts show hashtags only from the title, so each title is packed with as many
    hashtags as fit in YouTube's 100-character limit, in priority order."""
    out = []
    for t in topic.get("upload", {}).get("titles", []):
        t = t.strip()
        for h in title_tags(topic):
            if ylen(f"{t} {h}") <= LIMITS["title"]:
                t = f"{t} {h}"
        out.append(t)
    return out


def instagram(topic):
    """Instagram Reels caption for the Hindi page (owner's order 2026-12-10, Hindi only): the hook line, the
    comment question and 3-5 hashtags (more no longer help on Instagram). Override with upload.instagram."""
    up = topic.get("upload", {})
    ig = up.get("instagram", {})
    tags = ig.get("hashtags") or [h for h in title_tags(topic) if h != "#shorts"]
    if "#jaanwarkeraaz" not in tags:
        tags = tags[:4] + ["#jaanwarkeraaz"]
    tags = tags[:5]
    line = ig.get("caption") or up.get("titles", [""])[0].strip()
    return f"{line}\n\n{up.get('pinned_comment', '')}\n\n{' '.join(tags)}"


def _footage_credits(topic):
    """Credit lines for the real clips a hybrid topic uses (read from the fetch manifests in build/<slug>/media)."""
    import json
    from .config import ROOT
    out = []
    for sc in topic.get("scenes", []):
        c = sc.get("clip")
        man = c and os.path.join(ROOT, "build", topic["slug"], "media", f"{c['q']}.json")
        if man and os.path.exists(man):
            it = json.load(open(man, encoding="utf-8"))["items"][c.get("pick", 0)]
            out.append(f"{it['credit']} ({it['license']}): {it['page']}")
    return sorted(set(out))


def _sources(topic):
    """Fact sources, kept in credits.md. Shorts go up with no description (owner's choice 2026-12-09)."""
    # a source is a URL or a [note, URL] pair
    return "\n".join(f"  - {s[-1] if isinstance(s, (list, tuple)) else s}" for s in topic.get("sources", []))


def write(topic, out, total=None):
    """Writes out/upload.md and out/credits.md. Returns the path, or raises if a YouTube limit is broken."""
    errs = check(topic)
    if errs:
        raise RuntimeError("upload pack: " + "; ".join(errs))
    slug, lang = topic["slug"], topic.get("lang", "hi")
    up, ch = topic["upload"], CHANNELS[lang]
    thumb = up.get("thumbnail", 1)
    length = f"{total:.0f} s, " if total else ""
    tlist = "\n".join(f"{i + 1}. {t}  ({ylen(t)}/100 chars){'  ⭐ recommended' if i == 0 else ''}"
                      for i, t in enumerate(titles(topic)))
    tl = _tags_len(up["tags"])
    md = f"""# Upload pack: {slug}

| | |
|---|---|
| **Channel** | {ch['name']} |
| **Schedule** | **{ch['time']}** (Visibility → Schedule, time zone India) |
| **Video file** | `{slug}.mp4` ({length}9:16, 1080x1920) |
| **Thumbnail** | `thumbnail_{thumb}.png` (other option: `thumbnail_{2 if thumb == 1 else 1}.png`) |
| **📍 Location** | **{up['location']}** (Studio: Show more → Video location, type it and pick the match; in the mobile app: Add location) |

## 1. Title (copy the ⭐ one, hashtags included)
{tlist}

## 2. Description
Leave it empty. Shorts don't need one (owner's choice). Fact sources are in `credits.md`.

## 3. Thumbnail
Upload `thumbnail_{thumb}.png`. For Shorts this option is sometimes only in the YouTube mobile app; if neither shows it, skip it.

## 4. Playlist
{up['playlist']}

## 5. Audience
**No, it's not made for kids**

## 6. Show more
- **Altered content:** No ({'real wildlife footage, not AI-made; the rest is cartoon animation' if any(s.get('clip') for s in topic['scenes']) else 'cartoon animation, not realistic'})
- **Tags** (copy the line, {tl}/500 characters):
```
{', '.join(up['tags'])}
```
- **Language:** {ch['lang']}
- **Captions:** {'None: the Hindi channel has no subtitles' if lang == 'hi' else 'Subtitles → Upload file → With timing → `subtitles.srt`'}
- **Video location:** {up['location']}
- **Category:** Education
- **Comments:** On

## 7. After it goes live: pin this comment
```
{up['pinned_comment']}
```
Reply to every comment in the first hour.
"""
    if lang == "hi":
        md += f"""
---

# Instagram Reel (Hindi page)
Post the same `{slug}.mp4` (no watermark) **1-2 hours after the YouTube upload**, same day.

1. **New → Reel**, pick `{slug}.mp4`. Keep the original audio; don't add music.
2. **Cover:** "Edit cover" → "Add from camera roll" → `thumbnail_{thumb}.png`
3. **Caption** (copy all of it):
```
{instagram(topic)}
```
4. **Add location:** {up['location']}
5. **Share to Facebook:** off. **Also share to feed:** on.
6. After it goes live, pin the same comment question and reply to every comment in the first hour.
"""
    path = os.path.join(out, "upload.md")
    open(path, "w", encoding="utf-8").write(md)
    voice = topic.get("style", {}).get("voice", {}).get(lang, {})
    credits = (f"# Credits: {slug}\n"
               "- Animation and character art: original, drawn in code (React/SVG with Remotion). No third-party images or footage.\n"
               f"- Voice: Google Gemini TTS, voice \"{voice.get('voice', 'Algenib')}\", whole script in one take.\n"
               "- Music: original, generated in code. Sound effects: synthesised in code.\n"
               "- Fonts: Baloo 2 and Mukta (Google Fonts, SIL Open Font License).\n"
               "- Fact sources:\n" + _sources(topic) + "\n")
    foot = _footage_credits(topic)
    if foot:                              # hybrid video: credit every real clip (licence + page)
        credits = credits.replace("No third-party images or footage.", "Real footage only where listed below.")
        credits += "- Real footage (free licence, no AI-tagged clips):\n" + "".join(f"  - {c}\n" for c in foot)
    open(os.path.join(out, "credits.md"), "w", encoding="utf-8").write(credits)
    old = os.path.join(out, "youtube_metadata.md")
    if os.path.exists(old):
        os.remove(old)          # replaced by upload.md
    return path
