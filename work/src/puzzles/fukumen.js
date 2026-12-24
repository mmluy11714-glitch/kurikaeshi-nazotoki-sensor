// 覆面算：字はそれぞれ別の数字（0〜9）。式がなり立つ数字を見つけ、数の小さい字から順に読む
import { okDistinct } from './_util.js';
const perms = (n) => { const out = []; const rec = (a, used) => { if (a.length === n) { out.push(a.slice()); return; } for (let d = 0; d <= 9; d++) if (!used[d]) { used[d] = 1; a.push(d); rec(a, used); a.pop(); used[d] = 0; } }; rec([], []); return out; };
const P = {};
export default {
  id: 'fukumen', name: '覆面算', tier: 'small',
  ok: (w, ctx) => okDistinct(w, ctx) && ctx.K.chars(w).length >= 3 && ctx.K.chars(w).length <= 4,
  gen(ans, R, { K }) {
    const A = K.chars(ans), n = A.length;
    const val = R.shuffle([...Array(10).keys()]).slice(0, n).sort((a, b) => a - b); // 答えの順＝小さい順
    for (let t = 0; t < 60; t++) {
      const eqs = [];
      for (let k = 0; k < n + 1; k++) { const i = R.int(0, n - 1), j = R.int(0, n - 1), op = R.pick(['+', '×']); const v = op === '+' ? val[i] + val[j] : val[i] * val[j]; eqs.push([i, op, j, v]); }
      let order = R.shuffle(A.map((c, i) => i)); for (let u = 0; u < 20 && order.every((v, i) => v === i); u++) order = R.shuffle(order);
      const d = { letters: order.map(i => A[i]), eqs: eqs.map(([i, op, j, v]) => [A[i], op, A[j], v]) };
      const s = this.solve(d, { K }); if (s.length === 1 && s[0] === ans) return d;
    }
    return null;
  },
  solve(d) {
    const L = d.letters, n = L.length, sols = new Set(); const ps = P[n] || (P[n] = perms(n));
    for (const p of ps) { const v = {}; L.forEach((c, i) => { v[c] = p[i]; }); if (d.eqs.every(([a, op, b, r]) => (op === '+' ? v[a] + v[b] : v[a] * v[b]) === r)) sols.add(L.slice().sort((x, y) => v[x] - v[y]).join('')); }
    return [...sols];
  },
  hints: () => ['字はそれぞれちがう数字（0〜9）を表す。', '式を1つずつ当てはめて、数字を決めていこう。', '数字が小さい字から順に並べて読む。'],
  view: (d, h) => `<div class="pairs">${d.eqs.map(([a, op, b, r], i) => h.share(i) ? `<div>${h.esc(a)} ${op} ${h.esc(b)} ＝ ${r}</div>` : '<div class="small">（ほかの人の画面）</div>').join('')}</div><p class="small">字：${d.letters.map(h.esc).join('・')}。字の数字が小さい順に、字を並べて読む。</p>`
};
