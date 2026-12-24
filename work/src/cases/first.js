// 見習いの段のヒント2：問題文がもう解き方を言っているので、いま見えている盤の「最初の一手」を言う
// 1文字目はヒント3で出るので、字を言い切る例には、なるべく2文字目より後ろを使う
import { KEY } from './keys.js';
const cel = (i, w = 4) => `上から${Math.floor(i / w) + 1}段目の、左から${i % w + 1}番目`;
const NUM = ['ひとつ目', 'ふたつ目', '3つ目', '4つ目', '5つ目', '6つ目'];
const rotI = (i, q) => { let r = i >> 2, c = i & 3; for (let k = 0; k < q; k++) [r, c] = [c, 3 - r]; return r * 4 + c; };
const DIR = ['上', '右', '下', '左'], WAY = ['真上', '右上', '右', '右下', '真下', '左下', '左', '左上'], NSEW = ['北', '北東', '東', '南東', '南', '南西', '西', '北西'];
const POT = ['砂糖', '塩', 'レモン', 'とうがらし', 'チョコ', 'ミルク', 'いちご', 'コーヒー'];
const mirrored = (d, th) => { const k = d.pics.findIndex((p, i) => i && !p.up), q = k < 0 ? 1 : k, p = d.pics[q]; return `${NUM[q]}の絵は「${p.w}」。${p.up ? 'ふつうの絵なので、最初の字の' : `${th.nm || '鏡'}に映っているので、最後の字の`}「${p.up ? [...p.w][0] : [...p.w].pop()}」を読む。`; };
const FIRST = {
  torn: d => { const a = d.ps.findIndex(p => p.l < 0), b = d.ps.findIndex(p => p.l >= 0 && p.l === d.ps[a].r); return `左のふちがまっすぐなのは、左から${a + 1}枚目の「${d.ps[a].c}」。その右には、左から${b + 1}枚目の「${d.ps[b].c}」がぴったり合う。`; },
  note: d => `文は${d.ls.length}つあるので、答えは${d.ls.length}文字。2つ目の文からは「${[...d.ls[1].s][0]}」だけを拾う。`,
  bulbs: d => { const k = d.keys.find(x => x.p[0] === 1); return `「${k.c}」を押すと、左から2番目の灯りがつく。だから「${k.c}」は2文字目。`; },
  gone: d => { const q = d.bf.map((x, i) => i).filter(i => !d.af[i]); return `無くなったのは${q.length}つ。ひとつ目は、${cel(q[0], 5)}にあった物。`; },
  receipt: d => { const x = d.it[1]; return `2行目の「${x.g}」は、個数が${x.n}。だから「${x.g}」の${x.n}文字目の「${[...x.g][x.n - 1]}」を拾う。`; },
  scale: d => { const o = d.o.slice().sort((x, y) => x.w - y.w); return `いちばん重いのは「${o[o.length - 1].c}」。これが最後の字になる。残りを、軽い順に並べる。`; },
  ghosts: (d, th) => `${th.nm || 'おばけのいる窓'}は、ぜんぶで${d.cells.filter(x => x.g).length}つ。ひとつ目は、${cel(d.cells.findIndex(x => x.g))}。`,
  overlay: d => { const q = (d.cut - d.hcut + 4) % 4, h = d.holes.map(i => rotI(i, q)).sort((x, y) => x - y); return `${q ? `穴の紙を、${q}回まわすと、切れこみがそろう。` : '切れこみは、はじめからそろっている。'}重ねると、ひとつ目の穴は、${cel(h[0])}に来る。`; },
  winds: d => { const x = d.cl[d.st], n = d.st + [-4, 1, 4, -1][x.q]; return `印のついたマスは「${x.c}」。矢印が${DIR[x.q]}を向いているので、次は${DIR[x.q]}どなりの「${d.cl[n].c}」へ進む。`; },
  gojuon: (d, th) => { const [x, y] = d.at[0], r = 'あかさたなはまやらわ'[x]; return `1番の灯りは、右から${x + 1}列目の、上から${y + 1}つ目。右から${x + 1}列目は「${r}」の行。${d.at.some(p => p[0] === 9) ? "いちばん左の列は、上から「わ」「を」「ん」。" : ""}`; },
  sora: (d, th, ans) => `字は${[...ans].length}つ。いちばん右のすき間は、カタカナの「${String.fromCharCode([...ans].pop().charCodeAt(0) + 0x60)}」の形。`,
  depth: d => { const o = d.it.slice().sort((p, q) => p.x - q.x), s = d.it.filter(p => !p.off).sort((p, q) => p.k - q.k); return `いちばん手前（いちばん大きい灯り）は、左から${o.indexOf(s[0]) + 1}番目。次に大きいのは、左から${o.indexOf(s[1]) + 1}番目。`; },
  photo: d => { const P = ['', 'しまの', '水玉の', '線の入った'], C = ['赤い', '青い', '黄色い', '緑の'], H = ['短い髪', 'おさげ髪', 'おだんご髪'], o = d.before.filter(p => p.off); return `帽子が無くなったのは${o.length}人。ひとり目は、${P[o[0].s]}${C[o[0].s]}服で、${H[o[0].r]}の人。`; },
  hands: d => { const t = i => d.sg[i].h || 12; return `左の道しるべは${t(0)}時、その次は${t(1)}時をさしている。`; },
  mirror: mirrored, frames: mirrored
};
// 鍵のしかけ：1つ目の合図が、盤のどこをさすか
const AT = {
  hand: i => `左の手が${Math.floor(i / 4) + 1}本、右の手が${i % 4 + 1}本。だから、${cel(i)}の字`,
  seat: i => `黒板のほうから${Math.floor(i / 4) + 1}列目で、左から${i % 4 + 1}番目の席の字`,
  rail: (i, m) => `${m.b.map(x => (x ? '右' : '左')).join('、')}の順に曲がった所の駅`,
  compass: i => `船首は${NSEW[i]}を向いている。「北」を上にして、${WAY[i]}にある字`,
  spine: (i, m, st) => `「${st.books[m.b].join('')}」と同じ柄。しおりの高さは、上から${m.k + 1}文字目`,
  gear: (i, m) => `赤い点は${m.n}つで、大きい歯車は${m.s > 0 ? '左' : '右'}へ回る。▼の下に来るのは、いま▼から${m.s > 0 ? '右' : '左'}へ${m.n}つ目の字`,
  drawer: (i, m) => `上から${m.r + 1}段目が、${m.d}マス分出ている。だから、${m.r + 1}段目の、取っ手から${m.d}番目の字`,
  mix: (i, m) => `${m.p.map(k => KEY.mix.C[k][0]).join('と')}を混ぜると、${KEY.mix.O[i][0]}色。${KEY.mix.O[i][0]}のところの字`,
  leap: (i, m) => `${m.j.map((q, k) => (q === 'u' ? '1つ戻る' : `${q === 'B' ? 3 : 1}つ進む`)).join('、')}。スタート台から${i + 1}つ目の浮き`,
  shadow: (i, m) => `影は${WAY[m.a]}へ伸びていて、${m.f ? '長い' : '短い'}。灯台から見て${WAY[m.a]}の、${m.f ? '外' : '内'}側の字`,
  geta: (i, m) => { const n = [0, 1, 2, 3].map(q => m.s.filter(x => x === q).length); return `宿から、${n.map((x, q) => (x ? `${DIR[q]}へ${x}つ` : '')).filter(Boolean).join('、')}進んだ所の字`; },
  amida: i => `下りていくと、いちばん下の、左から${i + 1}番目に着く`,
  plug: (i, m) => `足は、左から${[8, 4, 2, 1].map(b => (m.p & b ? '長' : '短')).join('・')}。合う口は、${cel(i)}`,
  swap: (i, m) => (i === m.t ? `ほしい味は、${POT[i]}。メモに出てこないので、ラベルのとおりのつぼの字` : `ほしい味は、${POT[m.t]}。ほんとうに入っているのは、${POT[i]}のラベルのつぼ`)
};
export function firstStep(id, d, ans, th = {}) {
  if (AT[id]) return `左はしの絵なら、${AT[id](KEY[id].dec(d.st, d.ms[0]), d.ms[0], d.st)}。`.replace('。。', '。');
  return FIRST[id] ? FIRST[id](d, th, ans) : null;
}
