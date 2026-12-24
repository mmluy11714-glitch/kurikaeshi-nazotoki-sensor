// 円の切り分け：円に何本かの直線を引いたとき、円が何こに分かれるか（交わりの数に注意。3本が1点で交わる図は作らない）
import { okLen, build, solveBy, svg, line, board, legend, note, cap, wrap, CW } from './extra_f_util.js';
const Rr = 38, C = 52;
const P = a => [C + Rr * Math.sin(a * Math.PI / 180), C - Rr * Math.cos(a * Math.PI / 180)];
const cross = (p, q, r, s) => {
  const o = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const d1 = o(p, q, r), d2 = o(p, q, s), d3 = o(r, s, p), d4 = o(r, s, q);
  if (!(d1 * d2 < 0 && d3 * d4 < 0)) return null;
  const t = d3 / (d3 - d4); return [p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])];
};
// 交点（円の内側）の数を数えて 1＋本数＋交点の数。交点どうしが近すぎる（3本が1点に近い）図は答えなし
const regions = f => {
  const seg = f.ch.map(([a, b]) => [P(a), P(b)]), pts = [];
  for (let i = 0; i < seg.length; i++) for (let j = i + 1; j < seg.length; j++) { const x = cross(seg[i][0], seg[i][1], seg[j][0], seg[j][1]); if (x) pts.push(x); }
  for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) if (Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]) < 6) return null;
  return 1 + seg.length + pts.length;
};
export default {
  id: 'f_chords', name: '円の切り分け', tier: 'small', lv: 2, ok: okLen(2, 3),
  gen(ans, R, { K }) {
    return build(K.chars(ans), R, K, R2 => {
      const k = R2.int(3, 4), ang = []; 
      for (let t = 0; t < 200 && ang.length < 2 * k; t++) { const a = R2.int(0, 71) * 5; if (ang.every(b => Math.min(Math.abs(a - b), 360 - Math.abs(a - b)) >= 30)) ang.push(a); }
      if (ang.length < 2 * k) return null;
      const s = R2.shuffle(ang), ch = []; for (let i = 0; i < k; i++) ch.push([s[2 * i], s[2 * i + 1]]);
      if (ch.some(([a, b]) => Math.min(Math.abs(a - b), 360 - Math.abs(a - b)) < 80)) return null;
      const f = { ch }, n = regions(f); return n ? { fig: f, n } : null;
    }, [4, 5, 6, 7, 8, 9, 10, 11], 7);
  },
  solve: solveBy(regions),
  hints: (d, ans) => ['円が何こに分かれたかは、線を1本ずつ足していくと数えやすい。', '線を1本足すたびに、その線が今ある線と交わる数＋1だけ、分かれる数がふえる。', `最初の図の答えは「${[...ans][0]}」。`],
  view: (d, h) => wrap(note('各図の円は、線で何こに分かれているか（円の中のすべての区切られた部分）を数え、表で字にして①から順に読む') +
    board(d.figs.map(f => {
      let s = `<circle cx="${C}" cy="${C}" r="${Rr}" fill="#d9772b" fill-opacity=".1" stroke="currentColor" stroke-width="1.4"/>`;
      f.ch.forEach(([a, b]) => { const [x1, y1] = P(a), [x2, y2] = P(b); s += line(Math.round(x1 * 10) / 10, Math.round(y1 * 10) / 10, Math.round(x2 * 10) / 10, Math.round(y2 * 10) / 10, 1.3); });
      return svg(104, 104, s);
    }), CW.m) + legend(d.key, h, 'こ'))
};
