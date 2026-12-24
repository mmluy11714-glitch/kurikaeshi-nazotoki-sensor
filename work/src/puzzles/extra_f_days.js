// 日付の引っかけ：日数のかぞえ方（はじめの日をふくむ）や、カレンダーの何番めの曜日。2月は28日まである年として数える
import { okLen, build, solveBy, svg, tx, board, legend, note, cap, wrap, CW } from './extra_f_util.js';
const DM = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31], WD = '日月火水木金土';
const doy = (m, d) => DM.slice(0, m - 1).reduce((a, b) => a + b, 0) + d;
const calc = f => {
  if (f.v === 0) return doy(f.m2, f.d2) - doy(f.m1, f.d1) + 1;
  // 1日が f.w 曜日の月で、第 k の g 曜日の日にち
  let c = 0; for (let d = 1; d <= f.len; d++) if ((f.w + d - 1) % 7 === f.g && ++c === f.k) return d;
  return null;
};
const card = (x, y, w, t1, t2) => `<rect x="${x}" y="${y}" width="${w}" height="34" rx="5" fill="#d9772b" fill-opacity=".18" stroke="currentColor" stroke-width="1"/>${tx(x + w / 2, y + 15, t1, 11)}${tx(x + w / 2, y + 29, t2, 11)}`;
export default {
  id: 'f_days', name: '日付の引っかけ', tier: 'small', lv: 2, ok: okLen(2, 3),
  gen(ans, R, { K }) {
    return build(K.chars(ans), R, K, R2 => {
      if (R2() < 0.6) {
        const m1 = R2.int(1, 11), d1 = R2.int(DM[m1 - 1] - 9, DM[m1 - 1]), m2 = m1 + 1, d2 = R2.int(1, 12);
        const f = { v: 0, m1, d1, m2, d2 }; return { fig: f, n: calc(f) };
      }
      const len = R2.pick([30, 31]), w = R2.int(0, 6), g = R2.int(0, 6), k = R2.int(2, 4);
      const f = { v: 1, len, w, g, k }; const n = calc(f); return n ? { fig: f, n } : null;
    }, [5, 6, 8, 9, 10, 11, 12, 13, 15, 16, 17, 18, 19, 20, 21, 22, 23], 8);
  },
  solve: solveBy(calc),
  hints: (d, ans) => ['日数を数えるとき、はじめの日もふくめるかに気をつける。', '日づけの引き算の答えに1をたす。曜日は7日ごとにくり返す。', `最初の図の答えは「${[...ans][0]}」。`],
  view: (d, h) => wrap(note('各図の答えを日数・日にちで出し、表で字にして①から順に読む') +
    board(d.figs.map(f => f.v === 0
      ? svg(104, 50, card(4, 8, 40, `${f.m1}月`, `${f.d1}日`) + tx(52, 29, '→', 12) + card(60, 8, 40, `${f.m2}月`, `${f.d2}日`)) + cap('はじめの日と終わりの日をふくめて、何日間？')
      : svg(104, 50, card(6, 8, 92, `${f.len}日まである月`, `1日は${WD[f.w]}曜日`)) + cap(`この月の第${f.k}${WD[f.g]}曜日は、何日？`)), CW.m) + legend(d.key, h))
};
