// 積み木の数：すきまなく積んだ積み木を斜めから見た図。見えない奥や中にも積み木はある。全部の数、または見えない積み木の数を答える
import { okLen, build, solveBy, svg, board, legend, note, cap, wrap, CW } from './extra_f_util.js';
const S = 14, A = S * 0.866;
// 高さの表 hs[j][i]（i＝右下へ、j＝左下へ）。手前ほど低くなる（手前へ向かって減る）
const cubes = hs => { const c = new Set(); hs.forEach((row, j) => row.forEach((h, i) => { for (let k = 0; k < h; k++) c.add([i, j, k].join()); })); return c; };
const total = f => cubes(f.hs).size;
// 見えない積み木＝上・右下・左下の3方向がすべて別の積み木でふさがれているもの
const hiddenN = f => { const c = cubes(f.hs); let n = 0; for (const key of c) { const [i, j, k] = key.split(',').map(Number); if (c.has([i + 1, j, k].join()) && c.has([i, j + 1, k].join()) && c.has([i, j, k + 1].join())) n++; } return n; };
const calc = f => (f.q === 0 ? total(f) : hiddenN(f));
const mono = hs => hs.every((r, j) => r.every((h, i) => (i === 0 || r[i - 1] >= h) && (j === 0 || hs[j - 1][i] >= h)));
export default {
  id: 'f_block', name: '積み木の数', tier: 'small', lv: 2, ok: okLen(2, 3),
  gen(ans, R, { K }) {
    return build(K.chars(ans), R, K, R2 => {
      let hs = [...Array(3)].map(() => [...Array(3)].map(() => R2.int(0, 3)).sort((a, b) => b - a));
      hs = [0, 1, 2].map(j => [0, 1, 2].map(i => hs.map(r => r[i]).sort((a, b) => b - a)[j]));
      if (!mono(hs) || hs[0][0] < 3 || hs.flat().reduce((a, b) => a + b, 0) < 8) return null;
      const f = { hs, q: R2.int(0, 1) }; const n = calc(f);
      if (f.q === 1 && n < 1) return null;
      return { fig: f, n };
    }, [1, 2, 3, 4, 5, 6, 8, 9, 10, 12, 13, 14, 16, 18, 20], 8);
  },
  solve: solveBy(calc),
  hints: (d, ans) => ['奥のほうや、手前の積み木の下にも、積み木は詰まっている。', 'ひと山ずつ高さを読んで足す。見えない数は、全部の数から「どこかの面が見える積み木」を引く。', `最初の図の答えは「${[...ans][0]}」。`],
  view: (d, h) => wrap(note('すきまなく積んである（見えない所にも積み木がある）。図の下の問いに答え、表で字にして①から順に読む') +
    board(d.figs.map(f => {
      const ox = 52, oy = 34, V = (i, j, k) => [ox + (i - j) * A, oy + (i + j) * S / 2 - k * S], pt = p => p.map(v => v.map(x => Math.round(x * 10) / 10).join(',')).join(' ');
      const order = []; f.hs.forEach((row, j) => row.forEach((hh, i) => { for (let k = 0; k < hh; k++) order.push([i, j, k]); }));
      order.sort((a, b) => (a[0] + a[1]) - (b[0] + b[1]) || a[2] - b[2]);
      let s = '';
      for (const [i, j, k] of order) {
        s += `<polygon points="${pt([V(i, j, k + 1), V(i + 1, j, k + 1), V(i + 1, j + 1, k + 1), V(i, j + 1, k + 1)])}" fill="#fff" fill-opacity=".85" stroke="currentColor" stroke-width=".8"/>`;
        s += `<polygon points="${pt([V(i + 1, j, k), V(i + 1, j + 1, k), V(i + 1, j + 1, k + 1), V(i + 1, j, k + 1)])}" fill="#d9a066" fill-opacity=".55" stroke="currentColor" stroke-width=".8"/>`;
        s += `<polygon points="${pt([V(i, j + 1, k), V(i + 1, j + 1, k), V(i + 1, j + 1, k + 1), V(i, j + 1, k + 1)])}" fill="#8fb6d9" fill-opacity=".55" stroke="currentColor" stroke-width=".8"/>`;
      }
      return svg(104, 82, s) + cap(f.q === 0 ? '積み木は全部で何個？' : '見えない積み木（どの面も見えないもの）は何個？');
    }), CW.m) + legend(d.key, h, '個'))
};
