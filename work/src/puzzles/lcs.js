// 共通の並び：2本の列に、同じ順番で入っている字だけを拾う
import { TOYS } from '../ui/toy.js';
const allLcs = (a, b) => {
  const n = a.length, m = b.length, L = Array(n + 1).fill(0).map(() => Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const memo = new Map();
  const rec = (i, j) => { const k = i + ',' + j; if (memo.has(k)) return memo.get(k); let out;
    if (i === n || j === m) out = new Set(['']); else if (a[i] === b[j]) out = new Set([...rec(i + 1, j + 1)].map(s => a[i] + s));
    else { out = new Set(); if (L[i + 1][j] === L[i][j]) rec(i + 1, j).forEach(s => out.add(s)); if (L[i][j + 1] === L[i][j]) rec(i, j + 1).forEach(s => out.add(s)); }
    memo.set(k, out); return out; };
  return [...rec(0, 0)];
};
export default {
  id: 'lcs', name: '共通の並び', tier: 'small',
  ok: (w, { K }) => K.chars(w).length >= 3 && K.chars(w).length <= 5,
  gen(ans, R, { K }) {
    const a = K.chars(ans), rest = R.shuffle(K.G.filter(c => !a.includes(c)));
    const X = rest.slice(0, 8), Y = rest.slice(8, 16);
    const mk = pool => { const s = a.slice(); for (let k = 0; k < R.int(3, 4); k++) s.splice(R.int(0, s.length), 0, R.pick(pool)); return s.join(''); };
    let s1 = mk(X), s2 = mk(Y); for (let t = 0; t < 20 && (s1.includes(ans) || s2.includes(ans)); t++) { s1 = mk(X); s2 = mk(Y); }
    if (s1.includes(ans) || s2.includes(ans)) return null;
    const d = { s1, s2 };
    const s = this.solve(d, { K }); return s.length === 1 && s[0] === ans ? d : null;
  },
  solve: (d, { K }) => allLcs(K.chars(d.s1), K.chars(d.s2)).filter(s => s.length > 0).map(s => s),
  hints: () => ['2本の字の並びに、どちらにも入っている字がある。', '両方に同じ順番で入っている字だけを残す。', '残った字を、左から右へ読む。'],
  view: (d, h) => {
    const row = s => `<div data-toybox style="display:flex;flex-wrap:wrap;gap:4px;margin:2px 0">${[...s].map(c => `<button type="button" class="lcs-c" data-toy="lcs_dim" aria-pressed="false" aria-label="字を消す" style="min-width:44px;min-height:44px;padding:0 4px;border:1.5px solid var(--ink);border-radius:8px;background:var(--box);font:inherit;font-size:18px;color:inherit;cursor:pointer">${h.esc(c)}</button>`).join('')}</div>`;
    return `<style>.lcs-c.dim{opacity:.3;text-decoration:line-through}</style><p class="small" style="font-size:13px;margin:2px 0 4px">2本の並びに、同じ順番で入っている字だけを拾い、左から読む。字を押すと薄くなり、もう一度押すと戻る（消す字を書きとめる紙）。</p><div class="pairs">${h.share(0) ? row(d.s1) : h.other()}${h.share(1) ? row(d.s2) : h.other()}</div>`;
  }
};
// 字を押すと、その字を薄く消す（もう一度で戻る）。判定には使わない
TOYS.lcs_dim = el => { const on = el.classList.toggle('dim'); el.setAttribute('aria-pressed', on ? 'true' : 'false'); };
