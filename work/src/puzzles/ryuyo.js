// 決まりの流用：上の見本で見つけた変え方を、形のちがう暗号（輪になった字）に使う。輪は★から時計回りに読む
import { okLen } from './_util.js';
import { TOYS } from '../ui/toy.js';
// 五十音（data/tables_kana.json の gojuon と同じ並び）。輪の字を1字ずつずらす計算に使う
const GJ = [...'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん'];
const shiftC = (c, k) => { const i = GJ.indexOf(c); return i < 0 ? c : GJ[((i + k) % GJ.length + GJ.length) % GJ.length]; };
export default {
  id: 'ryuyo', name: '決まりの流用', tier: 'small', ok: okLen(3, 5),
  gen(ans, R, { K, dict }) { const k = R.int(1, 6); const ex = R.pick(dict.list.filter(e => e.kana !== ans && e.len <= 4)).kana; const ringC = K.chars(K.shift(ans, k)); const start = R.int(0, ringC.length - 1); const ring = ringC.slice(ringC.length - start).concat(ringC.slice(0, ringC.length - start)); return { ex: [ex, K.shift(ex, k)], ring, star: start % ringC.length, k }; },
  solve: (d, { K }) => { const out = new Set(); for (let k = 1; k < 46; k++) if (K.shift(d.ex[0], k) === d.ex[1]) { const L = d.ring.length; const seq = [...Array(L).keys()].map(i => d.ring[(d.star + i) % L]).join(''); out.add(K.shift(seq, -k)); } return [...out]; },
  hints: () => ['見本の左と右は、五十音で同じだけずれている。', '輪の字は★の字から時計回りに読み、見本と同じだけ逆にずらす。', '戻した字を、★から順に読む。'],
  view: (d, h) => { const L = d.ring.length; return `<div class="memo">${h.esc(d.ex[0])} → ${h.esc(d.ex[1])}</div><div data-toybox data-k="0"><div class="ring" style="--n:${L}">${d.ring.map((c, i) => `<span style="--i:${i}">${i === d.star ? '★' : ''}<b class="ry-c" data-o="${h.esc(c)}" style="font-weight:inherit">${h.esc(c)}</b></span>`).join('')}</div>`
    + `<div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:6px 0"><button type="button" data-toy="ryuyo_shift" data-d="-1" style="min-width:96px;min-height:44px;border:1.5px solid var(--ink);border-radius:8px;background:var(--box);font:inherit;cursor:pointer;color:inherit">◀ −1</button><button type="button" data-toy="ryuyo_shift" data-d="1" style="min-width:96px;min-height:44px;border:1.5px solid var(--ink);border-radius:8px;background:var(--box);font:inherit;cursor:pointer;color:inherit">＋1 ▶</button><button type="button" data-toy="ryuyo_reset" style="min-width:96px;min-height:44px;border:1.5px solid var(--ink);border-radius:8px;background:var(--box);font:inherit;cursor:pointer;color:inherit">もどす</button></div>`
    + `<p class="small" style="text-align:center;margin:0">輪の字のずらし：<span class="ry-k">0</span></p></div><p class="rule">見本と同じずれ方で、輪の字を★から順に読みかえる。＋1・−1で輪の字を1字ずつずらして見られる</p>`; }
};
// 輪の字を、五十音で k 字ずらした形にする（★の位置は変えない）
const setRing = (box, k) => {
  box.dataset.k = k;
  box.querySelectorAll('.ry-c').forEach(b => { b.textContent = shiftC(b.dataset.o, k); });
  const out = box.querySelector('.ry-k'); if (out) out.textContent = (k > 0 ? '+' : '') + k;
};
TOYS.ryuyo_shift = el => { const box = el.closest('[data-toybox]'); if (box) setRing(box, (+box.dataset.k || 0) + (+el.dataset.d)); };
TOYS.ryuyo_reset = el => { const box = el.closest('[data-toybox]'); if (box) setRing(box, 0); };
