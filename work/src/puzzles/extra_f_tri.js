// 三角形の数：頂点から底辺へ引いた線と、底辺に平行な横線でできた図の中の三角形の数（大きな三角形も数える）
import { okLen, build, solveBy, svg, line, board, legend, note, cap, wrap, CW } from './extra_f_util.js';
const H = 12;
// 線を (a,b,c)：ax+by=c で表し、3本が三角形をつくる（どの2本も平行でなく、3本が1点で交わらない）組を数える
const lines = ({ m, k }) => {
  const L = [];
  for (let i = 0; i <= m; i++) L.push([H, -(2 * i - m), 0]);
  for (let j = 1; j <= k; j++) L.push([0, 1, (H * j) / k]);
  return L;
};
const det = (p, q, r) => p[0] * (q[1] * r[2] - q[2] * r[1]) - p[1] * (q[0] * r[2] - q[2] * r[0]) + p[2] * (q[0] * r[1] - q[1] * r[0]);
const par = (p, q) => Math.abs(p[0] * q[1] - p[1] * q[0]) < 1e-9;
const count = f => { const L = lines(f); let n = 0; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { if (par(L[i], L[j])) continue; for (let t = j + 1; t < L.length; t++) if (!par(L[i], L[t]) && !par(L[j], L[t]) && Math.abs(det(L[i], L[j], L[t])) > 1e-9) n++; } return n; };
export default {
  id: 'f_tri', name: '三角形はいくつ', tier: 'small', lv: 2, ok: okLen(2, 3),
  gen(ans, R, { K }) {
    return build(K.chars(ans), R, K, R2 => { const f = { m: R2.int(2, 4), k: R2.int(1, 3) }; return { fig: f, n: count(f) }; }, [3, 6, 9, 10, 12, 15, 18, 20, 30], 7);
  },
  solve: solveBy(count),
  hints: (d, ans) => ['三角形は「てっぺんから出る2本の線」と「横線1本」で囲まれる。', 'てっぺんから出る線のえらび方と、横線（いちばん下の底辺もふくむ）のえらび方をかけ算する。', `最初の図の答えは「${[...ans][0]}」。`],
  view: (d, h) => wrap(note('各図の中にある三角形（大きいもの、重なったものもすべて）の数を数え、表で字にして①から順に読む') +
    board(d.figs.map(f => {
      const top = 10, base = 84, cx = 52, bw = 90, pt = i => [cx - bw / 2 + (bw * i) / f.m, base];
      let s = `<polygon points="${cx},${top} ${cx - bw / 2},${base} ${cx + bw / 2},${base}" fill="#d9772b" fill-opacity=".12" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>`;
      for (let i = 1; i < f.m; i++) { const [x, y] = pt(i); s += line(cx, top, x, y, 1.2); }
      for (let j = 1; j < f.k; j++) { const y = top + ((base - top) * j) / f.k, hw = (bw / 2) * ((y - top) / (base - top)); s += line(cx - hw, y, cx + hw, y, 1.2); }
      return svg(104, 92, s);
    }), CW.m) + legend(d.key, h, ''))
};
