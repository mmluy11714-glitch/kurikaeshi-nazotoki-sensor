// No196 4つの数字で10を作る：見えている3つに、伏せた1つ（1〜9）を足して10が作れる。伏せた数が1つに決まり、表で文字になる
import { wrap, NUM } from './extra_d_util.js';
const can10 = a => {
  if (a.length === 1) return Math.abs(a[0] - 10) < 1e-9;
  for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) {
    const rest = a.filter((_, k) => k !== i && k !== j), x = a[i], y = a[j];
    const vs = [x + y, x * y, x - y, y - x]; if (Math.abs(y) > 1e-9) vs.push(x / y); if (Math.abs(x) > 1e-9) vs.push(y / x);
    for (const v of vs) if (can10(rest.concat([v]))) return true;
  }
  return false;
};
const missing = (t, opts) => opts.filter(d => can10(t.concat([d])));
export default {
  id: 'ten_make', name: '10を作る', tier: 'small',
  ok: (w, { K }) => K.chars(w).length >= 3 && K.chars(w).length <= 5,
  gen(ans, R, { K }) {
    const A = K.chars(ans), digs = R.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    // 文字ごとに数字をひとつ割り当てる（同じ文字は同じ数字）
    const map = {}; const used = []; for (const c of new Set(A)) { const d = digs.find(x => !used.includes(x)); map[c] = d; used.push(d); }
    const key = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => { const c = Object.keys(map).find(c => map[c] === n); return c || R.pick(K.G.filter(x => !A.includes(x))); });
    const cards = [];
    for (const c of A) {
      let ok = false;
      for (let t = 0; t < 400 && !ok; t++) {
        const tri = [R.int(1, 9), R.int(1, 9), R.int(1, 9)];
        if (!can10(tri.concat([map[c]]))) continue;
        const bad = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(x => x !== map[c] && !can10(tri.concat([x])));
        if (bad.length < 2) continue;
        const opts = R.shuffle([map[c]].concat(R.shuffle(bad).slice(0, 2)));
        if (!cards.some(x => x.t.join() === tri.join())) { cards.push({ t: tri, opts }); ok = true; }
      }
      if (!ok) return null;
    }
    return { cards, key };
  },
  solve(d) { const o = []; for (const c of d.cards) { const m = missing(c.t, c.opts); if (m.length !== 1) return []; o.push(d.key[m[0] - 1]); } return [o.join('')]; },
  hints: () => ['各カードは3つの数と、？に入る候補が3つ。候補を入れた4つの数で10を作る。', '＋ − × ÷ と（）を使い、4つの数をひとつずつ使う。10が作れる候補は1つだけ。', '下の表で、見つけた数に対応する文字を、カードの順に読む。'],
  view: (d, h) => wrap(`<div class="row">${d.cards.map(c => `<span class="t" style="width:58px;height:64px;font-size:15px;line-height:1.3;text-align:center;font-family:sans-serif"><span>${c.t.join(' ')}<br><small style="color:var(--acc2,#c60)">？＝${c.opts.join('・')}</small></span></span>`).join('')}</div>
    <p class="lbl">？に入るのは候補のどれか。4つの数（+ − × ÷ を使ってよい）で10を作れる候補の文字を、順に読む。</p>
    <div class="row" style="gap:2px">${d.key.map((c, i) => `<span class="t s" style="width:32px;height:40px;flex-direction:column;display:inline-flex;font-size:15px;line-height:1.1"><small style="font-size:9px;color:var(--sub)">${i + 1}</small>${h.esc(c)}</span>`).join('')}</div>`)
};
