// 解き直し：一度出た答えを、別の決まりでもう一度読む。字ごとに、ついている数だけ五十音で戻す
import { okLen } from './_util.js';
import { TOYS } from '../ui/toy.js';
// 五十音（tables_kana.json の gojuon と同じ並び）。押すたびに、その字を1つ前へ戻す。右下の数まで押すと、また元の字にもどる
const GOJU = 'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん';
TOYS.toki_back = el => {
  const k = +el.dataset.k, n = ((+el.dataset.n || 0) + 1) % (k + 1); el.dataset.n = n;
  const L = GOJU.length, i = GOJU.indexOf(el.dataset.c); el.firstChild.textContent = GOJU[((i - n) % L + L) % L];
};
export default {
  id: 'toki', name: '解き直し', tier: 'small', ok: okLen(3, 5),
  gen(ans, R, { K }) { const ks = K.chars(ans).map(() => R.int(1, 4)); const shown = K.chars(ans).map((c, i) => K.shift(c, ks[i])); return { shown, ks }; },
  solve: (d, { K }) => [d.shown.map((c, i) => K.shift(c, -d.ks[i])).join('')],
  hints: () => ['この言葉は、さっきの答えに見えるが、まだ途中。', '字の右下の数だけ、五十音で前へ戻す（「あ」の前は「ん」）。', '戻した字を左から読む。'],
  view: (d, h) => `<style>.tkt{width:44px;height:44px;min-width:44px;min-height:44px;font:inherit;color:inherit;cursor:pointer}</style><p class="small">「これが答え……？」</p><div class="tiles" data-g="${GOJU}">${d.shown.map((c, i) => `<button type="button" class="tile tkt" data-toy="toki_back" data-c="${h.esc(c)}" data-k="${d.ks[i]}" data-n="0">${h.esc(c)}<sub>${d.ks[i]}</sub></button>`).join('')}</div><p class="rule">字を押すと1つ前の五十音へ戻る（右下の数まで押すと元にもどる）。数だけ戻して、左から読む</p>`
};
