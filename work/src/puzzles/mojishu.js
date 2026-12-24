// 文字の種類：ひらがな・カタカナ・英字がまざった列から、ひらがなだけを読む
import { okLen } from './_util.js';
const KATA = c => String.fromCharCode(c.charCodeAt(0) + 0x60);
export default {
  id: 'mojishu', name: '文字の種類', tier: 'small', ok: okLen(3, 5),
  gen(ans, R, { K }) { const s = K.chars(ans).map(c => ({ c, h: true })); for (let k = 0; k < R.int(4, 6); k++) s.splice(R.int(0, s.length), 0, { c: R() < 0.6 ? KATA(R.pick(K.G)) : R.pick('ABCDEFGHKMNPRSTUWXYZ'.split('')), h: false }); return { s }; },
  solve: d => [d.s.filter(x => /[ぁ-ん]/.test(x.c)).map(x => x.c).join('')],
  hints: () => ['ひらがな・カタカナ・漢字のうち、どれを読むのかを考える。', 'ひらがなだけを使う。', '左から順に読む。'],
  view: (d, h) => `<p class="rule">字の種類がまざっている。一種類の字だけを、左から読む。</p><div class="tiles">${d.s.map(x => `<span class="tile">${h.esc(x.c)}</span>`).join('')}</div>`
};
