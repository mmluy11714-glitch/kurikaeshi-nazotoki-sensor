// 図形の面積：L字・コの字・階段の形。辺の長さの一部だけが書いてある。足りない辺は他の辺から出す
import { okLen, build, solveBy, svg, tx, board, legend, note, wrap, CW } from './extra_f_util.js';
const shapes = (R, k) => {
  const W = R.int(5, 9), H = R.int(4, 7);
  if (k === 0) { const nw = R.int(1, W - 2), nh = R.int(1, H - 2); const c = R.int(0, 3);
    let v = [[0, 0], [W, 0], [W, H - nh], [W - nw, H - nh], [W - nw, H], [0, H]];
    if (c === 1) v = v.map(([x, y]) => [W - x, y]).reverse();
    else if (c === 2) v = v.map(([x, y]) => [x, H - y]).reverse();
    else if (c === 3) v = v.map(([x, y]) => [W - x, H - y]);
    return v; }
  if (k === 1) { const a = R.int(1, Math.floor((W - 3) / 2)), nw = W - 2 * a, nh = R.int(1, H - 2); if (nw < 3) return null;
    return [[0, 0], [W, 0], [W, H], [W - a, H], [W - a, H - nh], [a, H - nh], [a, H], [0, H]]; }
  const s1 = R.int(1, 3), s2 = R.int(1, 3), a = R.int(1, 3), b = R.int(1, 3), W2 = s1 + s2 + a, H2 = a + b + R.int(1, 2);
  return [[0, 0], [W2, 0], [W2, a], [s1 + s2, a], [s1 + s2, a + b], [s1, a + b], [s1, H2], [0, H2]].filter((p, i, A) => !(i > 0 && p[0] === A[i - 1][0] && p[1] === A[i - 1][1]));
};
const area = v => Math.abs(v.reduce((s, [x, y], i) => { const [x2, y2] = v[(i + 1) % v.length]; return s + x * y2 - x2 * y; }, 0)) / 2;
const simple = v => v.length >= 6 && v.every(([x, y], i) => { const [x2, y2] = v[(i + 1) % v.length], [x3, y3] = v[(i + 2) % v.length]; return (x === x2 || y === y2) && !((x === x2 && x2 === x3) || (y === y2 && y2 === y3)); });
export default {
  id: 'f_lshape', name: '足りない辺のある面積', tier: 'small', lv: 1, ok: okLen(2, 3),
  gen(ans, R, { K }) {
    return build(K.chars(ans), R, K, R2 => {
      const v = shapes(R2, R2.int(0, 2)); if (!v || !simple(v)) return null;
      const n = v.length, ed = v.map(([x, y], i) => { const [x2, y2] = v[(i + 1) % n]; return { len: Math.abs(x2 - x) + Math.abs(y2 - y), hz: y === y2 }; });
      const hs = ed.map((e, i) => e.hz ? i : -1).filter(i => i >= 0), vs = ed.map((e, i) => e.hz ? -1 : i).filter(i => i >= 0);
      // 横1本と縦1本だけ隠す（残りの辺から必ず出せる）
      return { fig: { v, hide: [R2.pick(hs), R2.pick(vs)] }, n: area(v) };
    }, [12, 15, 18, 20, 24, 27, 30, 32, 36, 40, 45], 7);
  },
  solve: solveBy(f => area(f.v)),
  hints: (d, ans) => ['辺の長さが全部は書いていない。向かい合う辺の長さを足して、足りない辺を出す。', '大きな長方形から、欠けた部分の長方形を引くか、2つの長方形に分けて足す。', `最初の図の答えは「${[...ans][0]}」。`],
  view: (d, h) => wrap(note('各図の面積（cm²）を求め、表で字にして①から順に読む（辺の長さはcm。ない辺は自分で出す）') +
    board(d.figs.map(f => {
      const xs = f.v.map(p => p[0]), ys = f.v.map(p => p[1]), mx = Math.max(...xs), my = Math.max(...ys), S = Math.min(8, 66 / mx, 58 / my);
      const ox = 16, oy = 12, P = ([x, y]) => [ox + x * S, oy + (my - y) * S], cx = mx / 2, cy = my / 2;
      let s = `<polygon points="${f.v.map(p => P(p).join(',')).join(' ')}" fill="#d9772b" fill-opacity=".25" stroke="currentColor" stroke-width="1.2"/>`;
      f.v.forEach((p, i) => {
        if (f.hide.includes(i)) return;
        const q = f.v[(i + 1) % f.v.length], [ax, ay] = P(p), [bx, by] = P(q), hz = p[1] === q[1], len = Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]);
        const mxp = (ax + bx) / 2, myp = (ay + by) / 2;
        // 外側へ：形の中心から遠ざかる向きに少し出す（凹みの辺は内側が外）
        const inside = (px, py) => { let c = false; for (let a = 0, b = f.v.length - 1; a < f.v.length; b = a++) { const [x1, y1] = f.v[a], [x2, y2] = f.v[b]; if ((y1 > py) !== (y2 > py) && px < (x2 - x1) * (py - y1) / (y2 - y1) + x1) c = !c; } return c; };
        const ux = hz ? 0 : 1, uy = hz ? 1 : 0, mid = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], t = 0.2;
        const out = inside(mid[0] + ux * t, mid[1] + uy * t) ? -1 : 1;
        // 画面は y が反転しているので、横の辺は out=+1 のとき「上」が外
        const tx0 = hz ? mxp : mxp + out * 7, ty0 = hz ? (out > 0 ? myp - 3 : myp + 11) : myp + 3;
        s += tx(f1(tx0), f1(ty0), len, 10);
      });
      return svg(104, Math.round(my * S + 28), s);
    }), CW.m) + legend(d.key, h))
};
function f1(v) { return Math.round(v * 10) / 10; }
