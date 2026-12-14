"""Find and download visuals per query: Pexels/Pixabay video (free API keys), Wikimedia Commons video + photos (no key).
Only free-licence sources; broadcaster/TV material is filtered out (Content ID risk)."""
import hashlib, json, os, re, subprocess, urllib.parse, urllib.request
from PIL import Image, ImageDraw, ImageFont, ImageOps
from .config import UA, FFMPEG

BAD = re.compile(r"drawing|illustrat|\bmap\b|stamp|skull|skelet|diagram|logo|museum|specimen|preserved|"
                 r"\bbook\b|plate|chart|coat of arms|wound|dead|killed|carcass|taxiderm|x-ray", re.I)
# Copyright safety: skip anything tied to broadcasters / TV / film archives — those are the clips
# most likely to be registered in YouTube Content ID even when re-uploaded under a free licence.
RISKY = re.compile(r"bbc|national ?geographic|natgeo|discovery|netflix|animal planet|disney|pbs|\bcnn\b|reuters|"
                   r"\bap\b|getty|shutterstock|polygoon|newsreel|journaal|trailer|documentary|\btv\b|broadcast|"
                   r"youtube|tiktok|instagram|beeld en geluid", re.I)

CACHE_V = 2  # bump when sources/filters change


def _get(url, headers=None):
    req = urllib.request.Request(url, headers={"User-Agent": UA, **(headers or {})})
    with urllib.request.urlopen(req, timeout=90) as r:
        return r.read()


def _download(url, path):
    """Polite download with retry/back-off (Wikimedia rate-limits fast clients)."""
    import time, urllib.error
    for attempt in range(6):
        try:
            data = _get(url)
            open(path, "wb").write(data)
            if "wikimedia.org" in url:
                time.sleep(1.5)
            return True
        except urllib.error.HTTPError as e:
            if e.code != 429 or attempt == 5:
                raise
            time.sleep(5 * (attempt + 1))
    return False


def _must_ok(text, must):
    t = text.lower().replace("-", " ").replace("_", " ")
    return not must or any(m.lower() in t for m in must)


def pexels(search, must, n):
    key = os.environ.get("PEXELS_API_KEY")
    if not key:
        return []
    q = urllib.parse.urlencode(dict(query=search, per_page=40))
    d = json.loads(_get(f"https://api.pexels.com/videos/search?{q}", {"Authorization": key}))
    out = []
    for v in d.get("videos", []):
        if v.get("duration", 0) < 4 or not _must_ok(v["url"], must):
            continue
        files = [f for f in v["video_files"] if f.get("file_type") == "video/mp4" and f.get("height")]
        good = sorted([f for f in files if min(f["width"], f["height"]) >= 1080], key=lambda f: f["width"] * f["height"])
        f = good[0] if good else (max(files, key=lambda f: f["height"]) if files else None)
        if not f:
            continue
        out.append(dict(kind="video", src="pexels", url=f["link"], page=v["url"],
                        title=v["url"].rstrip("/").split("/")[-1], credit=f"Video by {v['user']['name']} on Pexels",
                        license="Pexels License"))
        if len(out) >= n:
            break
    return out


# Owner's order (2026-12-11): never use a picture or clip that needs a credit line (CC BY, CC BY-SA, ...).
# Commons: CC0 / public domain only. Pixabay and Pexels licences need no credit.
NO_CREDIT = re.compile(r"^(CC0|Public domain|PD\b|PDM)", re.I)


def pixabay(search, must, n):
    key = os.environ.get("PIXABAY_API_KEY")
    if not key:
        return []
    q = urllib.parse.urlencode(dict(key=key, q=search, per_page=50, safesearch="true"))
    d = json.loads(_get(f"https://pixabay.com/api/videos/?{q}"))
    out = []
    for h in d.get("hits", []):
        if h.get("duration", 0) < 4 or not _must_ok(h.get("tags", "") + " " + h.get("pageURL", ""), must):
            continue
        v = h["videos"].get("large") or h["videos"].get("medium")
        if not v or not v.get("url"):
            v = h["videos"]["medium"]
        out.append(dict(kind="video", src="pixabay", url=v["url"], page=h["pageURL"], title=h.get("tags", ""),
                        credit=f"Video by {h.get('user', 'unknown')} on Pixabay", license="Pixabay Content License"))
        if len(out) >= n:
            break
    return out


def commons(search, must, n):
    params = dict(action="query", generator="search", gsrsearch=f"filetype:bitmap {search}", gsrnamespace=6,
                  gsrlimit=50, prop="imageinfo", iiprop="url|size|mime|extmetadata", format="json")
    d = json.loads(_get("https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(params)))
    pages = sorted(d.get("query", {}).get("pages", {}).values(), key=lambda p: p.get("index", 0))
    out = []
    for p in pages:
        ii, title = p["imageinfo"][0], p["title"]
        if ii.get("mime") != "image/jpeg" or min(ii["width"], ii["height"]) < 1000:
            continue
        if BAD.search(title) or not _must_ok(title, must):
            continue
        meta = ii.get("extmetadata", {})
        if RISKY.search(f"{title} {meta.get('Artist', {}).get('value', '')} {meta.get('Credit', {}).get('value', '')}"):
            continue
        lic = meta.get("LicenseShortName", {}).get("value", "")
        if not NO_CREDIT.search(lic):  # owner 2026-12-11: only licences that need no credit (CC0 / public domain)
            continue
        artist = re.sub(r"<[^>]+>", "", meta.get("Artist", {}).get("value", "unknown")).strip()
        # Wikimedia only serves standard thumbnail sizes quickly (1920/3840 px); originals get rate-limited.
        url = ii["url"].split("?", 1)[0]
        tw = 3840 if ii["width"] > 3840 else 1920 if ii["width"] > 1920 else None
        if tw:
            base, name = url.rsplit("/", 1)
            url = base.replace("/commons/", "/commons/thumb/", 1) + f"/{name}/{tw}px-{name}"
        out.append(dict(kind="image", src="commons", url=url, page=ii["descriptionurl"],
                        title=title[5:], credit=f"\"{title[5:]}\" by {artist}, {lic}, via Wikimedia Commons",
                        license=lic))
        if len(out) >= n:
            break
    return out


def commons_video(search, must, n):
    """Free-licensed video clips from Wikimedia Commons (CC0 / public domain / CC BY / CC BY-SA)."""
    params = dict(action="query", generator="search", gsrsearch=f"filetype:video {search}", gsrnamespace=6,
                  gsrlimit=50, prop="videoinfo", viprop="url|size|mime|extmetadata|derivatives", format="json")
    d = json.loads(_get("https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(params)))
    pages = sorted(d.get("query", {}).get("pages", {}).values(), key=lambda p: p.get("index", 0))
    out = []
    for p in pages:
        v, title = p["videoinfo"][0], p["title"]
        meta = v.get("extmetadata", {})
        lic = meta.get("LicenseShortName", {}).get("value", "")
        artist = re.sub(r"<[^>]+>", "", meta.get("Artist", {}).get("value", "unknown")).strip()
        desc = re.sub(r"<[^>]+>", "", meta.get("ImageDescription", {}).get("value", ""))
        if float(v.get("duration") or 0) < 4 or BAD.search(title) or not _must_ok(title, must):
            continue
        if RISKY.search(f"{title} {artist} {desc} {meta.get('Credit', {}).get('value', '')}"):
            continue
        if not NO_CREDIT.search(lic):  # owner 2026-12-11: only licences that need no credit (CC0 / public domain)
            continue
        ders = [x for x in v.get("derivatives", []) if x.get("type", "").startswith("video/webm") and x.get("height")]
        ders = [x for x in ders if 720 <= x["height"] <= 1080]
        if not ders:
            continue
        best = max(ders, key=lambda x: x["height"])
        out.append(dict(kind="video", src="commons", url=best["src"], page=v["descriptionurl"], title=title[5:],
                        credit=f"\"{title[5:]}\" by {artist}, {lic}, via Wikimedia Commons", license=lic,
                        ext=".webm"))
        if len(out) >= n:
            break
    return out


def fetch_query(name, spec, mdir, n=10):
    """Search all sources for one query, download, cache manifest. Returns candidate list."""
    man = os.path.join(mdir, f"{name}.json")
    if os.path.exists(man):
        cached = json.load(open(man, encoding="utf-8"))
        if cached.get("spec") == spec and cached.get("v") == CACHE_V:
            return cached["items"]
    must = spec.get("must", [])
    items = []
    for fn in (pexels, pixabay, commons_video, commons):
        if spec.get("only") and fn.__name__ not in spec["only"]:
            continue
        try:
            q = spec.get(f"{fn.__name__}_search") or (spec.get("commons_search") if fn is commons_video else None) or spec["search"]
            items += fn(q, must, spec.get("vn", 6) if fn is commons_video else spec.get("n", n))
        except Exception as e:
            print(f"  ! {fn.__name__} failed for '{spec['search']}': {e}")
    for i, it in enumerate(items):
        ext = it.get("ext") or (".mp4" if it["kind"] == "video" else ".jpg")
        # file named by URL hash, so cached downloads can never be mixed up when the candidate list changes
        it["path"] = os.path.join(mdir, f"{name}_{hashlib.md5(it['url'].encode()).hexdigest()[:10]}{ext}")
        if not os.path.exists(it["path"]):
            try:
                _download(it["url"], it["path"])
            except Exception as e:
                print(f"  ! download failed {it['url']}: {e}")
                it["path"] = None
    items = [it for it in items if it["path"]]
    json.dump(dict(spec=spec, v=CACHE_V, items=items), open(man, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    print(f"  {name}: {len(items)} candidates "
          f"({sum(i['kind'] == 'video' for i in items)} video, {sum(i['kind'] == 'image' for i in items)} photo)")
    return items


def fetch_all(topic, mdir):
    os.makedirs(mdir, exist_ok=True)
    return {name: fetch_query(name, spec, mdir) for name, spec in topic["queries"].items()}


def thumb(item, size=(240, 300)):
    if item["kind"] == "video":
        raw = subprocess.run([FFMPEG, "-v", "error", "-ss", "1", "-i", item["path"], "-frames:v", "1",
                              "-f", "image2pipe", "-vcodec", "png", "-"], capture_output=True).stdout
        import io
        im = Image.open(io.BytesIO(raw))
    else:
        im = Image.open(item["path"])
    return ImageOps.fit(ImageOps.exif_transpose(im).convert("RGB"), size)


def candidate_sheet(cands, out):
    """Numbered grid of every candidate per query, for choosing 'pick' indices."""
    f = ImageFont.truetype(r"C:\Windows\Fonts\arialbd.ttf", 22)
    rows = [(q, it, i) for q, items in cands.items() for i, it in enumerate(items)]
    cols, tw, th = 6, 240, 300
    sheet = Image.new("RGB", (cols * tw, ((len(rows) + cols - 1) // cols) * (th + 30)), (20, 20, 20))
    d = ImageDraw.Draw(sheet)
    for k, (q, it, i) in enumerate(rows):
        x, y = (k % cols) * tw, (k // cols) * (th + 30)
        try:
            sheet.paste(thumb(it, (tw - 6, th)), (x + 3, y))
        except Exception:
            pass
        d.text((x + 6, y + th + 2), f"{q}[{i}] {'VID' if it['kind'] == 'video' else 'img'}", font=f, fill=(255, 220, 0))
    sheet.save(out)
    return out
