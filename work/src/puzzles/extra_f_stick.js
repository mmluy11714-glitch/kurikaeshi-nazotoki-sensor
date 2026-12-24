// 棒の本数のきまり：棒で作った形を横につなげていく。1番目から3番目の図を見て、指定の番目に必要な棒の本数を答える
import { okLen, build, solveBy, svg, line, board, legend, note, cap, wrap, CW } from './extra_f_util.js';
const R3 = Math.sqrt(3), S3 = Math.sqrt(3) / 2;
// k個つなげた形の多角形（辺1の長さ1）
const chain = (s, N) => {
  const P = [];
  for (let k = 0; k < N; k++) {
    if (s === 4) P.push([[k, 0], [k + 1, 0], [k + 1, 1], [k, 1]]);
    else if (s === 3) { const j = Math.floor(k / 2); P.push(k % 2 === 0 ? [[j, 0], [j + 1, 0], [j + 0.5, S3]] : [[j + 0.5, S3], [j + 1.5, S3], [j + 1, 0]]); }
    else { const cx = k * R3, p = []; for (let i = 0; i < 6; i++) { const a = (Math.PI / 180) * (90 + 60 * i); p.push([cx + Math.cos(a), Math.sin(a)]); } P.push(p); }
  }
  return P;
};
const edges = P => { const e = new Set(); const q = v => Math.round(v * 1000); P.forEach(p => p.forEach((a, i) => { const b = p[(i + 1) % p.length], A = q(a[0]) + ',' + q(a[1]), B = q(b[0]) + ',' + q(b[1]); e.add(A < B ? A + '|' + B : B + '|' + A); })); return e.size; };
const nameOf = { 3: '正三角形', 4: '正方形', 6: '正六角形' };
export default {
  id: 'f_stick', name: '棒の本数のきまり', tier: 'small', lv: 2, ok: okLen(2, 3),
  gen(ans, R, { K }) {
    return build(K.chars(ans), R, K, R2 => {
      const s = R2.pick([3, 4, 4, 6]), N = s === 6 ? R2.int(4, 6) : s === 3 ? R2.int(5, 9) : R2.int(4, 8);
      return { fig: { s, N }, n: edges(chain(s, N)) };
    }, [9, 11, 13, 15, 16, 17, 19, 21, 22, 25, 26, 31], 8);
  },
  solve: solveBy(f => edges(chain(f.s, f.N))),
  hints: (d, ans) => ['図を1つ増やすごとに、棒が何本ふえるかを見る。', '1番目の本数に、ふえる本数を（番目−1）回たす。', `最初の図の答えは「${[...ans][0]}」。`],
  view: (d, h) => wrap(note('棒で作った形を横につなげる。各図の指定の番目に必要な棒の本数を答え、表で字にして①から順に読む') +
    board(d.figs.map(f => {
      const sc = f.s === 6 ? 7 : f.s === 3 ? 10 : 8, y0 = 24; let s = '', ox = 4;
      for (let n = 1; n <= 3; n++) {
        const P = chain(f.s, n), xs = P.flat().map(p => p[0]), w = (Math.max(...xs) - Math.min(...xs)) * sc, mn = Math.min(...xs);
        const seen = new Set();
        P.forEach(p => p.forEach((a, i) => { const b = p[(i + 1) % p.length], key = [a, b].map(v => v.map(t => Math.round(t * 1000)).join(',')).sort().join('|'); if (seen.has(key)) return; seen.add(key); s += line((a[0] - mn) * sc + ox, y0 - a[1] * sc, (b[0] - mn) * sc + ox, y0 - b[1] * sc, 2.2, 'stroke-linecap="round" stroke="#b5651d"'); }));
        s += `<text x="${ox + w / 2}" y="${y0 + 15}" font-size="8" text-anchor="middle" fill="currentColor">${n}番目</text>`;
        ox += w + 9;
      }
      return svg(104, 44, s) + cap(`${nameOf[f.s]}をつなぐ。<b>${f.N}番目</b>は何本？`);
    }), CW.m) + legend(d.key, h, '本'))
};
