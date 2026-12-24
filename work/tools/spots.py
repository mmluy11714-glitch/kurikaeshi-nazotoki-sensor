# 背景の絵の中で、字を置き、切り抜いても見分けのつく所を8つずつ選ぶ（mech5.js の spots 用）。背景のシートを変えたら、pack_scenes.py のあとに必ず実行する
# 出力 src/ui/spots.js：{ '舞台/シート名/何番目': [[x,y]…8つ] }（800×480 の中の位置。右の3分の1は人が立つので使わない）
import glob,json,numpy as np
from PIL import Image,ImageFilter
R=58; out={}; low=[]
# 2つの切り抜きの差：少しずらして、いちばん似て見えるときの差（くり返しの壁紙や床を、別物と数えないため）
def far(a,b): return min(np.abs(a[max(0,j):28+min(0,j),max(0,i):28+min(0,i)]-b[max(0,-j):28+min(0,-j),max(0,-i):28+min(0,-i)]).mean() for j in (-6,-3,0,3,6) for i in (-6,-3,0,3,6))
for f in sorted(glob.glob('assets/art/*/bgs*.webp')):
    f=f.replace('\\','/'); im=Image.open(f).convert('RGB')
    for k in range(im.height//480):
        a=im.crop((0,480*k,800,480*k+480)); g=np.asarray(a.convert('L').filter(ImageFilter.GaussianBlur(1.5)),float); c=np.asarray(a.resize((200,120)),float)
        gy,gx=np.gradient(g); e=np.hypot(gx,gy); cand=[]
        for y in range(72,409,16):
            for x in range(100,517,16):
                w=e[y-R:y+R,x-R:x+R]; p=c[(y-R)//4:(y+R)//4,(x-R)//4:(x+R)//4]; q=p[:28,:28].reshape(4,7,4,7,3).mean((1,3)); cand.append((min(w.mean(),9)+q.std((0,1)).mean()*.8,x,y,p[:28,:28]))
        cand.sort(key=lambda t:-t[0]); got=[]
        for d,s in ((104,30),(96,24),(90,18),(84,12),(76,6),(64,0)): # 近すぎる所・似て見える所は避ける。足りなければ、少しずつゆるめる
            for t in cand:
                if len(got)<8 and all((t[1]-u[1])**2+(t[2]-u[2])**2>=d*d and far(t[3],u[3])>=s for u in got): got.append(t)
        assert len(got)==8,(f,k); low.append((round(min(far(t[3],u[3]) for t in got for u in got if t is not u)),f[11:-5],k)); out[f"{f[11:-5]}/{k}"]=[[t[1],t[2]] for t in got]
open('src/ui/spots.js','w',encoding='utf8').write('// tools/spots.py が書き出す。手で直さない\nexport const SPOTS = '+json.dumps(out,separators=(',',':'))+';\n'); print(len(out),'枚。見分けにくい順',sorted(low)[:14])
