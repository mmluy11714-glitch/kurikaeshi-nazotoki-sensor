import { TOYS } from '../ui/toy.js';
// 文字置き：たて・よこの各1本に同じ字が1つずつ（空きが1つ）。外側の字は、その方向から最初に見える字。▶のよこ1本を左から右へ読む
import { cs, gridHtml, note } from './extra_b_util.js';
const perms = a => a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p]));
const firstOf = l => l.find(x => x !== null) ?? null;
// d: {n, L(字k個), clues{top,bot,left,right}, given[[i,letter]], row}
function solveAbc(d, lim = 2, collect) {
  const n = d.n;
  const base = [...d.L, null];
  const all = perms(base.map((x, i) => i)).map(p => p.map(i => base[i])); const uniq = new Map(); all.forEach(r => uniq.set(r.map(x => x ?? '_').join(''), r));
  const opts = [...uniq.values()];
  // 答えになる行（d.row）を先に置き、その行の置き方ごとに「ほかの行が1通りでも埋まるか」だけを調べる（全部の埋め方は数えない）
  // たて1本の空きは1つなので、外側の字は「端のマスがその字」か「端が空きで、次のマスがその字」のどちらか
  const out = new Set(), at = Array(n).fill(null), ord = [d.row, ...Array(n).keys()].filter((r, i) => i === 0 || r !== d.row);
  const edge = (c, v, a, b) => v == null || !at[a] || (at[a][c] ? at[a][c] === v : !at[b] || at[b][c] === v);
  const fits = r => { for (let c = 0; c < n; c++) { const x = at[r][c]; for (let q = 0; q < n; q++) if (q !== r && at[q] && at[q][c] === x) return false; if (!edge(c, d.clues.top[c], 0, 1) || !edge(c, d.clues.bot[c], n - 1, n - 2)) return false; } return true; };
  const optsOf = [...Array(n).keys()].map(r => opts.filter(o => (d.clues.left[r] == null || firstOf(o) === d.clues.left[r]) && (d.clues.right[r] == null || firstOf(o.slice().reverse()) === d.clues.right[r]) && !d.given.some(([i, l]) => Math.floor(i / n) === r && o[i % n] !== l)));
  const can = k => { if (k === n) return true; const r = ord[k]; for (const o of optsOf[r]) { at[r] = o; if (fits(r) && can(k + 1)) { at[r] = null; return true; } at[r] = null; } return false; };
  for (const o of optsOf[d.row]) { if (out.size >= lim) break; const w = o.filter(Boolean).join(''); if (out.has(w)) continue; at[d.row] = o; if (fits(d.row) && can(1)) out.add(w); at[d.row] = null; }
  return [...out];
}
TOYS.abc_cell = el => { const L = JSON.parse(el.closest('.abc-wrap').dataset.l), v = (+el.dataset.v + 1) % (L.length + 1); el.dataset.v = v; el.textContent = v ? L[v - 1] : ''; };
export default {
  id: 'abc', name: '文字置き', tier: 'small',
  ok: (w, { K }) => { const c = K.chars(w); return c.length >= 3 && c.length <= 4 && new Set(c).size === c.length; },
  gen(ans, R, { K }) {
    const A = K.chars(ans), k = A.length, n = k + 1;
    for (let t = 0; t < 12; t++) {
      const row = R.int(0, n - 1); const slot = R.int(0, n - 1); const target = []; let j = 0; for (let c = 0; c < n; c++) target.push(c === slot ? null : A[j++]);
      const base = [...A, null]; const opts = [...new Map(perms(base.map((x, i) => i)).map(p => p.map(i => base[i])).map(r => [r.map(x => x ?? '_').join(''), r])).values()];
      const grid = []; const ro = R.shuffle(opts);
      (function fill(r) { if (r === n) return true; const cand = r === row ? [target] : ro; for (const o of cand) { if (o.some((x, c) => x && grid.some(g => g[c] === x))) continue; grid.push(o); if (fill(r + 1)) return true; grid.pop(); } return false; })(0);
      if (grid.length !== n) continue;
      const col = c => grid.map(r => r[c]);
      const clues = { top: [...Array(n).keys()].map(c => firstOf(col(c))), bot: [...Array(n).keys()].map(c => firstOf(col(c).reverse())), left: grid.map(firstOf), right: grid.map(r => firstOf(r.slice().reverse())) };
      const d = { n, L: R.shuffle(A), clues, given: [], row };
      const keys = R.shuffle(['top', 'bot', 'left', 'right'].flatMap(s => [...Array(n).keys()].map(i => [s, i])));
      for (const [s, i] of keys) { const v = d.clues[s][i]; d.clues[s][i] = null; const r = solveAbc(d); if (r.length !== 1 || r[0] !== ans) d.clues[s][i] = v; }
      if (solveAbc(d).join() !== ans) continue;
      return d;
    }
    return null;
  },
  solve(d) { return solveAbc(d); },
  hints: d => ['空きのマスが、どの行・列に来るかを先に考える。', '外側の字がある端のマスは、その字か空きのどちらか。2つの方向から同じ字が見える角などから決めていく。', '色のついたよこ1本の字を、左から右へ読む（空きは飛ばす）。'],
  view: (d, h) => { const n = d.n, S = n <= 4 ? 40 : 34; const e = v => `<div style="${cs(S, 'border:none;font-weight:700;')}">${v == null ? '' : h.esc(v)}</div>`;
    const cells = [e('')]; d.clues.top.forEach(v => cells.push(e(v))); cells.push(e(''));
    for (let r = 0; r < n; r++) { cells.push(e(d.clues.left[r])); for (let c = 0; c < n; c++) { const g = d.given.find(x => x[0] === r * n + c); cells.push(g ? `<div style="${cs(S, r === d.row ? 'background:#fe9;' : '')}">${h.esc(g[1])}</div>` : `<button type="button" data-toy="abc_cell" data-v="0" aria-label="マス${r * n + c + 1}に字を入れる（押すたびに次の字）" style="${cs(S, (r === d.row ? 'background:#fe9;' : '') + 'padding:0;margin:0;cursor:pointer;font:inherit;color:inherit;')}"></button>`); } cells.push(e(d.clues.right[r])); }
    cells.push(e('')); d.clues.bot.forEach(v => cells.push(e(v))); cells.push(e(''));
    return `${note(`使う字：${d.L.map(x => h.esc(x)).join(' ')}　（空きは1つ）`)}${note('たて・よこの1本ずつに、使う字が1つずつ入る。外側の字は、その方向から最初に見える字。色のついたよこ1本を、左から右へ読む')}${note('マスを押すと字が1つずつ入る（押すたびに次の字、最後の次は空き）')}<div class="abc-wrap" data-l="${h.esc(JSON.stringify(d.L))}">${gridHtml(n + 2, S, cells)}</div>`; }
};
