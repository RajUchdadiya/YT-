"""
WildLife video pipeline (see CLAUDE.md for the full workflow).

  python wild.py fetch  topics/<slug>.json      # find + download visuals, write candidate sheet
  python wild.py render topics/<slug>.json      # voice + shots + captions -> output/<slug>/
  python wild.py all    topics/<slug>.json      # both
  python wild.py anim   topics/<slug>.json      # 2D animated Short (Remotion), Hindi voice + Hindi text
  python wild.py preview topics/<slug>.json     # same, quick low-res preview
  python wild.py long   topics/<slug>.json [--prep] [--frames 0-300] [--scale 0.5] [--sections N]
  python wild.py upload topics/<slug>.json      # (re)write output/<slug>/upload.md: titles, tags, location...
  options: --voice hi --text en   (default: Hindi voice + English subtitles, ONE video)
"""
import argparse, hashlib, json, os, sys, time
sys.stdout.reconfigure(encoding="utf-8")
from wildlib.config import ROOT, LANGS, load_env
from wildlib import media, voice, render, music as musicgen


def paths(topic):
    slug = topic["slug"]
    work = os.path.join(ROOT, "build", slug)
    out = os.path.join(ROOT, "output", slug)
    for p in (work, out, os.path.join(work, "media"), os.path.join(work, "shots")):
        os.makedirs(p, exist_ok=True)
    return work, out


def do_fetch(topic):
    work, _ = paths(topic)
    print("Fetching visuals...")
    cands = media.fetch_all(topic, os.path.join(work, "media"))
    sheet = media.candidate_sheet(cands, os.path.join(work, "candidates.png"))
    print(f"Candidate sheet: {sheet}")
    return cands


def allocate(topic, cands):
    """Give every shot a concrete media item; explicit 'pick' first, then unused candidates in order."""
    used = {q: set() for q in cands}
    scenes = topic["scenes"]
    for sc in scenes:
        for sh in sc["shots"]:
            if "pick" in sh:
                used[sh["q"]].add(sh["pick"])
    plan = []
    for si, sc in enumerate(scenes):
        row = []
        for k, sh in enumerate(sc["shots"]):
            items = cands.get(sh["q"]) or []
            if not items:
                raise SystemExit(f"No visuals for query '{sh['q']}' (scene {si + 1}). Change its search.")
            if "pick" in sh:
                idx = sh["pick"]
            else:
                free = [i for i in range(len(items)) if i not in used[sh["q"]]]
                idx = free[0] if free else (si + k) % len(items)
                used[sh["q"]].add(idx)
            row.append(dict(sh, item=items[idx], idx=idx))
        plan.append(row)
    return plan


def find_music(topic):
    mdir = os.path.join(ROOT, "music")
    if not os.path.isdir(mdir):
        return None
    files = sorted(f for f in os.listdir(mdir) if f.lower().endswith((".mp3", ".m4a", ".wav", ".ogg")))
    if topic.get("music"):
        return os.path.join(mdir, topic["music"]) if topic["music"] in files else None
    if not files:
        return None
    return os.path.join(mdir, files[int(hashlib.md5(topic["slug"].encode()).hexdigest(), 16) % len(files)])


def write_meta(topic, voice_lang, text_lang, plan, out, video):
    m = topic["meta"][text_lang]
    other = [l for l in topic["meta"] if l != text_lang]
    credits, seen = [], set()
    for row in plan:
        for sh in row:
            it = sh["item"]
            if it["page"] not in seen:
                seen.add(it["page"]); credits.append(f"- {it['credit']} — {it['page']}")
    txt = [f"# {m['title']}", "", f"Voice: {voice_lang}  |  Subtitles: {text_lang}", "", "## Title", m["title"],
           *[f"(alternative, {l}): {topic['meta'][l]['title']}" for l in other], "",
           "## Description", m["description"], "",
           *[topic["meta"][l]["description"] + "\n" for l in other],
           " ".join(dict.fromkeys(sum((topic["meta"][l].get("hashtags", []) for l in topic["meta"]), []))), "",
           "Credits:", *credits, "", "## Tags", ", ".join(topic.get("tags", [])),
           "", "## Fact sources (keep for your records)", *[f"- {s}" for s in topic.get("sources", [])], "",
           f"Video file: {video}"]
    p = os.path.join(out, "metadata.md")
    open(p, "w", encoding="utf-8").write("\n".join(txt) + "\n")
    return p


def do_render(topic, voice_lang="hi", text_lang="en"):
    """One video: voice in voice_lang, on-screen text + subtitles in text_lang."""
    work, out = paths(topic)
    cands = media.fetch_all(topic, os.path.join(work, "media"))
    plan = allocate(topic, cands)
    st = render.style_of(topic)
    print(f"Voice [{voice_lang}]...")
    wav, segs, total = voice.narrate(topic, voice_lang, work)
    print("Rendering shots...")
    shot_files = []
    for si, row in enumerate(plan):
        need = segs[si]["dur"] / len(row) + 0.1 + (st["xfade"] if st["transition"] else 0)
        files = [render.render_shot(sh["item"], need, sh.get("mode", "cover"), si * 10 + k,
                                    tuple(sh.get("focus", (0.5, 0.5))), sh.get("start", 0.0),
                                    os.path.join(work, "shots")) for k, sh in enumerate(row)]
        shot_files.append(files)
        print(f"  scene {si + 1}/{len(plan)}")
    shots = [(f, seg["dur"] / len(files), sh.get("tr"))
             for files, seg, row in zip(shot_files, segs, plan) for f, sh in zip(files, row)]
    music = None
    if st.get("music"):   # generated original score following the story's intensity curve
        pts = [(0.0, topic["scenes"][0].get("intensity", 0.3))]
        pts += [(sg["start"] + sg["dur"] / 2, sc.get("intensity", 0.4)) for sg, sc in zip(segs, topic["scenes"])]
        pts.append((total + 3, 0.2))
        music = musicgen.generate(total, pts, os.path.join(work, "music.wav"), mood=st["music"])
    else:
        music = find_music(topic)
    tag = f"{voice_lang}"
    render.ass(topic, voice_lang, segs, total, os.path.join(work, f"subs_{tag}.ass"), text_lang)
    video = os.path.join(out, f"{topic['slug']}.mp4")
    print(f"Assembling {total:.1f}s{' + music' if music else ''}...")
    render.assemble(work, tag, shots, wav, total, music, video, st)
    mids = [s["start"] + s["dur"] * 0.55 for s in segs]
    sheet = render.review_sheet(video, mids, os.path.join(work, "review.png"),
                                [f"{i + 1}: {t:.1f}s" for i, t in enumerate(mids)])
    meta = write_meta(topic, voice_lang, text_lang, plan, out, video)
    print(f"{video} ({total:.1f}s)\n  review: {sheet}\n  metadata: {meta}")


def low_cpu(fast):
    """Owner's order (2026-12-14): renders run in NORMAL mode by default, so the PC stays usable: about a quarter of
    the cores and below-normal priority (child processes such as Remotion, ffmpeg and whisper inherit it).
    --fast (only when the owner asks, for that one video) uses half the cores at normal priority."""
    os.environ["WILD_FAST"] = "1" if fast else ""
    if fast or os.name != "nt":
        return
    import ctypes
    ctypes.windll.kernel32.SetPriorityClass(ctypes.windll.kernel32.GetCurrentProcess(), 0x4000)  # BELOW_NORMAL


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("cmd", choices=["fetch", "render", "all", "anim", "preview", "long", "upload", "ideas", "check"])
    ap.add_argument("topic")
    ap.add_argument("--voice", default="hi", help="spoken language (default hi)")
    ap.add_argument("--text", default="en", help="subtitle/on-screen language (default en)")
    ap.add_argument("--prep", action="store_true", help="anim/long: voice + music + props only")
    ap.add_argument("--frames", help="long: render only these frames, e.g. 0-300")
    ap.add_argument("--scale", help="long: render scale, e.g. 0.5")
    ap.add_argument("--sections", help="long: only the first N sections")
    ap.add_argument("--fast", action="store_true", help="use more CPU for this one run (only when the owner asks)")
    a = ap.parse_args()
    low_cpu(a.fast)
    load_env()
    if a.cmd == "ideas":                     # real YouTube search demand: wild.py ideas hi | en | "kya ullu"
        from wildlib import ideas
        print(ideas.run(a.topic, os.path.dirname(os.path.abspath(__file__))))
        return
    from wildlib import voice
    topic = voice.prepare(json.load(open(a.topic, encoding="utf-8")))
    t0 = time.time()
    if a.cmd == "check":                     # script check before any voice request
        from wildlib import check
        print("\n".join(check.script(topic)) or "script OK")
        return
    if a.cmd == "upload":
        from wildlib import upload
        out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "output", topic["slug"])
        os.makedirs(out, exist_ok=True)
        print(upload.write(topic, out))
    if a.cmd == "long":                      # long 16:9 cartoon video (see wildlib/long.py)
        from wildlib import long
        long.do_long(topic, prep=a.prep, frames=a.frames, scale=a.scale, sections=a.sections)
    if a.cmd in ("anim", "preview"):
        from wildlib import anim
        anim.do_anim(topic, preview=a.cmd == "preview", prep=a.prep)
    if a.cmd in ("fetch", "all"):
        do_fetch(topic)
    if a.cmd in ("render", "all"):
        do_render(topic, a.voice, a.text)
    print(f"Done in {time.time() - t0:.0f}s")


if __name__ == "__main__":
    main()
