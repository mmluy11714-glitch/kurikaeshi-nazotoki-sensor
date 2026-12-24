// 画数（知識を使う謎）：漢数字の画数を数え、五十音の番号にする
import { okLen } from './_util.js';
const KS = { 一: 1, 二: 2, 三: 3, 四: 5, 五: 4, 六: 4, 七: 2, 八: 2, 九: 2, 十: 2, 百: 6, 千: 3 };
export default {
  id: 'kakusu', name: '画数', tier: 'small', knowledge: true, ok: okLen(3, 5),
  gen(ans, R, { K }) { const ks = Object.keys(KS); const rows = []; for (const c of K.chars(ans)) { const n = K.gi(c) + 1; let s = null; for (let t = 0; t < 400 && !s; t++) { const a = R.shuffle(ks).slice(0, R.int(2, 6)); if (a.reduce((x, k) => x + KS[k], 0) === n) s = a; } if (!s) return null; rows.push(s); } return { rows }; },
  solve: (d, { K }) => [d.rows.map(r => K.G[r.reduce((x, k) => x + KS[k], 0) - 1]).join('')],
  hints: () => ['漢字の画数を数える。', '1行の画数を全部足す。', '合計を五十音の番号（あ=1…）として字にする。'],
  view: (d, h) => `<div class="pairs">${d.rows.map(r => `<div style="font-size:24px">${r.join('')}</div>`).join('')}</div><p class="rule">各行の漢字の画数を合計し、五十音の番号の字を、行の順に読む</p>`
};
