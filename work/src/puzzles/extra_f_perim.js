// マス目の周の長さ：マスを積んだ形のまわりの長さ（辺の数）。へこみがあっても外まわりの長さがかわらない場面もある
import { okLen, build, solveBy, svg, tx, board, legend, note, cap, wrap, CW } from './extra_f_util.js';
const U = 14;
const cells = hs => { const s = new Set(); hs.forEach((h, x) => { for (let y = 0; y < h; y++) s.add(x + ',' + y); }); return s; };
// 周の長さ＝となりにマスがない辺の数
const perim = hs => { const s = cells(hs); let n = 0; for (const k of s) { const [x, y] = k.split(',').map(Number); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!s.has((x + dx) + ',' + (y + dy))) n++; } return n; };
export default {
  id: 'f_perim', name: 'マスの周の長さ', tier: 'small', lv: 1, ok: okLen(2, 4),
  gen(ans, R, { K }) {
    const r = build(K.chars(ans), R, K, R2 => {
      const w = R2.int(3, 5), hs = [...Array(w)].map(() => R2.int(1, 3));
      if (new Set(hs).size < 2) return null;
      return { fig: { hs }, n: perim(hs) };
    }, [8, 10, 12, 14, 16, 18, 20, 22], 7);
    return r;
  },
  solve: solveBy(f => perim(f.hs)),
  hints: (d, ans) => ['マス目の形のまわりを1周したとき、マスの辺をいくつ通るかを数える。', '1辺を1と数える。へこんだ所の辺も、1周に入るなら数える。', `最初の図の答えは「${[...ans][0]}」。`],
  view: (d, h) => wrap(note('各図の「まわり1周の長さ」を数える（マスの1辺＝1）。出た数を表で字にして、①から順に読む') +
    board(d.figs.map(f => {
      const w = f.hs.length, H = Math.max(...f.hs), W = w * U + 8, Hh = H * U + 8;
      let s = '';
      f.hs.forEach((hh, x) => { for (let y = 0; y < hh; y++) s += `<rect x="${4 + x * U}" y="${4 + (H - 1 - y) * U}" width="${U}" height="${U}" fill="#d9772b" fill-opacity=".3" stroke="currentColor" stroke-width=".8"/>`; });
      return svg(W, Hh, s);
    }), CW.s) + legend(d.key, h))
};
