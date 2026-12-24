// 同時押し（No181）：4つのパッドを同時に押した組み合わせが字になる。タップでパッドを入り切りでき、複数を同時にオンにできる（キー不要・PCも同じ）
import { wrap } from './extra_c_lib.js';
const NUM = ['①', '②', '③', '④'], SUBS = [];
for (let m = 1; m < 16; m++) { const s = [1, 2, 3, 4].filter(i => m & (1 << (i - 1))); if (s.length >= 2) SUBS.push(s.join('')); }
const show = m => [...m].map(x => NUM[x - 1]).join('');
export default {
  id: 'doji', name: '同時押し', tier: 'small',
  ok: (w, { K }) => K.chars(w).length >= 2 && K.chars(w).length <= 5 && new Set(K.chars(w)).size <= 6,
  gen(ans, R, { K }) {
    const A = K.chars(ans), set = [...new Set(A)], decoys = R.shuffle(K.G.filter(c => !set.includes(c))).slice(0, R.int(2, 3));
    const subs = R.shuffle(SUBS), all = set.concat(decoys), key = all.map((c, i) => [subs[i], c]);
    const m = new Map(key.map(([s, c]) => [c, s]));
    return { seq: A.map(c => m.get(c)), key: R.shuffle(key) };
  },
  solve(d) { const m = new Map(); for (const [s, c] of d.key) { if (m.has(s)) return []; m.set(s, c); } const r = d.seq.map(s => m.get(s)); return r.every(Boolean) ? [r.join('')] : []; },
  hints: () => ['上に並んでいるのは「同時に押す組み合わせ」。下の表で、組み合わせと字が対応している。', '1つずつ、組み合わせを表と照らし合わせる。パッドを押すと、字が出る。', '表にない組み合わせはない。'],
  view: (d, h) => { const vis = d.key.filter((_, i) => h.share(i)); return wrap('doji', `<div class="cap">同時に押す組み合わせ（順に）</div><div class="row" style="gap:6px;margin:2px 0">${d.seq.map(s => `<span class="chip" style="min-width:52px;height:34px"><b>${show(s)}</b></span>`).join('')}</div>
    <div class="cap">組み合わせ→字</div><div class="row" style="gap:3px">${vis.map(([s, c]) => `<span class="chip"><small>${show(s)}</small><b>${h.esc(c)}</b></span>`).join('')}${h.n > 1 ? '<span class="cap">ほかの組は、ほかの人の画面</span>' : ''}</div>
    <div class="row" style="gap:6px;margin-top:4px">${NUM.map((x, i) => `<button class="pad" data-n="${i + 1}" onclick="XC.pad(this)" aria-label="パッド${i + 1}">${x}</button>`).join('')}<button onclick="XC.padClr(this)" style="font-size:12px">はなす</button><span class="disp" style="font-size:14px">押してみよう</span></div>`, `data-key="${h.esc(JSON.stringify(Object.fromEntries(vis)))}"`); }
};
