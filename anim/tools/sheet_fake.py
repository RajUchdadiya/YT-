# contact sheet of stills_fake.cjs output (suffix a, b): python tools/sheet_fake.py <slug> <out.png> visual visual ...   2 scenes x 2 moments per row
import sys, os
from PIL import Image, ImageDraw
d = os.path.join(os.path.dirname(__file__), '..', '..', 'build', sys.argv[1]); W, H = 480, 270; L = sys.argv[3:]
o = Image.new('RGB', (4 * (W + 4), ((len(L) + 1) // 2) * (H + 6)), '#fff'); q = ImageDraw.Draw(o)
for i, v in enumerate(L):
    for k, c in enumerate('ab'):
        p = os.path.join(d, f'{v}{c}.png'); x = ((i % 2) * 2 + k) * (W + 4); y = (i // 2) * (H + 6)
        if os.path.exists(p): o.paste(Image.open(p).convert('RGB').resize((W, H)), (x, y))
        q.text((x + 4, y + 3), v + c, fill='red')
o.save(os.path.join(d, sys.argv[2]))
