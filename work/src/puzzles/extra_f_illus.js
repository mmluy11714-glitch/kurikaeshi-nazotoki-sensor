// だまし絵の長さ：矢羽根のついた2本の線は、見た目では長さがちがって見える。下の目盛りを読んで、本当のちがいを答える
import { okLen, build, solveBy, svg, tx, line, board, legend, note, wrap, CW } from './extra_f_util.js';
const u = 7, x0 = 9;
export default {
  id: 'f_illus', name: 'だまし絵の長さ', tier: 'small', lv: 1, ok: okLen(2, 3),
  gen(ans, R, { K }) {
    return build(K.chars(ans), R, K, R2 => {
      const a = R2.int(5, 11), b = R2.int(5, 11);
      // 見た目と逆になる（外向きの矢羽根の線のほうが、本当は短いか同じ）ことが多いようにする
      return { fig: { a, b, out: R2.int(0, 1) }, n: Math.abs(a - b) };
    }, [0, 1, 2, 3, 4, 5, 6], 6);
  },
  solve: solveBy(f => Math.abs(f.a - f.b)),
  hints: (d, ans) => ['矢羽根のせいで長さがちがって見える。見た目は信じない。', '2本の線の右はしが、下の目盛りのどこに当たるかを読む。ちがいは目盛りいくつ分か。', `最初の図の答えは「${[...ans][0]}」。`],
  view: (d, h) => wrap(note('各図の上の線と下の線の長さのちがいは、目盛り何こ分か（同じなら0）。表で字にして①から順に読む') +
    board(d.figs.map(f => {
      const fin = (x, y, dir) => `${line(x, y, x + dir * 4, y - 4, 1.2)}${line(x, y, x + dir * 4, y + 4, 1.2)}`;
      // 上の線：外向きの羽根（<—>）、下の線：内向きの羽根（>—<）
      const o = f.out ? 1 : -1;
      const row = (y, len, sgn) => `${line(x0, y, x0 + len * u, y, 1.6)}${fin(x0, y, -sgn)}${fin(x0 + len * u, y, sgn)}`;
      let s = row(20, f.a, o) + row(46, f.b, -o);
      s += line(x0, 6, x0, 78, 0.7, 'stroke-dasharray="2 2" opacity=".6"');
      s += line(x0 + f.a * u, 20, x0 + f.a * u, 78, 0.7, 'stroke-dasharray="2 2" opacity=".6"');
      s += line(x0 + f.b * u, 46, x0 + f.b * u, 78, 0.7, 'stroke-dasharray="2 2" opacity=".6"');
      s += line(x0, 78, x0 + 12 * u, 78, 1);
      for (let i = 0; i <= 12; i++) s += line(x0 + i * u, 78, x0 + i * u, i % 5 === 0 ? 86 : 83, 1) + (i % 5 === 0 ? tx(x0 + i * u, 96, i, 9) : '');
      return svg(104, 100, s);
    }), CW.m) + legend(d.key, h, 'こ分'))
};
