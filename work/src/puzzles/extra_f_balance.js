// 重さの換算：2つの天びんがつり合っている。そこから、ある形が別の形の何個分の重さかを出す
import { okLen, build, solveBy, svg, tx, line, board, legend, note, cap, wrap, CW } from './extra_f_util.js';
const SH = ['c', 't', 'q'];
const shape = (t, x, y, r = 5) => t === 'c' ? `<circle cx="${x}" cy="${y}" r="${r}" fill="#d9772b" fill-opacity=".55" stroke="currentColor" stroke-width=".9"/>`
  : t === 't' ? `<polygon points="${x},${y - r} ${x - r},${y + r - 1} ${x + r},${y + r - 1}" fill="#4f8fc0" fill-opacity=".55" stroke="currentColor" stroke-width=".9"/>`
    : `<rect x="${x - r}" y="${y - r}" width="${2 * r}" height="${2 * r}" fill="#6aa86a" fill-opacity=".55" stroke="currentColor" stroke-width=".9"/>`;
const row = (t, n, cx, y) => { let s = ''; for (let i = 0; i < n; i++) s += shape(t, cx + (i - (n - 1) / 2) * 12, y); return s; };
const scale = (y, t1, n1, t2, n2) => line(22, y, 82, y, 1.6) + line(52, y, 52, y + 20, 1.6) + line(42, y + 20, 62, y + 20, 1.6) +
  [[22, t1, n1], [82, t2, n2]].map(([cx, t, n]) => line(cx, y, cx - 17, y + 16, 0.8) + line(cx, y, cx + 17, y + 16, 0.8) + line(cx - 18, y + 16, cx + 18, y + 16, 1.6) + row(t, n, cx, y + 10)).join('');
// 1個の X ＝ いくつの Z か：a X = b Y、c Y = d Z、問いは m X ＝ ? Z
const calc = f => { const num = f.m * f.b * f.d, den = f.a * f.c; return num % den === 0 ? num / den : null; };
export default {
  id: 'f_balance', name: '天びんの換算', tier: 'small', lv: 3, ok: okLen(2, 3),
  gen(ans, R, { K }) {
    return build(K.chars(ans), R, K, R2 => {
      const s = R2.shuffle(SH), f = { sx: s[0], sy: s[1], sz: s[2], a: R2.int(1, 3), b: R2.int(1, 3), c: R2.int(1, 3), d: R2.int(1, 3), m: R2.int(1, 3) };
      const n = calc(f); if (n == null || n < 2 || n > 24 || (f.a === f.b && f.c === f.d)) return null;
      return { fig: f, n };
    }, [2, 3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 24], 8);
  },
  solve: solveBy(calc),
  hints: (d, ans) => ['天びんがつり合っているので、左右の重さは同じ。1つめの天びんで、2つの形の重さの関係を出す。', '1つめで1つの形を別の形に言いかえ、さらに2つめで言いかえる。', `最初の図の答えは「${[...ans][0]}」。`],
  view: (d, h) => wrap(note('2つの天びんは、つり合っている。下の問いの？に入る数を求め、表で字にして①から順に読む') +
    board(d.figs.map(f => svg(104, 96, scale(8, f.sx, f.a, f.sy, f.b) + scale(44, f.sy, f.c, f.sz, f.d) + row(f.sx, f.m, 26, 84) + tx(52, 88, '＝', 12) + row(f.sz, 1, 70, 84) + tx(88, 88, '？こ', 10))), CW.m) + legend(d.key, h, 'こ'))
};
