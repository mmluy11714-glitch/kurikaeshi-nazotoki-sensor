// サイコロの見えない面：向かい合う面の目の和は7。見えている3面から、見えない3面（底・奥・左）の目の合計を出す
import { okLen, build, solveBy, svg, board, legend, note, cap, wrap, CW } from './extra_f_util.js';
const S = 21, A = S * 0.866;
const PIPS = { 1: [[.5, .5]], 2: [[.28, .28], [.72, .72]], 3: [[.25, .25], [.5, .5], [.75, .75]], 4: [[.28, .28], [.72, .28], [.28, .72], [.72, .72]], 5: [[.25, .25], [.75, .25], [.5, .5], [.25, .75], [.75, .75]], 6: [[.3, .22], [.3, .5], [.3, .78], [.7, .22], [.7, .5], [.7, .78]] };
const okTrio = (t, f, r) => new Set([t, f, r]).size === 3 && t + f !== 7 && t + r !== 7 && f + r !== 7;
const hidden = dice => dice.reduce((s, [t, f, r]) => s + (7 - t) + (7 - f) + (7 - r), 0);
function cube(ox, oy, t, f, r) {
  const V = (i, j, k) => [ox + (i - j) * A, oy + (i + j) * S / 2 - k * S];
  const pt = p => p.map(v => v.map(x => Math.round(x * 10) / 10).join(',')).join(' ');
  let s = `<polygon points="${pt([V(0, 0, 1), V(1, 0, 1), V(1, 1, 1), V(0, 1, 1)])}" fill="#fff" fill-opacity=".85" stroke="currentColor" stroke-width="1"/>`;
  s += `<polygon points="${pt([V(1, 0, 0), V(1, 1, 0), V(1, 1, 1), V(1, 0, 1)])}" fill="#d9a066" fill-opacity=".55" stroke="currentColor" stroke-width="1"/>`;
  s += `<polygon points="${pt([V(0, 1, 0), V(1, 1, 0), V(1, 1, 1), V(0, 1, 1)])}" fill="#8fb6d9" fill-opacity=".55" stroke="currentColor" stroke-width="1"/>`;
  const dot = (p, n) => { let o = ''; for (const [u, v] of PIPS[n]) { const [x, y] = p(u, v); o += `<circle cx="${Math.round(x * 10) / 10}" cy="${Math.round(y * 10) / 10}" r="1.7" fill="currentColor"/>`; } return o; };
  s += dot((u, v) => V(u, v, 1), t) + dot((u, v) => V(1, u, 1 - v), r) + dot((u, v) => V(u, 1, 1 - v), f);
  return s;
}
export default {
  id: 'f_dice', name: '見えないサイコロの目', tier: 'small', lv: 2, ok: okLen(2, 3),
  gen(ans, R, { K }) {
    return build(K.chars(ans), R, K, R2 => {
      const dice = []; while (dice.length < 2) { const t = R2.int(1, 6), f = R2.int(1, 6), r = R2.int(1, 6); if (okTrio(t, f, r)) dice.push([t, f, r]); }
      return { fig: { dice }, n: hidden(dice) };
    }, [14, 17, 19, 21, 23, 25, 27, 29, 31], 7);
  },
  solve: solveBy(f => hidden(f.dice)),
  hints: (d, ans) => ['サイコロは、向かい合う面の目をたすと7になる。', '見えている面の反対側が、見えない面。1つずつ「7−見えている目」で出して、全部たす。', `最初の図の答えは「${[...ans][0]}」。`],
  view: (d, h) => wrap(note('サイコロ2つ。向かい合う面の目の和は7。見えない3面（底・奥・左）の目の合計を出し、表で字にして①から順に読む') +
    board(d.figs.map(f => svg(104, 54, cube(26, 26, ...f.dice[0]) + cube(68, 26, ...f.dice[1]))), CW.m) + legend(d.key, h))
};
