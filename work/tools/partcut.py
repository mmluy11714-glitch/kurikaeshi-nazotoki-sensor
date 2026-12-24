# 部品の絵（4列×2行のシート）を切り出す：python tools/partcut.py シート　→ assets/art/puzzle/<名前>.webp。使う物だけ書き出す
import sys
from PIL import Image, ImageDraw, ImageFilter
import numpy as np
im=Image.open(sys.argv[1]).convert('RGB'); W,H=im.size; a=np.asarray(im).astype(int).min(2)<235
for i,n in enumerate(['cham','','hull','sail','hourglass','','','']):
    if not n: continue
    r,c=divmod(i,4); x0,x1,y0,y1=[round(v) for v in (W*c/4,W*(c+1)/4,H*r/2,H*(r+1)/2)]; ys,xs=np.where(a[y0:y1,x0:x1]); t=im.crop((x0+xs.min()-3,y0+ys.min()-3,x0+xs.max()+4,y0+ys.max()+4)); w,h=t.size
    p=Image.new('RGB',(w+2,h+2),'white'); p.paste(t,(1,1)); ImageDraw.floodfill(p,(0,0),(255,0,255),thresh=30)
    # 中に閉じこめられた白（柱のあいだ、足のあいだ）も抜く
    for y in range(2,h,5):
        for x in range(2,w,5):
            if min(p.getpixel((x,y)))>=252:
                q=p.copy(); ImageDraw.floodfill(q,(x,y),(255,0,255),thresh=14); k=(np.asarray(q)==[255,0,255]).all(2).sum()-(np.asarray(p)==[255,0,255]).all(2).sum()
                if k>w*h*.002: p=q
    m=(np.asarray(p)==[255,0,255]).all(2)[1:-1,1:-1]; al=Image.fromarray(np.where(m,0,255).astype('uint8')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.8)); t=t.convert('RGBA'); t.putalpha(al); k=min(1,240/max(w,h)); t=t.resize((round(w*k),round(h*k)),Image.LANCZOS); t.save(f'assets/art/puzzle/{n}.webp',quality=88,method=6); print(n,t.size)
# カメレオンは、色ちがいを横に5つ並べた1枚にする（無色・赤・黄・緑・青）
from PIL import ImageChops, ImageEnhance
c=Image.open('assets/art/puzzle/cham.webp').convert('RGBA'); al=c.getchannel('A'); g=ImageEnhance.Brightness(c.convert('L')).enhance(1.12); w,h=c.size; s=Image.new('RGBA',(w*5,h))
for i,k in enumerate([None,'#d8432f','#f0bf2c','#3f9c50','#3472c4']):
    t=c.convert('RGB') if k is None else ImageChops.multiply(Image.merge('RGB',[g]*3),Image.new('RGB',c.size,k)); t.putalpha(al); s.paste(t,(w*i,0))
s.save('assets/art/puzzle/cham.webp',quality=88,method=6); print('cham',s.size)
