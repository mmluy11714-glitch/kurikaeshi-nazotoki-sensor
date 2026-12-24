// 地雷探し：数字のマスのまわりの地雷の数から、？のマス（字つき）の地雷を決める。地雷のマスの字を読む
import { cs, gridHtml, note, nb8 } from './extra_b_util.js';
import { TOYS } from '../ui/toy.js';
// 字のマスを押すと旗（⚑）が立つ。もう一度押すと消える（地雷の仮置き。紙の代わり）
TOYS.mine_flag = el => { const on = el.dataset.flag !== '1'; el.dataset.flag = on ? '1' : ''; el.style.background = on ? '#fbe3e0' : ''; el.querySelector('.flg').textContent = on ? '⚑' : ''; el.setAttribute('aria-pressed', on ? 'true' : 'false'); };
const Rn = 4, C = 5, N = Rn * C;
const nbrs = i => nb8.map(([dr, dc]) => [Math.floor(i / C) + dr, i % C + dc]).filter(([r, c]) => r >= 0 && r < Rn && c >= 0 && c < C).map(([r, c]) => r * C + c);
const NB = [...Array(N).keys()].map(nbrs);
function solveMines(U, nums, count, lim = 2) {
  const res = [];
  (function go(k, chosen) {
    if (res.length >= lim) return;
    if (chosen.length === count) { const m = new Set(chosen); if (nums.every(([i, n]) => NB[i].filter(j => m.has(j)).length === n)) res.push(chosen.slice()); return; }
    if (k >= U.length || U.length - k < count - chosen.length) return;
    chosen.push(U[k]); go(k + 1, chosen); chosen.pop(); go(k + 1, chosen);
  })(0, []);
  return res;
}
export default {
  id: 'mine', name: '地雷探し', tier: 'small',
  ok: (w, { K }) => K.chars(w).length >= 3 && K.chars(w).length <= 5,
  gen(ans, R, { K }) {
    const A = K.chars(ans);
    for (let t = 0; t < 80; t++) {
      const cells = R.shuffle([...Array(N).keys()]);
      const mines = cells.slice(0, A.length).sort((a, b) => a - b);
      const U = cells.slice(0, A.length + R.int(3, 6)).sort((a, b) => a - b);
      const nums = cells.slice(A.length + 0).filter(i => !U.includes(i)).map(i => [i, NB[i].filter(j => mines.includes(j)).length]).sort((a, b) => a[0] - b[0]);
      if (solveMines(U, nums, A.length).length !== 1) continue;
      const letters = Array(N).fill(null).map(() => R.pick(K.G)); mines.forEach((p, i) => { letters[p] = A[i]; });
      const d = { U, nums, count: A.length, letters };
      const s = this.solve(d); if (s.length === 1 && s[0] === ans) return d;
    }
    return null;
  },
  solve(d) { const s = solveMines(d.U, d.nums, d.count); return s.length === 1 ? [s[0].map(i => d.letters[i]).join('')] : []; },
  hints: d => ['数字が大きいマスのまわりから、地雷の置き場所を絞る。', `地雷は全部で${d.count}個。数字が0のマスのまわりは安全。数字と地雷の数が合うように決める。`, '地雷のマスの字を、上の段から、左から右へ読む。'],
  view: (d, h) => `${note(`字のマスのうち、地雷は全部で${d.count}個。数字は、そのマスのまわり8マスにある地雷の数。地雷のマスの字を、上の段から左から右へ読む`)}${note('字のマスを押すと旗（⚑）が立つ。もう一度押すと消える。')}${gridHtml(C, 46, [...Array(N).keys()].map(i => { const n = d.nums.find(x => x[0] === i); return n ? `<div style="${cs(46, 'background:#cde;font-weight:700;')}">${n[1]}</div>` : `<button type="button" data-toy="mine_flag" aria-pressed="false" style="${cs(46, 'cursor:pointer;padding:0;color:inherit;font-family:inherit;')}">${h.esc(d.letters[i])}<span class="flg" style="position:absolute;top:0;right:2px;font-size:12px;color:#c0392b;line-height:1"></span></button>`; }))}`
};
