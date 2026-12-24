// 星置き（No143）：たて・よこ・各色のかたまりそれぞれに★を1つずつ。★どうしは斜めにも隣りあわない。★のマスの字を上から読む
import { okLen } from './extra_a_util.js';
import { TOYS } from '../ui/toy.js';
// マスを押すと★の仮置きが付く・消える（紙の代わり。正誤は出さない）
TOYS.sb_cell = el => { const s = el.dataset.s === '1' ? '0' : '1'; el.dataset.s = s; el.querySelector('.sb-st').style.display = s === '1' ? 'block' : 'none'; };
const PAL = ['#f6c9c9', '#c9e3f6', '#d4f0c4', '#f7e6a8', '#e0cdf3'];
const perms = n => { const out = []; const rec = (a, used) => { if (a.length === n) { out.push(a.slice()); return; } for (let c = 0; c < n; c++) { if (used.has(c)) continue; if (a.length && Math.abs(a[a.length - 1] - c) <= 1) continue; used.add(c); a.push(c); rec(a, used); a.pop(); used.delete(c); } }; rec([], new Set()); return out; };
const PERMS = { 4: perms(4), 5: perms(5) };
const solutions = (reg, n) => PERMS[n].filter(p => new Set(p.map((c, r) => reg[r * n + c])).size === n);
export default {
  id: 'starbattle', name: '星置き', tier: 'small', ok: okLen(4, 5),
  gen(ans, R, { K }) {
    const A = K.chars(ans), n = A.length;
    for (let t = 0; t < 400; t++) {
      const sol = R.pick(PERMS[n]), reg = Array(n * n).fill(-1);
      sol.forEach((c, r) => { reg[r * n + c] = r; });
      let left = n * n - n; // 領域を、星のマスから少しずつ広げる
      while (left > 0) {
        const cand = []; for (let i = 0; i < n * n; i++) if (reg[i] < 0) { const r = Math.floor(i / n), c = i % n; for (const [a, b] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) { const x = r + a, y = c + b; if (x >= 0 && x < n && y >= 0 && y < n && reg[x * n + y] >= 0) cand.push([i, reg[x * n + y]]); } }
        const [i, g] = R.pick(cand); reg[i] = g; left--;
      }
      if (solutions(reg, n).length !== 1) continue;
      const letters = [...Array(n * n)].map(() => R.pick(K.G)); sol.forEach((c, r) => { letters[r * n + c] = A[r]; });
      return { n, reg, letters };
    }
    return null;
  },
  solve(d) { const s = solutions(d.reg, d.n); return s.length === 1 ? [s[0].map((c, r) => d.letters[r * d.n + c]).join('')] : []; },
  hints: () => ['★は、たて1本・よこ1本・色のかたまり1つにつき、ちょうど1つずつ。★どうしは、斜めにも隣りあえない。', 'いちばん小さいかたまりや、色の少ない所から★の位置を絞っていく。', '★の位置が決まったら、そのマスの字を、上にあるものから順に読む。'],
  view(d, h) {
    const n = d.n, cs = 44, line = (i, j) => d.reg[i] !== d.reg[j];
    return `<div style="display:grid;grid-template-columns:repeat(${n},${cs}px);justify-content:center;margin:4px 0">${d.letters.map((c, i) => {
      const r = Math.floor(i / n), k = i % n, b = (cond, side) => `border-${side}:${cond ? '3px solid var(--ink)' : '1px solid rgba(0,0,0,.18)'};`;
      return `<span data-toy="sb_cell" data-s="0" style="position:relative;cursor:pointer;display:flex;align-items:center;justify-content:center;width:${cs}px;height:${cs}px;box-sizing:border-box;background:${PAL[d.reg[i]]};color:#22262e;font-size:20px;font-family:'Zen Old Mincho',serif;${b(r === 0 || line(i, i - n), 'top')}${b(r === n - 1 || line(i, i + n), 'bottom')}${b(k === 0 || line(i, i - 1), 'left')}${b(k === n - 1 || line(i, i + 1), 'right')}">${h.esc(c)}<b class="sb-st" style="position:absolute;top:-3px;right:2px;font-size:13px;display:none">★</b></span>`;
    }).join('')}</div><p class="small" style="margin:2px 0;text-align:center">太い線と色でかたまりが${n}つに分かれている。★を置き、★のマスの字を上から順に読む。</p>`;
  }
};
