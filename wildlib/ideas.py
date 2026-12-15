"""Topic research from real search demand: YouTube's own search suggestions (what people actually type).

`wild.py ideas hi` / `wild.py ideas en` / `wild.py ideas "kya ullu"` prints the suggestions for seed phrases, keeps only
animal-related ones and marks the ones the channel already covered. Use it before picking a topic and to start the
title with the searched words (bhalu_maa_hi got 12% of its views from YouTube search with a searched title).
Writes ideas_<lang>.md in the project folder. No API key; a handful of light requests with a pause between them.
"""
import json
import os
import subprocess
import time
import urllib.parse
import urllib.request

SEEDS = {
    "hi": ["kya saanp", "kya sach mein saanp", "kya chhipkali", "kya ullu", "kya billi", "kya kutta", "kya sher",
           "kya machhar", "sabse zehrila", "sabse khatarnak janwar", "sabse bada janwar", "sher vs", "cobra vs",
           "kaun sa janwar", "janwar kaise", "kya hota hai agar saanp", "kya bandar"],
    "en": ["can a snake", "can animals", "do animals", "the only animal", "the only animals that", "which animal has",
           "why do cats", "why do dogs", "why do owls", "what happens if a", "deadliest animal", "strongest animal",
           "animal that can", "is it true that animals", "can an octopus", "can a shark"],
}
ANIMAL_WORDS = ("saanp", "saap", "sanp", "chipkali", "chhipkali", "ullu", "billi", "kutta", "sher", "machhar", "janwar",
                "jaanwar", "bandar", "cobra", "naag", "hathi", "cheeta", "bagh", "nevla", "mor", "kauwa", "gaay",
                "सांप", "छिपकली", "उल्लू", "जानवर", "शेर", "बिल्ली", "कुत्ता", "नाग", "जहरीला",
                "snake", "animal", "cat", "dog", "owl", "octopus", "shark", "whale", "orca", "lion", "tiger", "bird",
                "spider", "lizard", "bat", "crow", "elephant", "frog", "fish", "bear", "mamba", "croc", "alligator")


def _suggest(q, hl):
    url = ("https://suggestqueries.google.com/complete/search?client=firefox&ds=yt&hl=%s&q=%s"
           % (hl, urllib.parse.quote(q)))
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    try:
        return json.loads(urllib.request.urlopen(req, timeout=10).read().decode("utf-8", "ignore"))[1]
    except Exception:
        return []


def _covered(root):
    """Slugs of every topic the channel ever made (git history), to flag repeats."""
    try:
        out = subprocess.run(["git", "log", "--all", "--name-only", "--format="], cwd=root,
                             capture_output=True, text=True).stdout
    except Exception:
        return set()
    return {os.path.basename(p)[:-5].rsplit("_", 1)[0].split("_")[0] for p in out.split() if p.startswith("topics/")}


def run(arg, root):
    lang = arg if arg in SEEDS else ("hi" if any(w in arg for w in ("kya", "sabse", "kaun")) else "en")
    seeds = SEEDS[arg] if arg in SEEDS else [arg]
    covered = _covered(root)
    lines, seen = [f"# Search ideas ({lang}), {time.strftime('%Y-%m-%d')}", "",
                   "Real YouTube search suggestions. Start the title with these words. (done) = animal already covered.", ""], set()
    for q in seeds:
        sug = [s for s in _suggest(q, lang) if s.lower() not in seen and any(w in s.lower() for w in ANIMAL_WORDS)]
        seen.update(s.lower() for s in sug)
        if sug:
            lines.append(f"## {q}")
            lines += [f"- {s}" + ("  (done)" if any(c and c in s.lower() for c in covered) else "") for s in sug]
            lines.append("")
        time.sleep(0.5)
    path = os.path.join(root, f"ideas_{lang}.md")
    open(path, "w", encoding="utf-8").write("\n".join(lines))
    return path
