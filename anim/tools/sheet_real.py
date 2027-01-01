# sheets of stills_real.cjs output: python tools/sheet_real.py <slug> <i,j,k scene numbers> <out.png>   (rows of 2 scenes x 3 moments)
import sys,os
from PIL import Image,ImageDraw
import json
d=os.path.join(os.path.dirname(__file__),'..','..','build',sys.argv[1]);W,H=320,180
v=[s['visual'] for s in json.load(open(os.path.join(d,'props.json'),encoding='utf-8'))['scenes']]
L=[int(x) for x in sys.argv[2].split(',')];o=Image.new('RGB',(6*(W+4)+8,((len(L)+1)//2)*(H+6)),'#fff');q=ImageDraw.Draw(o)
for i,s in enumerate(L):
    for k in range(3):
        p=os.path.join(d,f'r{k}_{s:02d}.png');x=(i%2)*(3*(W+4)+8)+k*(W+4);y=(i//2)*(H+6)
        if os.path.exists(p): o.paste(Image.open(p).convert('RGB').resize((W,H)),(x,y))
        q.text((x+4,y+3),f'{v[s]}' if k==0 else str(k),fill='red')
o.save(os.path.join(d,sys.argv[3]))
