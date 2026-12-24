// 点の暗号：■と□の並びが数を表す。見本から読み方を見つけ、五十音の番号を字にする
import { okLen } from './_util.js';
const bits = n => n.toString(2).padStart(6, '0');
export default {
  id: 'dotcode', name: '点の暗号', tier: 'small', ok: okLen(3, 5),
  gen: (ans, R, { K }) => ({ codes: K.chars(ans).map(c => bits(K.gi(c) + 1)), ex: [[1, bits(1)], [2, bits(2)], [5, bits(5)]] }),
  solve: (d, { K }) => [d.codes.map(b => K.G[parseInt(b, 2) - 1] || '?').join('')],
  hints: () => ['見本の■と□を見比べよう。右の端が1、その左が2、その左が4……。', '■の場所の数を足すと数になる（2進法）。', '数を五十音の番号（あ=1、い=2…ん=46）として字にする。'],
  view: (d, h) => `<div class="dots">${d.codes.map(b => `<span>${[...b].map(x => (x === '1' ? '■' : '□')).join('')}</span>`).join('')}</div>${h.share(0) ? `<div class="memo">${d.ex.map(([n, b]) => `${[...b].map(x => (x === '1' ? '■' : '□')).join('')}＝${n}`).join('　')}　あ=1 い=2 …</div>` : h.other()}<p class="rule">■と□の並びを数にして、その番目の字を、左から読む</p>`
};
