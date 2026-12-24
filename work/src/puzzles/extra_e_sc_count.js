// 一枚絵の探索（数えて拾う）：指定された物の個数が、字の列の何番めかを決める
import { okLen, pool, place, wrap, rule, badge, note, NUM } from './extra_e_util.js';
import { TOYS } from '../ui/toy.js';
// 数えた物を押すと、色で印がつく・消える（紙の代わり）
TOYS.sc_count_pick = el => { const on = el.dataset.off !== '1'; el.dataset.off = on ? '1' : '0'; el.style.background = on ? 'rgba(232,160,32,.35)' : 'transparent'; };
export default {
  id: 'e_sc_count', name: '数えて拾う', tier: 'small', lv: 1, ok: okLen(2, 4),
  gen(ans, R, ctx) {
    const { K } = ctx, A = K.chars(ans), P = R.shuffle(pool(ctx));
    const set = [...new Set(A)], M = 4;
    const strip = R.shuffle(set.concat(R.shuffle(K.G.filter(c => !set.includes(c))).slice(0, M - set.length)));
    const cnt = c => strip.indexOf(c) + 1;
    const order = A.map((c, i) => P[i].e);
    const decoyKinds = P.slice(A.length, A.length + R.int(1, 2));
    const counts = [...A.map(cnt), ...decoyKinds.map(() => R.int(1, 3))];
    const total = counts.reduce((a, b) => a + b, 0); if (total > 20) return null;
    const flat = [];
    [...order, ...decoyKinds.map(p => p.e)].forEach((e, k) => { for (let j = 0; j < counts[k]; j++) flat.push({ e, c: '' }); });
    return { strip, order, items: place(R, R.shuffle(flat), 3, 7) };
  },
  solve(d) {
    const out = [];
    for (const e of d.order) { const n = d.items.filter(i => i.e === e).length; const c = d.strip[n - 1]; if (!c) return []; out.push(c); }
    return [out.join('')];
  },
  hints: (d, ans) => ['下の順に並んだ物が、絵の中にいくつあるかを数える。', '個数が、字の並びの「何番め」かになる。', `最初の物の個数で字を選ぶと「${[...ans][0]}」。`],
  view: (d, h) => wrap(`<div style="position:relative;width:308px;height:138px;margin:4px auto;border:1px solid var(--line,#999);border-radius:8px;background:var(--soft)">${d.items.map(i => `<button type="button" data-toy="sc_count_pick" data-off="0" aria-label="数えた物に印をつける・消す" style="position:absolute;left:${i.col * 44 + i.dx}px;top:${i.row * 46 + i.dy}px;width:44px;height:46px;display:flex;align-items:center;justify-content:center;font-size:26px;padding:0;border:0;color:inherit;cursor:pointer">${h.esc(i.e)}</button>`).join('')}</div>` +
    `<div style="display:flex;gap:6px;justify-content:center;margin:2px 0">${d.strip.map((c, i) => `<span style="display:inline-flex;align-items:center;gap:2px;font-size:15px"><span class="small">${NUM[i]}</span>${badge(h.esc(c), 26)}</span>`).join('')}</div>` +
    rule(`数える順：${d.order.map(e => `<span style="font-size:20px">${h.esc(e)}</span>`).join(' → ')}　（その個数＝字の並びの何番めか）`))
};
