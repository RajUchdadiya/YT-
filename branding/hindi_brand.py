"""Hindi channel 'जानवर के राज़': logo (800x800) and banner (2560x1440) as HTML/SVG. Original art."""
import math
import random
import sys
from pathlib import Path

out = Path(sys.argv[1])
rng = random.Random(21)

HEAD = ('<!DOCTYPE html><html><head><meta charset="utf-8">'
        '<link href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@800&family=Mukta:wght@700;800&display=block" rel="stylesheet">'
        '</head><body style="margin:0;background:#160505;overflow:hidden">')
TITLE = "font-family=\"'Baloo 2', 'Nirmala UI', sans-serif\" font-weight=\"800\""
BODY = "font-family=\"'Mukta', 'Nirmala UI', sans-serif\" font-weight=\"800\""

DEFS = """
<defs>
  <radialGradient id="bg" cx="50%" cy="40%" r="65%">
    <stop offset="0" stop-color="#8a3320"/><stop offset="0.5" stop-color="#4a1410"/>
    <stop offset="1" stop-color="#170505"/>
  </radialGradient>
  <radialGradient id="sky" cx="50%" cy="64%" r="70%">
    <stop offset="0" stop-color="#9a3d22"/><stop offset="0.45" stop-color="#4c1511"/>
    <stop offset="1" stop-color="#140404"/>
  </radialGradient>
  <radialGradient id="sun" cx="50%" cy="50%" r="50%">
    <stop offset="0" stop-color="#ffcf73" stop-opacity="0.6"/>
    <stop offset="0.4" stop-color="#f28a2a" stop-opacity="0.25"/>
    <stop offset="1" stop-color="#f28a2a" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="gold" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#fff1b8"/><stop offset="0.45" stop-color="#f6bf45"/>
    <stop offset="1" stop-color="#c27a17"/>
  </linearGradient>
  <linearGradient id="goldH" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#ffe9a0"/><stop offset="0.5" stop-color="#e9a93a"/>
    <stop offset="1" stop-color="#ffd877"/>
  </linearGradient>
  <radialGradient id="iris" cx="50%" cy="50%" r="55%">
    <stop offset="0" stop-color="#ffe27a"/><stop offset="0.55" stop-color="#f08a24"/>
    <stop offset="1" stop-color="#7a2e08"/>
  </radialGradient>
  <radialGradient id="hole" cx="50%" cy="35%" r="70%">
    <stop offset="0" stop-color="#2a8f8a"/><stop offset="1" stop-color="#062a2c"/>
  </radialGradient>
  <filter id="glow" x="-30%" y="-30%" width="160%" height="160%">
    <feGaussianBlur stdDeviation="10" result="b"/>
    <feColorMatrix in="b" type="matrix"
      values="0 0 0 0 1  0 0 0 0 0.75  0 0 0 0 0.3  0 0 0 0.75 0"/>
    <feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>
  <filter id="shadow" x="-10%" y="-30%" width="120%" height="160%">
    <feDropShadow dx="0" dy="6" stdDeviation="7" flood-color="#000" flood-opacity="0.6"/>
  </filter>
</defs>"""


def eye(cx, cy, w, tilt=-6):
    h = w * 0.5
    a, b = w / 2, h / 2
    return f"""
<g transform="translate({cx},{cy}) rotate({tilt})">
  <path d="M {-a} 0 Q 0 {-b * 2} {a} 0 Q 0 {b * 2} {-a} 0 Z" fill="url(#iris)" stroke="#0a1012" stroke-width="{w * 0.04:.1f}"/>
  <path d="M 0 {-b * 0.92} Q {w * 0.075} 0 0 {b * 0.92} Q {-w * 0.075} 0 0 {-b * 0.92} Z" fill="#070505"/>
  <circle cx="{-w * 0.11:.1f}" cy="{-h * 0.16:.1f}" r="{w * 0.045:.1f}" fill="#fff" opacity="0.9"/>
  <circle cx="{w * 0.1:.1f}" cy="{h * 0.17:.1f}" r="{w * 0.022:.1f}" fill="#fff" opacity="0.7"/>
</g>"""


def keyhole(cx, cy, s):
    """Gold keyhole with a teal glowing inside and a wild eye peeking through. (cx,cy) = round part centre."""
    outer = "M -46 60 A 92 92 0 1 1 46 60 L 86 210 Q 88 222 76 222 L -76 222 Q -88 222 -86 210 Z"
    inner = "M -33 58 A 72 72 0 1 1 33 58 L 66 196 Q 67 204 59 204 L -59 204 Q -67 204 -66 196 Z"
    return (f'<g transform="translate({cx},{cy}) scale({s}) translate(0,-0)">'
            f'<path d="{outer}" fill="url(#gold)" stroke="#3a1d05" stroke-width="4" filter="url(#glow)"/>'
            f'<path d="{inner}" fill="url(#hole)"/>'
            f'{eye(0, 0, 118, 0)}</g>')


def dots(n, w, h, cx=None, cy=None, rmax=None):
    g = []
    for _ in range(n):
        while True:
            x, y = rng.uniform(0, w), rng.uniform(0, h)
            if rmax is None or math.hypot(x - cx, y - cy) < rmax:
                break
        s, o = rng.uniform(1.5, 4.3), rng.uniform(0.2, 0.8)
        g.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{s * 2.6:.1f}" fill="#ffd27a" opacity="{o * 0.15:.2f}"/>'
                 f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{s:.1f}" fill="#ffe39a" opacity="{o:.2f}"/>')
    return "".join(g)


# ---------------- logo ----------------
logo = f"""
<rect width="800" height="800" fill="#170505"/>
<circle cx="400" cy="400" r="400" fill="url(#bg)"/>
{dots(46, 800, 800, 400, 400, 365)}
<circle cx="400" cy="400" r="378" fill="none" stroke="url(#goldH)" stroke-width="10"/>
{keyhole(400, 185, 0.78)}
<text x="400" y="487" text-anchor="middle" {TITLE} font-size="112" fill="#ffffff"
  filter="url(#shadow)">जानवर के</text>
<text x="400" y="668" text-anchor="middle" {TITLE} font-size="196" fill="url(#gold)"
  stroke="#3a1d05" stroke-width="9" paint-order="stroke" stroke-linejoin="round" filter="url(#glow)">राज़</text>
"""

# ---------------- banner ----------------
W, H = 2560, 1440


def acacia(x, ground, h, s=1.0, c="#120303"):
    top = ground - h
    tw = 14 * s
    trunk = (f'<path d="M {x - tw} {ground} Q {x - tw * 0.4} {top + h * 0.45} {x - 4 * s} {top + 30 * s} '
             f'L {x + 4 * s} {top + 30 * s} Q {x + tw * 0.5} {top + h * 0.45} {x + tw} {ground} Z"/>'
             f'<path d="M {x - 3 * s} {top + h * 0.45} Q {x - 60 * s} {top + 70 * s} {x - 110 * s} {top + 26 * s}" '
             f'stroke="{c}" stroke-width="{9 * s}" fill="none"/>'
             f'<path d="M {x + 3 * s} {top + h * 0.5} Q {x + 70 * s} {top + 80 * s} {x + 120 * s} {top + 30 * s}" '
             f'stroke="{c}" stroke-width="{9 * s}" fill="none"/>')
    canopy = "".join(
        f'<ellipse cx="{x + dx * s}" cy="{top + dy * s}" rx="{rx * s}" ry="{ry * s}"/>'
        for dx, dy, rx, ry in ((0, 18, 190, 30), (-110, 26, 95, 22), (115, 28, 100, 22), (-30, 2, 120, 24), (40, 6, 110, 22)))
    return f'<g fill="{c}">{trunk}{canopy}</g>'


def elephant(x, ground, s, c="#120303"):
    """Simple elephant silhouette facing right."""
    body = (f'<g transform="translate({x},{ground}) scale({s})" fill="{c}">'
            '<path d="M -150 0 L -150 -70 Q -170 -150 -110 -185 Q -40 -215 40 -195 Q 95 -185 110 -150 '
            'Q 150 -175 175 -140 Q 195 -110 185 -60 Q 180 -20 200 10 Q 205 22 192 20 Q 165 15 160 -40 '
            'Q 150 -85 135 -95 L 120 -70 L 120 0 L 88 0 L 85 -60 L 20 -60 L 15 0 L -18 0 L -22 -60 '
            'L -95 -62 L -100 0 L -128 0 L -126 -55 Z"/>'
            '<path d="M 95 -165 Q 60 -150 70 -95 Q 100 -85 125 -110 Z" fill="#2a0806"/>'
            '<path d="M -150 -90 Q -172 -70 -165 -30" stroke="' + c + '" stroke-width="6" fill="none"/>'
            '</g>')
    return body


def birds(n, x0, x1, y0, y1, c="#120303"):
    g = []
    for _ in range(n):
        x, y = rng.uniform(x0, x1), rng.uniform(y0, y1)
        s = rng.uniform(9, 17)
        g.append(f'<path d="M {x - s} {y - s * 0.35} Q {x - s * 0.45} {y - s * 0.55} {x} {y} '
                 f'Q {x + s * 0.45} {y - s * 0.55} {x + s} {y - s * 0.35}" stroke="{c}" '
                 f'stroke-width="3.2" fill="none" stroke-linecap="round"/>')
    return "".join(g)


hill_far = ("M 0 890 C 300 850 520 905 760 930 C 1100 965 1460 965 1800 930 "
            "C 2050 905 2250 840 2560 870 L 2560 1440 L 0 1440 Z")
hill_near = ("M 0 955 C 250 905 420 930 600 975 C 1000 1040 1560 1040 1960 975 "
             "C 2140 930 2320 905 2560 940 L 2560 1440 L 0 1440 Z")
cy = 720
banner = f"""
<rect width="{W}" height="{H}" fill="url(#sky)"/>
<ellipse cx="1280" cy="930" rx="1300" ry="560" fill="url(#sun)"/>
{dots(170, W, 1000)}
<path d="{hill_far}" fill="#2a0a08"/>
{acacia(2330, 880, 270, 1.15)}{acacia(2080, 918, 170, 0.75)}
{acacia(230, 900, 240, 1.05)}
{elephant(420, 950, 0.95)}
<path d="{hill_near}" fill="#100303"/>
{birds(5, 120, 480, 560, 690)}{birds(4, 2080, 2450, 560, 680)}

{keyhole(650, 668, 0.95)}
<text x="1120" y="690" text-anchor="middle" {TITLE} font-size="118" fill="#ffffff"
  filter="url(#shadow)">जानवर के</text>
<text x="1120" y="858" text-anchor="middle" {TITLE} font-size="200" fill="url(#gold)"
  stroke="#3a1d05" stroke-width="10" paint-order="stroke" stroke-linejoin="round" filter="url(#glow)">राज़</text>
<rect x="1480" y="{cy - 150}" width="5" height="310" rx="2" fill="#f6bf45" opacity="0.8"/>
<text x="1525" y="{cy - 62}" {BODY} font-size="46" fill="#ffffff" filter="url(#shadow)">जानवरों की सच्ची कहानियाँ</text>
<text x="1525" y="{cy + 4}" {BODY} font-size="46" fill="#ffffff" filter="url(#shadow)">जिन पर यक़ीन नहीं होगा!</text>
<rect x="1525" y="{cy + 45}" width="400" height="76" rx="38" fill="url(#gold)" filter="url(#shadow)"/>
<text x="1725" y="{cy + 96}" text-anchor="middle" {BODY} font-size="38" fill="#2a1505">रोज़ नए Shorts</text>
"""

for name, body, w, h in (("logo_hi", logo, 800, 800), ("banner_hi", banner, W, H)):
    html = (f'{HEAD}<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">'
            f'{DEFS}{body}</svg></body></html>')
    (out / f"{name}.html").write_text(html, encoding="utf-8")
print("ok")
