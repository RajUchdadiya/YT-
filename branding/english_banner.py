"""YouTube banner 2560x1440 for 'Unbelievably Wild' (English channel), matching logo B. Original art.

Usage: python english_banner.py <html_out_dir>   then screenshot banner.html with headless Edge at 2560x1440.
"""
import math
import random
import sys
from pathlib import Path

out = Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)
W, H = 2560, 1440  # safe area for all devices: x 507-2053, y 508-931
rng = random.Random(11)

FONT = "font-family=\"'Arial Black', 'Segoe UI Black', sans-serif\" font-weight=\"900\""
SEMI = "font-family=\"'Segoe UI', Arial, sans-serif\" font-weight=\"700\""

defs = """
<defs>
  <radialGradient id="sky" cx="50%" cy="62%" r="70%">
    <stop offset="0" stop-color="#1f6c76"/><stop offset="0.45" stop-color="#0d363f"/>
    <stop offset="1" stop-color="#04121a"/>
  </radialGradient>
  <radialGradient id="sun" cx="50%" cy="50%" r="50%">
    <stop offset="0" stop-color="#ffcf73" stop-opacity="0.55"/>
    <stop offset="0.4" stop-color="#f29a3a" stop-opacity="0.22"/>
    <stop offset="1" stop-color="#f29a3a" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="gold" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#fff1b8"/><stop offset="0.45" stop-color="#f6bf45"/>
    <stop offset="1" stop-color="#c27a17"/>
  </linearGradient>
  <linearGradient id="hill" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#06181d"/><stop offset="1" stop-color="#020a0d"/>
  </linearGradient>
  <radialGradient id="iris" cx="50%" cy="50%" r="55%">
    <stop offset="0" stop-color="#ffe27a"/><stop offset="0.55" stop-color="#f08a24"/>
    <stop offset="1" stop-color="#7a2e08"/>
  </radialGradient>
  <filter id="glow" x="-30%" y="-30%" width="160%" height="160%">
    <feGaussianBlur stdDeviation="12" result="b"/>
    <feColorMatrix in="b" type="matrix"
      values="0 0 0 0 1  0 0 0 0 0.78  0 0 0 0 0.3  0 0 0 0.7 0"/>
    <feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>
  <filter id="tealglow" x="-40%" y="-60%" width="180%" height="220%">
    <feGaussianBlur stdDeviation="20" result="b"/>
    <feColorMatrix in="b" type="matrix"
      values="0 0 0 0 0.2  0 0 0 0 0.9  0 0 0 0 0.85  0 0 0 0.85 0"/>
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
<g transform="translate({cx},{cy}) rotate({tilt})" filter="url(#tealglow)">
  <path d="M {-a} 0 Q 0 {-b * 2} {a} 0 Q 0 {b * 2} {-a} 0 Z" fill="url(#iris)" stroke="#0a1012" stroke-width="{w * 0.035:.1f}"/>
  <path d="M 0 {-b * 0.92} Q {w * 0.075} 0 0 {b * 0.92} Q {-w * 0.075} 0 0 {-b * 0.92} Z" fill="#070505"/>
  <circle cx="{-w * 0.11:.1f}" cy="{-h * 0.16:.1f}" r="{w * 0.04:.1f}" fill="#fff" opacity="0.9"/>
  <circle cx="{w * 0.1:.1f}" cy="{h * 0.17:.1f}" r="{w * 0.02:.1f}" fill="#fff" opacity="0.7"/>
</g>"""


def acacia(x, ground, h, s=1.0):
    top = ground - h
    tw = 14 * s
    trunk = (f'<path d="M {x - tw} {ground} Q {x - tw * 0.4} {top + h * 0.45} {x - 4 * s} {top + 30 * s} '
             f'L {x + 4 * s} {top + 30 * s} Q {x + tw * 0.5} {top + h * 0.45} {x + tw} {ground} Z"/>'
             f'<path d="M {x - 3 * s} {top + h * 0.45} Q {x - 60 * s} {top + 70 * s} {x - 110 * s} {top + 26 * s}" '
             f'stroke="#03100f" stroke-width="{9 * s}" fill="none"/>'
             f'<path d="M {x + 3 * s} {top + h * 0.5} Q {x + 70 * s} {top + 80 * s} {x + 120 * s} {top + 30 * s}" '
             f'stroke="#03100f" stroke-width="{9 * s}" fill="none"/>')
    canopy = "".join(
        f'<ellipse cx="{x + dx * s}" cy="{top + dy * s}" rx="{rx * s}" ry="{ry * s}"/>'
        for dx, dy, rx, ry in ((0, 18, 190, 30), (-110, 26, 95, 22), (115, 28, 100, 22), (-30, 2, 120, 24), (40, 6, 110, 22)))
    return f'<g fill="#03100f">{trunk}{canopy}</g>'


def giraffe(x, ground, s):
    p = [(0, 0), (6, -120), (-4, -120), (-10, 0), (-22, 0), (-18, -125), (-40, -150), (-60, -240),
         (-78, -330), (-100, -350), (-118, -345), (-112, -358), (-92, -372), (-76, -366), (-56, -340),
         (-30, -235), (-6, -170), (60, -160), (92, -150), (110, -120), (120, -60), (114, -60), (104, -110),
         (96, 0), (84, 0), (86, -110), (40, -112), (30, 0), (18, 0), (16, -112)]
    pts = " ".join(f"{x + px * s:.1f},{ground + py * s:.1f}" for px, py in p)
    return f'<polygon points="{pts}" fill="#03100f"/>'


def birds(n, x0, x1, y0, y1):
    g = []
    for _ in range(n):
        x, y = rng.uniform(x0, x1), rng.uniform(y0, y1)
        s = rng.uniform(9, 17)
        g.append(f'<path d="M {x - s} {y - s * 0.35} Q {x - s * 0.45} {y - s * 0.55} {x} {y} '
                 f'Q {x + s * 0.45} {y - s * 0.55} {x + s} {y - s * 0.35}" stroke="#03100f" '
                 f'stroke-width="3.2" fill="none" stroke-linecap="round"/>')
    return "".join(g)


dots = []
for _ in range(170):
    x, y = rng.uniform(0, W), rng.uniform(0, 1000)
    s, o = rng.uniform(1.5, 4.5), rng.uniform(0.2, 0.8)
    dots.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{s * 2.6:.1f}" fill="#ffd27a" opacity="{o * 0.15:.2f}"/>'
                f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{s:.1f}" fill="#ffe39a" opacity="{o:.2f}"/>')

hill_far = ("M 0 900 C 300 840 520 905 760 930 C 1100 965 1460 965 1800 930 "
            "C 2050 905 2250 845 2560 880 L 2560 1440 L 0 1440 Z")
hill_near = ("M 0 960 C 250 900 420 930 600 975 C 1000 1040 1560 1040 1960 975 "
             "C 2140 930 2320 900 2560 945 L 2560 1440 L 0 1440 Z")

scene = f"""
<rect width="{W}" height="{H}" fill="url(#sky)"/>
<ellipse cx="1280" cy="930" rx="1300" ry="560" fill="url(#sun)"/>
{''.join(dots)}
<path d="{hill_far}" fill="#08222a"/>
{acacia(210, 905, 250, 1.1)}{acacia(2330, 885, 270, 1.15)}
{giraffe(470, 945, 0.95)}
{acacia(2090, 925, 170, 0.75)}
<path d="{hill_near}" fill="url(#hill)"/>
{birds(5, 120, 480, 560, 700)}{birds(4, 2080, 2450, 560, 680)}
"""

cy = 720
text = f"""
{eye(700, cy - 10, 300)}
<text x="880" y="{cy - 40}" {FONT} font-size="80" textLength="600" lengthAdjust="spacingAndGlyphs"
  fill="#ffffff" filter="url(#shadow)">UNBELIEVABLY</text>
<text x="878" y="{cy + 170}" {FONT} font-size="220" textLength="604" lengthAdjust="spacingAndGlyphs"
  fill="url(#gold)" stroke="#3a1d05" stroke-width="5" filter="url(#glow)">WILD</text>
<rect x="1546" y="{cy - 150}" width="5" height="310" rx="2" fill="#f6bf45" opacity="0.8"/>
<text x="1600" y="{cy - 60}" {SEMI} font-size="50" textLength="410" lengthAdjust="spacingAndGlyphs"
  fill="#ffffff" filter="url(#shadow)">True animal stories</text>
<text x="1600" y="{cy + 5}" {SEMI} font-size="50" textLength="420" lengthAdjust="spacingAndGlyphs"
  fill="#ffffff" filter="url(#shadow)">that sound made up.</text>
<rect x="1600" y="{cy + 55}" width="420" height="72" rx="36" fill="url(#gold)" filter="url(#shadow)"/>
<text x="1810" y="{cy + 104}" text-anchor="middle" {FONT} font-size="30" textLength="320"
  lengthAdjust="spacingAndGlyphs" fill="#2a1505">NEW SHORTS DAILY</text>
"""

html = (f'<!DOCTYPE html><html><body style="margin:0;background:#04121a;overflow:hidden">'
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">'
        f'{defs}{scene}{text}</svg></body></html>')
(out / "banner.html").write_text(html, encoding="utf-8")
print("ok")
