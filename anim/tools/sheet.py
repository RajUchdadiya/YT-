# contact sheet of long-video stills: python tools/sheet.py <slug> <out.png> <cols> name1 name2 ...
import sys,os
from PIL import Image,ImageDraw
d=os.path.join(os.path.dirname(__file__),'..','..','build',sys.argv[1]);n=sys.argv[4:];c=int(sys.argv[3]);W,H=480,270
o=Image.new('RGB',(c*(W+8),((len(n)+c-1)//c)*(H+8)),'#fff');q=ImageDraw.Draw(o)
for i,k in enumerate(n):
    x,y=(i%c)*(W+8),(i//c)*(H+8);p=os.path.join(d,k+'.png')
    if os.path.exists(p): o.paste(Image.open(p).convert('RGB').resize((W,H)),(x,y))
    q.text((x+5,y+4),k,fill='red')
o.save(os.path.join(d,sys.argv[2]))
