# 人物の頭の位置を測り、src/ui/heads.js に書き出す（話しかけの吹き出しを、人ごとに頭のすぐそばへ置くため）。人物の絵を足した・替えたときに実行する
import glob,os,json
import numpy as np
from PIL import Image
def head(a):
    H,W=a.shape; m=a>90; rows=m.sum(1); ys=np.where(rows>=max(3,W*.05))[0]
    if not len(ys): return None
    # 吹き出しのしっぽは左下へ曲がっているので、頭の真上ではなく、頭の右肩（中心と右端のあいだ）へ、しっぽの先が届くように置く
    y0,y1=int(ys[0]),int(ys[-1]); fh=y1-y0; b=m[y0:y0+max(4,int(fh*.16))]; cx=float(np.where(b)[1].mean()); hw=max(W*.05,float((b.sum(1)).max())/2)
    x=min(W-1,int(cx+hw*.45)); col=np.where(m[:,max(0,x-2):x+3].any(1))[0]; col=col[col>=y0]; y=int(col[0]) if len(col) else y0
    return [round(min(y,y0+fh*.09)/H,3),round(x/W,3)]
def foot(a):
    # 足の下の余白（この分だけ下げて、床に足を着ける）
    y=np.where((a>110).sum(1)>=max(3,a.shape[1]*.015))[0]; return round(1-(int(y[-1])+1)/a.shape[0],3)
# 手に持った物が頭より高い・頭と並ぶ人は、自動では物の方へずれるので、手で決める（[高さ, 左右]）
FIX={'cafe/8':[.04,.51],'mansion/0':[.13,.36],'park/4':[.05,.47],'library/6':[.08,.53],'park/7':[.06,.45],'space/dome':[.04,.32]}
S={};P={}
for f in sorted(glob.glob('assets/art/*/npcs.webp')):
    a=np.asarray(Image.open(f).convert('RGBA'))[:,:,3]; w=a.shape[1]//10; S[os.path.basename(os.path.dirname(f))]=[head(a[:,i*w:(i+1)*w])+[foot(a[:,i*w:(i+1)*w])] for i in range(10)]
for f in sorted(glob.glob('assets/art/*/npc_*.png')):
    a=np.asarray(Image.open(f).convert('RGBA'))[:,:,3]; h=head(a); P[os.path.basename(os.path.dirname(f))+'/'+os.path.basename(f)[4:-4]]=h+[foot(a),round(a.shape[1]/a.shape[0],3)]
for k,v in FIX.items():
    d,i=k.split('/')
    if i.isdigit(): S[d][int(i)][:2]=v
    else: P[k][:2]=v
j=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
open('src/ui/heads.js','w',encoding='utf8',newline='\n').write('// 自動で作る表（tools/heads.py）。人物の絵の、吹き出しを付ける高さ・左右の位置・足の下の余白（絵の大きさに対する割合）\nexport const HEADS = '+j(S)+';\n// 1枚絵の人物：[高さ, 左右, 足の下, 絵の横÷縦]\nexport const HEAD1 = '+j(P)+';\n')
print(len(S),len(P))
