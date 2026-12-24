// 時計の針の角度：短針と長針がつくる小さいほうの角。短針は分といっしょに少しずつ動く
import { okLen, build, solveBy, svg, tx, line, board, legend, note, cap, wrap, CW } from './extra_f_util.js';
const ang = f => { const ah = (f.h % 12) * 30 + f.m * 0.5, am = f.m * 6, d = Math.abs(ah - am) % 360; return Math.min(d, 360 - d); };
const pol = (a, r) => [Math.round((38 + r * Math.sin(a * Math.PI / 180)) * 10) / 10, Math.round((38 - r * Math.cos(a * Math.PI / 180)) * 10) / 10];
export default {
  id: 'f_clockang', name: '時計の針の角度', tier: 'small', lv: 3, ok: okLen(2, 4),
  gen(ans, R, { K }) {
    return build(K.chars(ans), R, K, R2 => {
      const f = { h: R2.int(1, 12), m: R2.int(0, 29) * 2 }; const a = ang(f);
      if (a < 10 || a > 175) return null;
      return { fig: f, n: a };
    }, [15, 25, 35, 45, 55, 65, 75, 85, 95, 105, 115, 125, 135, 145, 155, 165], 7);
  },
  solve: solveBy(ang),
  hints: (d, ans) => ['長針は1分で6度、短針は1時間で30度（1分で0.5度）進む。', '12の位置から、それぞれの針の角度を出して、差をとる。180度より大きければ360度から引く。', `最初の図の答えは「${[...ans][0]}」。`],
  view: (d, h) => wrap(note('各時計の、短針と長針がつくる小さいほうの角の大きさ（度）を求め、表で字にして①から順に読む') +
    board(d.figs.map(f => {
      let s = `<circle cx="38" cy="38" r="33" fill="none" stroke="currentColor" stroke-width="1.4"/>`;
      for (let i = 0; i < 12; i++) { const [x1, y1] = pol(i * 30, 29), [x2, y2] = pol(i * 30, 33); s += line(x1, y1, x2, y2, i % 3 === 0 ? 1.6 : 0.8); }
      const [hx, hy] = pol((f.h % 12) * 30 + f.m * 0.5, 17), [mx, my] = pol(f.m * 6, 27);
      s += line(38, 38, hx, hy, 3, 'stroke-linecap="round"') + line(38, 38, mx, my, 1.6, 'stroke-linecap="round"') + `<circle cx="38" cy="38" r="2" fill="currentColor"/>`;
      return svg(76, 76, s) + cap(`${f.h}時${f.m}分`);
    }), CW.s) + legend(d.key, h, '°'))
};
