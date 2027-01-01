"""Every wd(sc, 'word', n) in a long topic's scene code must exist in that scene's spoken line (otherwise the action lands on a guess).
   python anim/tools/wd_check.py topics/<slug>.json"""
import glob, json, os, re, sys
sys.stdout.reconfigure(encoding="utf-8")
T = json.load(open(sys.argv[1], encoding="utf-8"))
src = {}
for fn in glob.glob(os.path.join(os.path.dirname(__file__), "../src/long/*.tsx")):
    s = open(fn, encoding="utf-8").read()
    maps = dict(re.findall(r"\b([a-z]+_\d+_\d+)\s*:\s*([A-Z]\w*)", s))
    body = {m.group(1): m.group(2) for m in re.finditer(r"^const ([A-Z]\w*): V = (.*?)(?=^(?:export )?const |^// |\Z)", s, re.S | re.M)}
    src.update({k: (os.path.basename(fn), c, body.get(c, "")) for k, c in maps.items()})
bad = miss = 0
for sec in T["sections"]:
    for sc in sec["scenes"]:
        v = sc["visual"]
        if v not in src:
            print("NO ART", v); miss += 1; continue
        fn, c, b = src[v]
        words = sc["hi"].split()
        for w, n in re.findall(r"\bwd\(sc, '([^']+)'(?:, (\d+))?", b):
            k = sum(w in x for x in words)
            if k < int(n or 1):
                bad += 1; print(f"{v} {c}: '{w}' #{n or 1} found {k}x in: {sc['hi'][:90]}")
        la = sc.get("label_at", "")
        if la and not any(la[1:].split(":")[0].split("+")[0] in x for x in words):
            bad += 1; print(f"{v} label_at {la}")
print(f"{bad} missing words, {miss} scenes without art")
