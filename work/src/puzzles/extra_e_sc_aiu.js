// 一枚絵の探索（名前の順）：字の付いた物を、名前のあいうえお順（または逆）に並べて読む。字のない物は景色
import { okLen, pool, place, wrap, rule, len, badge } from './extra_e_util.js';
import { TOYS } from '../ui/toy.js';
const cmp = (a, b) => (a.n < b.n ? -1 : a.n > b.n ? 1 : 0);
export default {
  id: 'e_sc_aiu', name: '名前の順に読む', tier: 'small', lv: 2, ok: okLen(2, 4),
  gen(ans, R, ctx) {
    const { K } = ctx, A = K.chars(ans), P = R.shuffle(pool(ctx));
    const tg = [], heads = new Set();
    for (const p of P) { const h0 = [...p.n][0]; if (heads.has(h0)) continue; heads.add(h0); tg.push(p); if (tg.length === A.length) break; }
    if (tg.length < A.length) return null;
    const dc = P.filter(p => !tg.includes(p)).slice(0, R.int(3, 5));
    const rev = false; // 逆順（わ→あ）は日本語の感覚に合わないので出さない
    const sorted = tg.slice().sort(cmp); if (rev) sorted.reverse();
    const tag = new Map(sorted.map((p, k) => [p.n, A[k]]));
    const items = place(R, [...tg.map(p => ({ e: p.e, n: p.n, c: tag.get(p.n) })), ...dc.map(p => ({ e: p.e, n: p.n, c: '' }))], 3, 6);
    return { rev, items };
  },
  solve(d) {
    const t = d.items.filter(i => i.c).sort(cmp); if (d.rev) t.reverse();
    return t.length ? [t.map(i => i.c).join('')] : [];
  },
  hints: (d, ans) => ['字が付いているのは一部の物だけ。字のない物は景色。', '字のある物の名前をひらがなで考えて、あいうえお順に並べ直す。', `並べた順に字を読む。最初の字は「${[...ans][0]}」。`],
  view: (d, h) => {
    // 物は押せるボタン。押すと下の列に、押した順で並ぶ（もう一度押した列の札で外せる）。並べ替えは紙の代わり
    const cw = 52, ch = 50, rows = 3, cols = 6;
    const body = d.items.map(i => `<button type="button" data-toy="sc_aiu_pick" data-e="${h.esc(i.e)}" data-c="${h.esc(i.c)}" aria-label="この物を下の列に並べる" style="position:absolute;left:${i.col * cw + i.dx}px;top:${i.row * ch + i.dy}px;width:${cw}px;height:${ch}px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;padding:0;border:0;background:transparent;cursor:pointer;color:inherit;font:inherit"><span style="font-size:27px;line-height:29px;pointer-events:none">${h.esc(i.e)}</span>${i.c ? badge(h.esc(i.c)) : '<span style="height:18px"></span>'}</button>`).join('');
    return wrap(rule((d.rev ? '字のある物を、名前が<b>あいうえお順で後ろ</b>の物から順に（「わ」の方から「あ」の方へ）読む' : '字のある物を、名前が<b>あいうえお順で前</b>の物から順に（「あ」の方から「わ」の方へ）読む') + '。物を押すと、下の列に押した順で並ぶ（列の物を押すと外れる）')
      + `<div data-toybox><div style="position:relative;width:${cols * cw}px;height:${rows * ch}px;max-width:100%;margin:4px auto;border:1px solid var(--line,#999);border-radius:8px;background:var(--soft)">${body}</div>`
      + `<div class="sa-row" style="display:flex;flex-wrap:wrap;gap:4px;min-height:44px;margin:4px 0;padding:4px;border:1.5px dashed var(--line,#888);border-radius:8px"></div>`
      + `<div style="text-align:center"><button type="button" data-toy="sc_aiu_clear" style="min-width:110px;min-height:44px;border:1.5px solid var(--ink);border-radius:8px;background:var(--box);font:inherit;cursor:pointer;color:inherit">並べ直す</button></div></div>`);
  }
};
// 物を押すと、下の列の終わりに並ぶ（字がなければ字のない札）。列の札を押すと外れる
TOYS.sc_aiu_pick = el => {
  const box = el.closest('[data-toybox]'), row = box && box.querySelector('.sa-row'); if (!row) return;
  const b = document.createElement('button');
  b.type = 'button'; b.dataset.toy = 'sc_aiu_back'; b.setAttribute('aria-label', 'この札を外す');
  b.style.cssText = 'min-width:44px;min-height:44px;padding:2px 4px;border:1.5px solid var(--ink);border-radius:8px;background:var(--box);font:inherit;font-size:20px;cursor:pointer;color:inherit;display:flex;flex-direction:column;align-items:center;justify-content:center';
  b.textContent = el.dataset.e;
  if (el.dataset.c) { const s = document.createElement('small'); s.textContent = el.dataset.c; s.style.cssText = 'font-size:11px;line-height:1'; b.appendChild(s); }
  row.appendChild(b);
};
TOYS.sc_aiu_back = el => el.remove();
TOYS.sc_aiu_clear = el => { const box = el.closest('[data-toybox]'), row = box && box.querySelector('.sa-row'); if (row) row.textContent = ''; };
