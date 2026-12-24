// お会計の合計読み：メニューの値段で注文の合計を出し、「合計→字」の表で字に直す（喫茶・売店・船内の売店など）
import { okLen, pool, KINDS, wrap, rule, chip, badge, NUM, decoy } from './extra_e_util.js';
import { TOYS } from '../ui/toy.js';
// メニューを押すと、かごに1つ足される。合計は、かごの中身から出る（紙の代わりの計算）
TOYS.rc_add = el => { const w = el.closest('.rc-wrap'), cart = JSON.parse(w.dataset.cart); cart[+el.dataset.k]++; w.dataset.cart = JSON.stringify(cart); rcRender(w); };
TOYS.rc_clear = el => { const w = el.closest('.rc-wrap'); w.dataset.cart = JSON.stringify(JSON.parse(w.dataset.cart).map(() => 0)); rcRender(w); };
function rcRender(w) { const P = JSON.parse(w.dataset.p), E = JSON.parse(w.dataset.e), c = JSON.parse(w.dataset.cart); const parts = c.map((n, k) => (n ? E[k] + '×' + n : '')).filter(Boolean); const sum = c.reduce((a, n, k) => a + n * P[k], 0); w.querySelector('.rc-cart').textContent = parts.length ? 'かご：' + parts.join('　') + '　合計 ' + sum + '円' : 'かご：まだ何もない'; }
const PRICES = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 120, 150];
const sumOf = (menu, ord) => ord.reduce((a, [i, q]) => a + (menu[i] ? menu[i].p * q : NaN), 0);
export default {
  id: 'e_receipt', name: 'お会計の合計', tier: 'small', lv: 2, ok: okLen(2, 4),
  gen(ans, R, ctx) {
    const { K } = ctx, A = K.chars(ans), P = R.shuffle(pool(ctx).filter(p => p.k === 'たべもの'));
    const prices = R.shuffle(PRICES).slice(0, 4);
    const menu = prices.map((p, i) => ({ e: P[i].e, p }));
    const byChar = new Map(), used = new Set();
    for (const c of A) {
      if (byChar.has(c)) continue;
      let got = null;
      for (let t = 0; t < 60 && !got; t++) {
        const n = R.int(2, 3), idx = R.shuffle([0, 1, 2, 3]).slice(0, n), ord = idx.map(i => [i, R.int(1, 3)]), s = sumOf(menu, ord);
        if (!used.has(s)) { used.add(s); got = { ord, s }; }
      }
      if (!got) return null; byChar.set(c, got);
    }
    const table = [...byChar].map(([c, g]) => [g.s, c]);
    const chars = new Set(A);
    for (let k = R.int(2, 3), t = 0; k > 0 && t < 80; t++) { const s = R.int(2, 40) * 10; const c = decoy(R, K); if (used.has(s) || chars.has(c)) continue; used.add(s); chars.add(c); table.push([s, c]); k--; }
    return { menu, orders: A.map(c => byChar.get(c).ord), table: R.shuffle(table) };
  },
  solve(d) {
    const m = new Map(d.table.map(([s, c]) => [s, c])); if (m.size !== d.table.length) return [];
    const out = d.orders.map(o => m.get(sumOf(d.menu, o)));
    return out.every(Boolean) ? [out.join('')] : [];
  },
  hints: (d, ans) => ['注文ごとに、メニューの値段をかけ算・足し算して合計を出す。', '合計が、下の「合計→字」の表のどれに当たるか探す。', `1つめの注文の合計は ${sumOf(d.menu, d.orders[0])}円。字は「${[...ans][0]}」。`],
  view: (d, h) => wrap(`<div class="rc-wrap" data-p="${h.esc(JSON.stringify(d.menu.map(m => m.p)))}" data-e="${h.esc(JSON.stringify(d.menu.map(m => m.e)))}" data-cart="${h.esc(JSON.stringify(d.menu.map(() => 0)))}"><div style="display:flex;gap:4px;justify-content:center;flex-wrap:wrap">${d.menu.map((m, k) => `<button type="button" data-toy="rc_add" data-k="${k}" aria-label="${h.esc(m.e)}を1つ足す" style="min-height:44px;min-width:44px;padding:2px 8px;border:1px solid var(--line,#999);border-radius:13px;background:var(--box,#fff);color:inherit;font-size:14px;cursor:pointer"><span style="font-size:20px">${h.esc(m.e)}</span>${m.p}円</button>`).join('')}</div><div class="rc-cart" style="font-size:13px;text-align:center;margin:4px 0;min-height:22px">かご：まだ何もない</div><div style="text-align:center"><button type="button" data-toy="rc_clear" style="min-height:44px;min-width:110px;border:1px solid var(--line,#888);border-radius:8px;background:var(--box,#fff);color:inherit;font-size:13px;cursor:pointer">かごを空にする</button></div></div>` +
    `<div style="margin:5px 0">${d.orders.map((o, i) => `<div style="font-size:14px;line-height:26px">${NUM[i]} ${o.map(([k, q]) => `<span style="font-size:19px">${h.esc(d.menu[k].e)}</span>×${q}`).join('　')}<span class="small">　→ 合計は？</span></div>`).join('')}</div>` +
    `<div style="display:flex;gap:4px;flex-wrap:wrap;justify-content:center">${d.table.map(([s, c]) => chip(`${s}円 → <b>${h.esc(c)}</b>`)).join('')}</div>`)
};
