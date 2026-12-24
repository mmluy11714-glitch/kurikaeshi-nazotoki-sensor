// 時系列：出来事のカードを、手がかりから起きた順に並べる。並べた順にカードの字を読む
import { okDistinct } from './_util.js';
import { TOYS } from '../ui/toy.js';
// 出来事を押すと下の列に並ぶ（押した順）。下の列の札を押すと戻る
TOYS.jk_card = el => { const w = el.closest('.jk-wrap'); const line = w.querySelector('.jk-line'), pool = w.querySelector('.jk-pool'); (el.parentNode === line ? pool : line).appendChild(el); };
const EV = ['家を出た', '雨が降った', '電話が鳴った', '店に寄った', '駅に着いた', '時計が止まった', '手紙が届いた'];
export default {
  id: 'jikei', name: '時系列', tier: 'small', ok: (w, ctx) => okDistinct(w, ctx) && ctx.K.chars(w).length >= 3 && ctx.K.chars(w).length <= 5,
  gen(ans, R, { K }) { const A = K.chars(ans), ev = R.shuffle(EV).slice(0, A.length); const cards = A.map((c, i) => ({ c, e: ev[i] })); const clues = R.shuffle(A.slice(1).map((c, i) => [ev[i], ev[i + 1]])); return { cards: R.shuffle(cards), clues }; },
  solve(d) {
    const nxt = {}, has = new Set(); d.clues.forEach(([a, b]) => { nxt[a] = b; has.add(b); });
    let cur = d.cards.find(c => !has.has(c.e)); const out = []; const seen = new Set();
    while (cur && !seen.has(cur.e)) { seen.add(cur.e); out.push(cur.c); cur = d.cards.find(c => c.e === nxt[cur.e]); }
    return out.length === d.cards.length ? [out.join('')] : [];
  },
  hints: () => ['手がかりは「Aのすぐあとに、Bが起きた」。', 'つなげると、最初から最後まで1本の順番になる。', '並べた順に、カードの字を読む。'],
  view: (d, h) => `<div class="jk-wrap"><div class="chips jk-pool">${d.cards.map(c => `<button type="button" data-toy="jk_card" class="chip sm" style="cursor:pointer;color:inherit;font:inherit;min-height:44px">${h.esc(c.c)}：${h.esc(c.e)}</button>`).join('')}</div><div class="chips jk-line" style="min-height:44px;margin:6px 0;border:1px dashed var(--line,#999);border-radius:8px;padding:4px;box-sizing:border-box"></div></div><p class="small">出来事を、起きた順に並べて、カードの字を順に読む。</p><ul class="conds">${d.clues.map(([a, b], i) => h.share(i) ? `<li>「${h.esc(a)}」のすぐあとに「${h.esc(b)}」</li>` : '<li class="small">（ほかの人の画面）</li>').join('')}</ul>`
};
