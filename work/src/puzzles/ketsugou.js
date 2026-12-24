// 結末を合わせる：3つの結末に、それぞれ字の一部だけが残っている。重ね合わせると1つの言葉になる
import { okLen } from './_util.js';
export default {
  id: 'ketsugou', name: '結末を合わせる', tier: 'small', ok: okLen(3, 5),
  gen(ans, R, { K }) { const A = K.chars(ans); const owner = A.map((c, i) => i < 3 ? i : R.int(0, 2)); const parts = [0, 1, 2].map(k => A.map((c, i) => (owner[i] === k ? c : '□')).join('')); return { parts: R.shuffle(parts) }; },
  solve: d => { const L = [...d.parts[0]].length; return [[...Array(L).keys()].map(i => d.parts.map(p => [...p][i]).find(c => c !== '□') || '?').join('')]; },
  hints: () => ['結末は3通りあり、どれにも字の一部しか残っていない。', '同じ位置の字を重ねて、□をうめる。', '重ねてできた言葉が答え。'],
  view: (d, h) => `<p class="rule">3つの結末すべてに当てはまる言葉は？</p><div class="pairs">${d.parts.map((p, i) => h.share(i) ? `<div>結末${'ABC'[i]}：${h.esc(p)}</div>` : '<div class="small">（ほかの人の画面）</div>').join('')}</div>`
};
