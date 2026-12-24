# 小物シートを切り分け、ej.webp の後ろに足す。引数：元のej.webp 出力.webp 今の個数 シート…（6列×4行）
import sys
from PIL import Image, ImageDraw, ImageFilter, ImageChops
import numpy as np
src,out,n=sys.argv[1],sys.argv[2],int(sys.argv[3]); sheets=sys.argv[4:]
C=96; COLS=12; items=[]
def cut(im):
    im=im.convert('RGB'); W,H=im.size; a=np.asarray(im).astype(int); ink=(a.min(2)<232)
    res=[]
    for r in range(4):
        for c in range(6):
            x0,x1,y0,y1=[int(v) for v in (W*c/6,W*(c+1)/6,H*r/4,H*(r+1)/4)]
            sub=ink[y0:y1,x0:x1]; ys,xs=np.where(sub)
            bx=(x0+xs.min()-4,y0+ys.min()-4,x0+xs.max()+5,y0+ys.max()+5)
            edge=sub[0].any() or sub[-1].any() or sub[:,0].any() or sub[:,-1].any()
            t=im.crop(bx); w,h=t.size; k=88/max(w,h)
            # 外側の白だけを透明にする（中の白は残す）
            f=t.copy(); p=Image.new('RGB',(w+2,h+2),'white'); p.paste(f,(1,1)); ImageDraw.floodfill(p,(0,0),(255,0,255),thresh=36)
            m=(np.asarray(p)==[255,0,255]).all(2)[1:-1,1:-1]
            al=Image.fromarray(np.where(m,0,255).astype('uint8')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.8))
            t=t.convert('RGBA'); t.putalpha(al); t=t.resize((max(1,round(w*k)),max(1,round(h*k))),Image.LANCZOS)
            q=Image.new('RGBA',(C,C)); q.paste(t,((C-t.width)//2,(C-t.height)//2)); res.append(q); print(r+1,c+1,(w,h),'はみ出し' if edge else '')
    return res
for s in sheets: items+=cut(Image.open(s))
# 時計12個（1時〜12時）
import math
big=Image.open(sheets[1]).convert('RGB'); W,H=big.size; cell=big.crop((round(W*4/6),round(H*3/4),round(W*5/6),H)); a=np.asarray(cell).astype(int).min(2)<232; ys,xs=np.where(a); bx=(xs.min(),ys.min(),xs.max()+1,ys.max()+1); face=cell.crop(bx).resize((352,352),Image.LANCZOS)
for hh in range(1,13):
    S=4*C; q=Image.new('RGBA',(S,S)); q.paste(face,(16,16)); m=Image.new('L',(S,S),0); ImageDraw.Draw(m).ellipse((18,18,S-19,S-19),fill=255); q.putalpha(m); d=ImageDraw.Draw(q)
    for ang,ln,wd in ((0,104,15),(hh*30,68,23)):
        t=math.radians(ang); e=(S/2+ln*math.sin(t),S/2-ln*math.cos(t)); d.line([(S/2,S/2),e],fill='#3b2a1e',width=wd); d.ellipse((e[0]-wd/2,e[1]-wd/2,e[0]+wd/2,e[1]+wd/2),fill='#3b2a1e')
    d.ellipse((S/2-15,S/2-15,S/2+15,S/2+15),fill='#3b2a1e'); items.append(q.resize((C,C),Image.LANCZOS))
items[46]=items[-3]  # 🕰（針の無い時計）は、10時の時計にする
old=Image.open(src).convert('RGBA'); tot=n+len(items); rows=-(-tot//COLS); new=Image.new('RGBA',(COLS*C,rows*C)); new.paste(old,(0,0))
for i,q in enumerate(items): j=n+i; new.paste(Image.new('RGBA',(C,C)),((j%COLS)*C,(j//COLS)*C)); new.paste(q,((j%COLS)*C,(j//COLS)*C))
new.save(out,quality=88,method=6); print(old.size,'→',new.size,tot)
