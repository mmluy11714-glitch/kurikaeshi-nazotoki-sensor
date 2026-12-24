# 場所ごとの背景（assets/art/<舞台>/sc_*.webp。元の絵）を、舞台と時間ごとに縦1列のシート（bgs.webp・bgs-night.webp など）へまとめる
# ゲームが読むのはシートだけ。公開先へ送るのもシートだけでよい（sc_*.webp は送らない）。並びは src/ui/scenes.js の SC の順なので、SC を変えたら必ず実行する
import re,os
from PIL import Image
s=open('src/ui/scenes.js',encoding='utf8').read(); tot=0
for st,v in re.findall(r"^  (\w+): '([^']*)'",s,re.M):
    G={}
    for x in v.split(): n,_,w=x.partition('@'); G.setdefault(w,[]).append(x)
    for w,L in G.items():
        c=Image.new('RGB',(800,480*len(L)))
        for k,x in enumerate(L):
            i=Image.open(f"assets/art/{st}/sc_{x.replace('@','-')}.webp").convert('RGB'); assert i.size==(800,480),(st,x,i.size); c.paste(i,(0,480*k))
        f=f"assets/art/{st}/bgs{'-'+w if w else ''}.webp"; c.save(f,quality=86,method=6); tot+=1; print(f[11:],len(L),os.path.getsize(f)//1024,end='KB  ')
print(tot,'枚')
