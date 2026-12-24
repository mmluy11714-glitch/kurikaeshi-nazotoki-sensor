// 並びの人数：行列の、前から何番目・後ろから何番目という言い方の引っかけ（同じ人を数えるか）
import { okLen, build, solveBy, svg, tx, line, board, legend, note, cap, wrap, CW } from './extra_f_util.js';
// 実際に行列を作って数える
const calc = f => {
  if (f.v === 0) return Array.from({ length: f.a + f.b - 1 }).length;
  if (f.v === 1) { const q = Array.from({ length: f.c }, (_, i) => i + 1); return q.filter(i => i > f.a && i < f.c).length; }
  const T = f.a + f.b - 1; const q = Array.from({ length: T }, (_, i) => i + 1); return q.length - f.c + 1;
};
const dots = (x, n, hl, s) => { let o = ''; for (let i = 0; i < n; i++) o += `<circle cx="${x + i * 9}" cy="26" r="3.4" fill="${hl.includes(i) ? '#d9772b' : 'none'}" stroke="currentColor" stroke-width=".9"/>`; return o; };
export default {
  id: 'f_queue', name: '並んでいる人数', tier: 'small', lv: 1, ok: okLen(2, 4),
  gen(ans, R, { K }) {
    return build(K.chars(ans), R, K, R2 => {
      const v = R2.int(0, 2); let f;
      if (v === 0) f = { v, a: R2.int(3, 9), b: R2.int(3, 9) };
      else if (v === 1) { const a = R2.int(2, 8); f = { v, a, c: a + R2.int(3, 10) }; }
      else { const a = R2.int(3, 7), b = R2.int(3, 7), T = a + b - 1; f = { v, a, b, c: R2.int(1, T - 1) }; if (f.c === a) return null; }
      const n = calc(f); return n >= 1 && n <= 20 ? { fig: f, n } : null;
    }, [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16], 8);
  },
  solve: solveBy(calc),
  hints: (d, ans) => ['同じ人を2回数えていないかに気をつける。「前から」と「後ろから」で、その人の分が重なる。', '「間」の人は、両はしの2人を数えない。図に1本の並びを書いて、番号をふってみる。', `最初の図の答えは「${[...ans][0]}」。`],
  view: (d, h) => wrap(note('人が1本に並んでいる（円は人。人数は図のとおりではない）。各図の問いに答え、表で字にして①から順に読む') +
    board(d.figs.map(f => {
      const bar = line(8, 26, 96, 26, 0.8, 'opacity=".4"') + tx(10, 46, '前', 9) + tx(94, 46, '後ろ', 9);
      let s = bar, q;
      if (f.v === 0) { s += dots(10, 10, [4]) + tx(46, 14, 'ある人', 9); q = `ある人は前から<b>${f.a}</b>番目、後ろから<b>${f.b}</b>番目。全部で何人？`; }
      else if (f.v === 1) { s += dots(10, 10, [1, 8]) + tx(19, 14, 'A', 10) + tx(82, 14, 'B', 10); q = `Aは前から<b>${f.a}</b>番目、Bは前から<b>${f.c}</b>番目。AとBの間に何人？`; }
      else { s += dots(10, 10, [3, 7]) + tx(37, 14, 'X', 10) + tx(73, 14, 'Y', 10); q = `Xは前から<b>${f.a}</b>番目、後ろから<b>${f.b}</b>番目。Yは前から<b>${f.c}</b>番目。Yは後ろから何番目？`; }
      return svg(104, 52, s) + cap(q);
    }), CW.m) + legend(d.key, h))
};
