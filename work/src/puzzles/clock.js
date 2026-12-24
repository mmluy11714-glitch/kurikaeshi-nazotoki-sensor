// 時計：大きな文字盤には12の字。小さな時計の針がさす位置を文字盤に当てはめ、時計の順に読む
import { TOYS } from '../ui/toy.js';
const XY = (k, r) => { const a = (k / 12) * Math.PI * 2 - Math.PI / 2; return [50 + r * Math.cos(a), 50 + r * Math.sin(a)]; };
export default {
  id: 'clock', name: '時計', tier: 'small',
  ok: (w, { K }) => K.chars(w).length >= 3 && K.chars(w).length <= 5 && new Set(K.chars(w)).size <= 12,
  gen(ans, R, { K }) {
    const A = K.chars(ans), set = [...new Set(A)];
    const ring = R.shuffle(set.concat(R.shuffle(K.G.filter(c => !set.includes(c))).slice(0, 12 - set.length)));
    return { ring, hands: A.map(c => ring.indexOf(c)) };
  },
  solve: d => [d.hands.map(k => d.ring[k]).join('')],
  hints: () => ['小さな時計には数字がない。針の向きだけが手がかり。', '針がさす向きを、大きな文字盤の同じ向きの字に当てはめる。', '小さな時計の順に読む。'],
  view: (d, h) => {
    // 文字盤の字は押せるボタン。押すと中心から線が引かれ、小さな時計の針と見くらべられる（もう一度で消える）
    const ray = k => { const [x, y] = XY(k, 31); return `<line class="ck-ray" data-k="${k}" x1="50" y1="50" x2="${x}" y2="${y}" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" style="display:none"/>`; };
    const dial = `<div data-toybox class="ck-dial" style="position:relative;width:240px;max-width:100%;aspect-ratio:1;margin:4px auto 8px"><svg viewBox="0 0 100 100" aria-label="文字盤" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none"><image href="assets/art/puzzle/clockface.webp" x="0" y="0" width="100" height="100"/>${[...Array(60).keys()].map(t => { const an = t / 60 * Math.PI * 2, r1 = t % 5 ? 39.2 : 37.8, r2 = 40.6; return `<line x1="${50 + r1 * Math.cos(an)}" y1="${50 + r1 * Math.sin(an)}" x2="${50 + r2 * Math.cos(an)}" y2="${50 + r2 * Math.sin(an)}" stroke="#8b6a2f" stroke-width="${t % 5 ? .4 : .9}"/>`; }).join('')}${d.ring.map((c, k) => ray(k)).join('')}<circle cx="50" cy="50" r="2" fill="currentColor"/></svg>${d.ring.map((c, k) => { const [x, y] = XY(k, 31); return `<button type="button" data-toy="clock_ray" data-k="${k}" aria-pressed="false" aria-label="${k + 1}番目の字に線を引く" style="position:absolute;left:${x}%;top:${y}%;transform:translate(-50%,-50%);width:44px;height:44px;padding:0;border:0;border-radius:50%;background:none;font:inherit;font-size:14px;color:inherit;cursor:pointer">${h.esc(c)}</button>`; }).join('')}</div>`;
    const small = k => { const [x, y] = XY(k, 30); return `<svg class="mini" viewBox="0 0 100 100" aria-hidden="true"><image href="assets/art/puzzle/clockface.webp" x="0" y="0" width="100" height="100"/><line x1="50" y1="50" x2="${x}" y2="${y}" stroke="#3a2a14" stroke-width="6" stroke-linecap="round"/><circle cx="50" cy="50" r="5" fill="#7a2a1a"/></svg>`; };
    return `<p class="small" style="font-size:13px;margin:2px 0 4px">小さな時計の針がさす字を、小さな時計の番号（1・2・3…）の順に読む。文字盤の字を押すと中心から線が引ける（もう一度で消える）。</p>${h.share(0) ? dial : h.other()}<div class="minis">${d.hands.map((k, i) => `<span><small>${i + 1}</small>${h.share(i + 1) || h.n === 1 ? small(k) : '<span class="small">（ほかの人）</span>'}</span>`).join('')}</div>`;
  }
};
// 文字盤の字を押すと、その向きに線を引く（押すたびに出す・消す）。答えの判定には使わない
TOYS.clock_ray = el => {
  const box = el.closest('[data-toybox]'), on = el.getAttribute('aria-pressed') !== 'true';
  el.setAttribute('aria-pressed', on ? 'true' : 'false'); el.style.outline = on ? '2px solid var(--gold,#c90)' : '';
  const ln = box && box.querySelector(`.ck-ray[data-k="${el.dataset.k}"]`); if (ln) ln.style.display = on ? '' : 'none';
};
