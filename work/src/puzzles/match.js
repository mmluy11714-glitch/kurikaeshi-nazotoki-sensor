// マッチ棒：まちがった式を、棒を1本だけ動かして正しい式にする（直し方は1つだけ）。答えの数を五十音の番号にする
const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abdeg', 3: 'abcdg', 4: 'bcfg', 5: 'acdfg', 6: 'acdefg', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' };
const BY = Object.fromEntries(Object.entries(SEG).map(([d, s]) => [[...s].sort().join(''), +d]));
const PATH = { a: 'M6 4H24', b: 'M26 6V22', c: 'M26 28V44', d: 'M6 46H24', e: 'M4 28V44', f: 'M4 6V22', g: 'M6 25H24' };
const val = ds => { const [a, b, ...c] = ds; return a + b === +c.join(''); };
// 1本動かしてできる式（数字の並び）をすべて返す
function fixes(ds) {
  const out = []; const segs = ds.map(d => new Set(SEG[d]));
  segs.forEach((s, i) => [...s].forEach(k => { segs.forEach((t, j) => 'abcdefg'.split('').forEach(m => {
    const A = segs.map(x => new Set(x)); A[i].delete(k); if (A[j].has(m)) return; A[j].add(m); if (i === j && k === m) return;
    const nd = A.map(x => BY[[...x].sort().join('')]); if (nd.some(x => x === undefined)) return; if (val(nd)) out.push(nd.join(','));
  })); }));
  return [...new Set(out)];
}
import { TOYS } from '../ui/toy.js';
// 数字の型（7本の棒の位置）。各位置は、見える棒（.sv）と、押せる広い透明な帯（.ht）の2重になっている
const mdig = n => `<svg class="mdg" viewBox="0 0 30 50" width="44" height="73" style="overflow:visible" role="img" aria-label="${n}">${Object.keys(PATH).map(k => `<path class="ht" data-toy="match_seg" data-s="${k}" d="${PATH[k]}"/><path class="sv${SEG[n].includes(k) ? ' on' : ''}" data-sv="${k}" d="${PATH[k]}" pointer-events="none"/>`).join('')}</svg>`;
// 棒を押す：棒のある位置を押すと、その棒を持つ（位置は空く）。持っているときに空いている位置を押すと、そこへ置く。
// 持っている棒の印は、その式の行（.segline）の data-hold に持たせる。同じ式の中だけで動かせる。答えの判定には使わない
TOYS.match_seg = el => {
  const row = el.closest('.segline'), svg = el.closest('.mdg'); if (!row || !svg) return;
  const vis = svg.querySelector(`.sv[data-sv="${el.dataset.s}"]`); if (!vis) return;
  const g = [...row.querySelectorAll('.mdg')].indexOf(svg), key = `${g}:${el.dataset.s}`;
  const on = vis.classList.contains('on');
  if (!row.dataset.hold) { if (!on) return; vis.classList.remove('on'); row.dataset.hold = key; }
  else if (!on) { vis.classList.add('on'); delete row.dataset.hold; }
  row.classList.toggle('holding', !!row.dataset.hold);
};
export default {
  id: 'match', name: 'マッチ棒', tier: 'small',
  ok: (w, { K }) => K.chars(w).length >= 3 && K.chars(w).length <= 4 && K.chars(w).every(c => K.gi(c) + 1 >= 2 && K.gi(c) + 1 <= 18),
  gen(ans, R, { K }) {
    const rows = [];
    for (const ch of K.chars(ans)) {
      const c = K.gi(ch) + 1; let got = null;
      for (let t = 0; t < 200 && !got; t++) {
        const a = R.int(Math.max(0, c - 9), Math.min(9, c)), b = c - a; const good = [a, b, ...String(c).split('').map(Number)];
        const segs = good.map(d => new Set(SEG[d])); const i = R.int(0, good.length - 1), j = R.int(0, good.length - 1);
        const k = R.pick([...segs[i]]), m = R.pick('abcdefg'.split('').filter(x => !segs[j].has(x) || (i === j && x === k)));
        if (!m || (i === j && k === m)) continue; segs[i].delete(k); segs[j].add(m);
        const bad = segs.map(x => BY[[...x].sort().join('')]); if (bad.some(x => x === undefined) || val(bad)) continue;
        const f = fixes(bad); if (f.length === 1 && f[0] === good.join(',')) got = bad;
      }
      if (!got) return null; rows.push(got);
    }
    return { rows };
  },
  solve: (d, { K }) => { const out = []; for (const r of d.rows) { const f = fixes(r); if (f.length !== 1) return []; const n = f[0].split(',').map(Number); out.push(K.G[+n.slice(2).join('') - 1]); } return [out.join('')]; },
  hints: () => ['どの式も、今はまちがっている。棒を1本だけ動かして正しくする。', '動かせるのは数字の棒だけ（＋と＝はそのまま）。直し方は1通り。', '正しくした式の答え（＝の右）を、五十音の番号（あ=1…）として字にする。'],
  view: (d, h) => `<style>.mdg .sv{fill:none;stroke:rgba(127,127,127,.25);stroke-width:4;stroke-linecap:round}.mdg .sv.on{stroke:#c9822b}.mdg .ht{fill:none;stroke:rgba(0,0,0,0);stroke-width:30;stroke-linecap:round;cursor:pointer}.segline.holding{outline:2px dashed var(--acc);outline-offset:4px;border-radius:6px}</style><p class="rule">どの式も今は間違い。棒を1本だけ動かして正しくし、＝の右の数を五十音の番号（あ=1…）で字にして読む。棒の位置を押すと棒を持ち、空いている位置を押すと置ける。</p><div class="pairs">${d.rows.map(r => `<div class="segline">${mdig(r[0])}<b class="op">＋</b>${mdig(r[1])}<b class="op">＝</b>${r.slice(2).map(mdig).join('')}</div>`).join('')}</div>`
};
