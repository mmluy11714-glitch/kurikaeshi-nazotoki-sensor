// 元素記号の頭文字（No139・知識）：元素記号から日本語の名前を思い出し、その頭の字を拾う
import { okLen } from './extra_a_util.js';
const EL = [['H', 'すいそ', '水素'], ['He', 'へりうむ', 'ヘリウム'], ['Li', 'りちうむ', 'リチウム'], ['B', 'ほうそ', 'ホウ素'], ['C', 'たんそ', '炭素'], ['N', 'ちっそ', '窒素'], ['O', 'さんそ', '酸素'], ['F', 'ふっそ', 'フッ素'], ['Ne', 'ねおん', 'ネオン'], ['Na', 'なとりうむ', 'ナトリウム'], ['Mg', 'まぐねしうむ', 'マグネシウム'], ['Al', 'あるみにうむ', 'アルミニウム'], ['P', 'りん', 'リン'], ['S', 'いおう', '硫黄'], ['Cl', 'えんそ', '塩素'], ['Ar', 'あるごん', 'アルゴン'], ['K', 'かりうむ', 'カリウム'], ['Ca', 'かるしうむ', 'カルシウム'], ['Ti', 'ちたん', 'チタン'], ['Mn', 'まんがん', 'マンガン'], ['Fe', 'てつ', '鉄'], ['Co', 'こばると', 'コバルト'], ['Ni', 'にっける', 'ニッケル'], ['Zn', 'あえん', '亜鉛'], ['Au', 'きん', '金'], ['Sn', 'すず', 'スズ'], ['Pb', 'なまり', '鉛'], ['U', 'うらん', 'ウラン'], ['Kr', 'くりぷとん', 'クリプトン'], ['Xe', 'きせのん', 'キセノン'], ['Rn', 'らどん', 'ラドン'], ['Se', 'せれん', 'セレン'], ['Mo', 'もりぶでん', 'モリブデン'], ['I', 'ようそ', 'ヨウ素'], ['Os', 'おすみうむ', 'オスミウム'], ['As', 'ひそ', 'ヒ素'], ['Cs', 'せしうむ', 'セシウム'], ['Rb', 'るびじうむ', 'ルビジウム']];
const initial = new Map(); for (const [s, r] of EL) initial.set(s, [...r][0]);
export default {
  id: 'element', name: '元素記号の頭文字', tier: 'small', knowledge: true,
  ok: (w, { K }) => { const A = K.chars(w); return A.length >= 2 && A.length <= 5 && A.every(c => EL.some(e => [...e[1]][0] === c)); },
  gen(ans, R, { K }) { return { syms: K.chars(ans).map(c => R.pick(EL.filter(e => [...e[1]][0] === c))[0]) }; },
  solve: d => { const s = d.syms.map(x => initial.get(x)); return s.every(Boolean) ? [s.join('')] : []; },
  hints: d => ['アルファベットを1つずつ、理科で習った記号の表と照らしてみる。', `名前はこうなる：${d.syms.map(s => EL.find(e => e[0] === s)[2]).join('、')}`, '名前の最初の字を、ひらがなにして順に読む。'],
  view: (d, h) => `<p class="q" style="margin:2px 0;font-size:14px">アルファベットは元素記号（理科の周期表の名前）。その名前の最初の字（ひらがな）を順に読む。</p><div style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:6px 0">${d.syms.map((s, i) => h.share(i) ? `<span style="display:inline-flex;flex-direction:column;align-items:center;min-width:56px;border:1px solid var(--ink);border-radius:8px;background:var(--box);padding:2px 6px"><span class="small" style="line-height:1.2">${'①②③④⑤'[i]}</span><span style="font-size:26px;font-family:Georgia,serif;line-height:1.2">${h.esc(s)}</span></span>` : `<span class="small">${'①②③④⑤'[i]}（ほかの人の画面）</span>`).join('')}</div>`
};
