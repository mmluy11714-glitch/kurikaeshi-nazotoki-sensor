// 縮尺：地図の上の長さを、縮尺で本当の距離にする。距離の数だけ並びの字を数える
import { okLen } from './_util.js';
export default {
  id: 'scale', name: '縮尺', tier: 'small', ok: okLen(3, 5),
  gen(ans, R, { K }) { const k = R.pick([2, 3, 5]); const A = K.chars(ans); const list = R.shuffle(K.G).slice(0, 30); const cms = R.shuffle([...Array(Math.floor(30 / k)).keys()].map(x => x + 1)).slice(0, A.length); if (cms.length < A.length) return null; const rows = A.map((c, q) => { list[cms[q] * k - 1] = c; return { cm: cms[q] }; }); return { k, list, rows }; },
  solve: d => [d.rows.map(r => d.list[r.cm * d.k - 1]).join('')],
  hints: d => [`縮尺は「地図の1cm＝本当の${d.k}km」。`, '地図の長さに縮尺の数をかけると、本当の距離になる。', '距離の数だけ、下の並びを左から数えた字を読む。'],
  view: (d, h) => `<p class="q">縮尺　1cm ＝ ${d.k}km</p><p class="rule">各道の本当の距離（km）の番目の字を、道の順に読む</p><div class="pairs">${d.rows.map((r, i) => `<div>${i + 1}つめの道：地図の上で ${r.cm}cm</div>`).join('')}</div>${h.share(0) ? `<div class="chips">${d.list.map((c, i) => `<span class="chip sm">${i + 1}${h.esc(c)}</span>`).join('')}</div>` : h.other()}`
};
