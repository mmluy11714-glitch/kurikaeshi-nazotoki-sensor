// 既読：やりとりの吹き出しのうち、「既読」が付いた吹き出しの字だけを上から読む
import { okLen } from './_util.js';
export default {
  id: 'kidoku', name: '既読', tier: 'small', ok: okLen(3, 5),
  gen(ans, R, { K }) { const s = K.chars(ans).map(c => ({ c, read: true })); for (let k = 0; k < R.int(3, 5); k++) s.splice(R.int(0, s.length), 0, { c: R.pick(K.G), read: false }); return { s: s.map((x, i) => ({ ...x, me: R() < 0.5 })) }; },
  solve: d => [d.s.filter(x => x.read).map(x => x.c).join('')],
  hints: () => ['吹き出しの横の小さな文字を見よう。', '「既読」が付いた吹き出しだけを使う。', '上から順に読む。'],
  view: (d, h) => `<p class="small" style="font-size:13px;margin:2px 0 4px">「既読」が付いた吹き出しの字だけを、上から順に読む。</p><div class="chat">${d.s.map(x => `<div class="bub${x.me ? ' me' : ''}"><span>${h.esc(x.c)}</span>${x.read ? '<small>既読</small>' : ''}</div>`).join('')}</div>`
};
