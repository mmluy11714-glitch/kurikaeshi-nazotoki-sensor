// No201 魔方陣の空欄：数字を、右の表で文字にする
import { wrap, NUM } from './extra_d_util.js';
const BASE = [2, 7, 6, 9, 5, 1, 4, 3, 8];
const rot = a => [6, 3, 0, 7, 4, 1, 8, 5, 2].map(i => a[i]);
const flip = a => [2, 1, 0, 5, 4, 3, 8, 7, 6].map(i => a[i]);
const ALL = (() => { const o = []; let a = BASE; for (let r = 0; r < 4; r++) { o.push(a, flip(a)); a = rot(a); } return o; })();
const comp = d => { const m = ALL.filter(sq => d.sq.every((v, i) => v === 0 || sq[i] === v)); return m; };
export default {
  id: 'majin', name: '魔方陣の空欄', tier: 'small',
  ok: (w, { K }) => K.chars(w).length >= 3 && K.chars(w).length <= 5,
  gen(ans, R, { K }) {
    const A = K.chars(ans), n = A.length;
    for (let t = 0; t < 60; t++) {
      const full = R.pick(ALL), blanks = R.shuffle([...Array(9).keys()]).slice(0, n);
      const sq = full.map((v, i) => (blanks.includes(i) ? 0 : v));
      if (comp({ sq }).length !== 1) continue;
      const key = Array(9).fill(null); blanks.forEach((b, i) => { key[full[b] - 1] = A[i]; });
      const used = A; const filled = key.map(c => c || R.pick(K.G.filter(x => !used.includes(x))));
      return { sq, blanks, key: filled };
    }
    return null;
  },
  solve(d) { const m = comp(d); if (m.length !== 1) return []; return [d.blanks.map(b => d.key[m[0][b] - 1]).join('')]; },
  hints: () => ['縦・横・斜めの3つの数を足すと、どれも同じ数になる。', '1〜9を1回ずつ使う。足して15になる並びを探す。', '空欄の数字を、番号の順に右の表で文字にする。'],
  view: (d, h) => wrap(`<div class="row" style="gap:16px;flex-wrap:nowrap;align-items:flex-start"><div style="display:grid;grid-template-columns:repeat(3,44px);gap:3px">${d.sq.map((v, i) => `<span class="t" style="${v ? '' : 'border-style:dashed;color:var(--acc2,#c60)'}">${v || NUM[d.blanks.indexOf(i)]}</span>`).join('')}</div>
    <div style="display:grid;grid-template-columns:repeat(3,48px);gap:2px">${d.key.map((c, i) => `<span class="t s" style="display:inline-flex;align-items:center;justify-content:center;width:48px;height:34px;font-size:15px;gap:4px"><small style="color:var(--sub)">${i + 1}</small>${h.esc(c)}</span>`).join('')}</div></div>
    <p class="lbl">たて・よこ・ななめの和がすべて同じ。①②…の数に当たる文字を順に読む。</p>`)
};
