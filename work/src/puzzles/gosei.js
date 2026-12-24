// 決まりの合成：「〇の付いた字だけ拾う」と「1つ後ろの字にする」の2つの決まりを、両方使う
import { okLen } from './_util.js';
export default {
  id: 'gosei', name: '決まりの合成', tier: 'small', ok: okLen(3, 5),
  gen(ans, R, { K }) { const k = R.pick([1, -1]); const s = K.chars(ans).map(c => ({ c: K.shift(c, -k), o: true })); for (let i = 0; i < R.int(3, 5); i++) s.splice(R.int(0, s.length), 0, { c: R.pick(K.G), o: false }); return { s, k }; },
  solve: (d, { K }) => [d.s.filter(x => x.o).map(x => K.shift(x.c, d.k)).join('')],
  hints: d => ['決まりは2つある。下の見本カードを両方見よう。', `〇の付いた字だけを拾い、拾った字を五十音で1つ${d.k > 0 ? '後ろ' : '前'}の字にする。`, '左から順に読む。'],
  view: (d, h) => `<p class="small" style="font-size:13px;margin:2px 0 4px">〇の字だけを拾い、決まり2のとおりに変えて、左から順に読む。</p><div class="tiles">${d.s.map(x => `<span class="tile${x.o ? ' circ' : ''}">${h.esc(x.c)}</span>`).join('')}</div>${h.share(0) ? `<div class="chips"><span class="chip sm">決まり1：〇だけ</span><span class="chip sm">決まり2：${d.k > 0 ? 'あ→い' : 'い→あ'}</span></div>` : h.other()}`
};
