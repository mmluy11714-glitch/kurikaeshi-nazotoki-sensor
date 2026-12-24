// 順路の札：場所の絵に付いた字を、手帳に書かれた順路の絵の順に読む（遊園地・図書館・客船・喫茶・温室…どの舞台でも）
import { okLen, place, wrap, rule, decoy, badge } from './extra_e_util.js';
import { TOYS } from '../ui/toy.js';
const THEMES = [
  { t: 'スタンプラリー', s: ['🎠', '🎡', '🎢', '🎪', '🎯', '🎈', '🎁', '🍭'] },
  { t: '館内ツアー', s: ['📚', '📖', '📰', '🔍', '🪑', '🕯️', '✏️', '🔑'] },
  { t: '船内めぐり', s: ['⚓', '🚢', '🧭', '🔔', '🍽️', '🎣', '🌊', '🏊'] },
  { t: 'おみせめぐり', s: ['☕', '🍰', '🥐', '🍵', '🧁', '🍞', '🍪', '🥛'] },
  { t: '花めぐり', s: ['🌵', '🌷', '🌻', '🌴', '🌿', '🍀', '🦋', '🐝'] }
];
export default {
  id: 'e_rally', name: '順路の札', tier: 'small', lv: 1, ok: okLen(2, 4),
  gen(ans, R, { K }) {
    const A = K.chars(ans), th = R.pick(THEMES), es = R.shuffle(th.s);
    const order = es.slice(0, A.length);
    const items = place(R, es.map((e, i) => ({ e, c: i < A.length ? A[i] : decoy(R, K) })), 2, 5);
    return { title: th.t, order, items };
  },
  solve(d) {
    const m = new Map(d.items.map(i => [i.e, i.c])), out = d.order.map(e => m.get(e));
    return out.every(Boolean) && new Set(d.items.map(i => i.e)).size === d.items.length ? [out.join('')] : [];
  },
  hints: (d, ans) => ['場所の絵ごとに、字が1つ付いている。手帳に書かれた順路の絵の順に回る。', '順路の1つめの絵を探して、その字を読む。', `最初の字は「${[...ans][0]}」。`],
  view: (d, h) => {
    // 場所は押せるボタン。押すと下の列に、回った順で字が並ぶ（列の札を押すと外れる）。回る順を書きとめる紙
    const cw = 62, ch = 62, rows = 2, cols = 5;
    const body = d.items.map(i => `<button type="button" data-toy="rally_visit" data-e="${h.esc(i.e)}" data-c="${h.esc(i.c)}" aria-label="この場所に回る" style="position:absolute;left:${i.col * cw + i.dx}px;top:${i.row * ch + i.dy}px;width:${cw}px;height:${ch}px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;padding:0;border:0;background:transparent;cursor:pointer;color:inherit;font:inherit"><span style="font-size:32px;line-height:34px;pointer-events:none">${h.esc(i.e)}</span>${i.c ? badge(h.esc(i.c)) : '<span style="height:18px"></span>'}</button>`).join('');
    return wrap(`<div style="text-align:center;font-size:12px;color:var(--sub,#666)">${h.esc(d.title)}</div>`
      + rule(`手帳の順路：${d.order.map(e => `<span style="font-size:24px">${h.esc(e)}</span>`).join(' → ')}`) + rule('順路どおりに回ったとき、場所の字を順に読む。場所を押すと、下に回った順で字が並ぶ（並んだ札を押すと外れる）')
      + `<div data-toybox><div style="position:relative;width:${cols * cw}px;height:${rows * ch}px;max-width:100%;margin:4px auto;border:1px solid var(--line,#999);border-radius:8px;background:var(--soft)">${body}</div>`
      + `<div class="rl-row" style="display:flex;flex-wrap:wrap;gap:4px;min-height:44px;margin:4px 0;padding:4px;border:1.5px dashed var(--line,#888);border-radius:8px"></div>`
      + `<div style="text-align:center"><button type="button" data-toy="rally_clear" style="min-width:110px;min-height:44px;border:1.5px solid var(--ink);border-radius:8px;background:var(--box);font:inherit;cursor:pointer;color:inherit">並べ直す</button></div></div>`);
  }
};
// 場所を押すと、下の列の終わりに回った順で並ぶ。列の札を押すと外れる。判定には使わない
TOYS.rally_visit = el => {
  const box = el.closest('[data-toybox]'), row = box && box.querySelector('.rl-row'); if (!row) return;
  const b = document.createElement('button');
  b.type = 'button'; b.dataset.toy = 'rally_back'; b.setAttribute('aria-label', 'この札を外す');
  b.style.cssText = 'min-width:44px;min-height:44px;padding:2px 4px;border:1.5px solid var(--ink);border-radius:8px;background:var(--box);font:inherit;font-size:20px;cursor:pointer;color:inherit;display:flex;flex-direction:column;align-items:center;justify-content:center';
  b.textContent = el.dataset.e;
  if (el.dataset.c) { const s = document.createElement('small'); s.textContent = el.dataset.c; s.style.cssText = 'font-size:11px;line-height:1'; b.appendChild(s); }
  row.appendChild(b);
};
TOYS.rally_back = el => el.remove();
TOYS.rally_clear = el => { const box = el.closest('[data-toybox]'), row = box && box.querySelector('.rl-row'); if (row) row.textContent = ''; };
