// 数列（□の数を五十音の番号で文字に）
const LEN = 6;
function fits(t) {
  const d = t.slice(1).map((x, i) => x - t[i]), same = a => a.every(x => x === a[0]), res = [];
  if (same(d)) res.push('arith');
  if (t.every(x => x > 0)) { const r = t[1] / t[0]; if (Number.isInteger(r) && r >= 2 && t.every((x, i) => i === 0 || x === t[i - 1] * r)) res.push('geo'); }
  const dd = d.slice(1).map((x, i) => x - d[i]); if (same(dd) && dd[0] !== 0) res.push('quad');
  const ev = t.filter((x, i) => i % 2 === 0), od = t.filter((x, i) => i % 2 === 1);
  if (same(ev.slice(1).map((x, i) => x - ev[i])) && same(od.slice(1).map((x, i) => x - od[i])) && !same(d)) res.push('alt');
  if (t.every((x, i) => i < 2 || x === t[i - 1] + t[i - 2])) res.push('fib');
  return res;
}
export function seqCandidates(terms, p) {
  const out = new Set();
  for (let x = -60; x <= 400; x++) { const t = terms.slice(); t[p] = x; if (fits(t).length) out.add(x); }
  return [...out];
}
function genOne(v, R) {
  for (let tries = 0; tries < 300; tries++) {
    const p = R.int(1, LEN - 1), fam = R.pick(['arith', 'arith', 'quad', 'alt', 'fib', 'geo']);
    let t = null, desc = '';
    if (fam === 'arith') { const d = R.pick([-7, -6, -5, -4, -3, 3, 4, 5, 6, 7, 8, 9, 11]); const a = v - d * p; t = [...Array(LEN).keys()].map(i => a + d * i); desc = d > 0 ? `${d}ずつ増える` : `${-d}ずつ減る`; }
    else if (fam === 'quad') { const c = R.int(1, 2), b = R.int(-4, 4), a = v - b * p - c * p * p; t = [...Array(LEN).keys()].map(i => a + b * i + c * i * i); desc = `増え方が${2 * c}ずつ大きくなる`; }
    else if (fam === 'alt') {
      const d0 = R.pick([2, 3, 4, 5, -3, -2]), d1 = R.pick([6, 7, 8, -4, -5, 10]);
      let a0 = R.int(1, 30), a1 = R.int(1, 30);
      if (p % 2 === 0) a0 = v - d0 * (p / 2); else a1 = v - d1 * ((p - 1) / 2);
      t = [...Array(LEN).keys()].map(i => i % 2 === 0 ? a0 + d0 * (i / 2) : a1 + d1 * ((i - 1) / 2)); desc = '一つおきに見ると、それぞれ同じ数ずつ変わる';
    } else if (fam === 'fib') {
      const cand = [];
      for (let x0 = 1; x0 <= 12; x0++) for (let x1 = 1; x1 <= 20; x1++) { const s = [x0, x1]; for (let i = 2; i < LEN; i++) s.push(s[i - 1] + s[i - 2]); if (s[p] === v) cand.push(s); }
      if (!cand.length) continue; t = R.pick(cand); desc = '前の2つを足すと次の数になる';
    } else { const r = R.int(2, 3), a = v / Math.pow(r, p); if (!Number.isInteger(a) || a < 1) continue; t = [...Array(LEN).keys()].map(i => a * Math.pow(r, i)); desc = `${r}倍ずつ増える`; }
    if (t.some(x => x < 1 || x > 199) || t[p] !== v) continue;
    const shown = t.slice(); shown[p] = null;
    const c = seqCandidates(shown, p);
    if (c.length === 1 && c[0] === v) return { terms: shown, p, desc };
  }
  return null;
}
const NUM = ['①', '②', '③', '④', '⑤'];
export default {
  id: 'seq', name: '数列', tier: 'small',
  ok: (w, { K }) => K.chars(w).length >= 2 && K.chars(w).length <= 4,
  gen(ans, R, { K }) { const rows = []; for (const c of K.chars(ans)) { const s = genOne(K.gi(c) + 1, R); if (!s) return null; rows.push(s); } return { rows }; },
  solve(d, { K }) {
    const per = d.rows.map(r => seqCandidates(r.terms, r.p).filter(x => x >= 1 && x <= K.G.length));
    if (per.some(x => x.length !== 1)) return per.some(x => !x.length) ? [] : ['(複数)', '(複数2)'];
    return [per.map(x => K.G[x[0] - 1]).join('')];
  },
  hints: (d, ans, { K }) => { const v = K.chars(ans).map(c => K.gi(c) + 1); return [
    'どの数の並びも一つの決まりで並ぶ（同じ数ずつ・増え方が変わる・一つおき・前の2つの和・何倍か）。□の数を五十音の何番目か（あ=1…ん=46）で文字にし、①から読む。',
    `①の決まりは「${d.rows[0].desc}」。`,
    `□の数は ${v.slice(0, Math.max(1, v.length - 1)).join('、')}…。`]; },
  view: (d, h) => `<div class="seq">${d.rows.map((r, i) => h.share(i) ? `<div><span class="no">${NUM[i]}</span>${r.terms.map(t => t == null ? '<span class="blank"></span>' : `<span>${t}</span>`).join('<span class="small">,</span>')}</div>` : `<div><span class="no">${NUM[i]}</span><span class="small">（ほかの人の画面）</span></div>`).join('')}</div>
    <p class="rule">数の並びに決まりがある。□に入る数を見つけ、その数の五十音の番目の字を、①から順に読む（あ=1、い=2、う=3 …）</p>`
};
