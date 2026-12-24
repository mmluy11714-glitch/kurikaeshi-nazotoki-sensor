// 一枚絵の探索（持ち主）：3人の持ち物の中から、指定された人の物だけを、決まった順に読む
import { okLen, pool, badge, wrap, rule, len, decoy } from './extra_e_util.js';
import { TOYS } from '../ui/toy.js';
// 持ち主の箱を押すと選ばれ、ほかの箱が薄くなる（選ぶ・消す。紙の代わり）
TOYS.own_pick = el => { const w = el.closest('.eo-wrap'); const on = el.dataset.sel !== '1'; el.dataset.sel = on ? '1' : '0'; const any = !!w.querySelector('[data-sel="1"]'); w.querySelectorAll('[data-toy="own_pick"]').forEach(p => { p.style.opacity = any && p.dataset.sel !== '1' ? '.35' : ''; }); };
const WHO = [['👦', 'たいち'], ['👧', 'みさき'], ['👨', 'けんじ'], ['👩', 'ゆうこ'], ['🧒', 'なおと'], ['👴', 'ごろう'], ['👵', 'はなえ'], ['🧑', 'あおい']];
const ORD = { pos: '上から下、左から右の順', len: '物の名前の文字数が少ない順', kana: '物の名前のあいうえお順' };
const cmpN = (a, b) => (a.n < b.n ? -1 : a.n > b.n ? 1 : 0);
const order = (items, ord) => items.slice().sort(ord === 'pos' ? (a, b) => a.slot - b.slot : ord === 'len' ? (a, b) => len(a.n) - len(b.n) : cmpN);
export default {
  id: 'e_sc_owner', name: '持ち主の持ち物', tier: 'small', lv: 2, ok: okLen(2, 4),
  gen(ans, R, ctx) {
    const { K } = ctx, A = K.chars(ans), P = R.shuffle(pool(ctx));
    const ord = R.pick(['pos', 'len', 'kana']);
    const tg = [], used = new Set();
    for (const p of P) { const key = ord === 'len' ? len(p.n) : ord === 'kana' ? [...p.n][0] : p.n; if (ord !== 'pos' && used.has(key)) continue; used.add(key); tg.push(p); if (tg.length === A.length) break; }
    if (tg.length < A.length) return null;
    const rest = P.filter(p => !tg.includes(p));
    const who = R.shuffle(WHO).slice(0, 3), t = R.int(0, 2);
    const owners = who.map(([e, name], oi) => {
      const objs = oi === t ? tg : rest.splice(0, R.int(2, 5));
      const slots = R.shuffle([0, 1, 2, 3, 4, 5]).slice(0, objs.length);
      return { e, name, items: objs.map((p, i) => ({ e: p.e, n: p.n, c: '', slot: slots[i] })) };
    });
    order(owners[t].items, ord).forEach((i, k) => { i.c = A[k]; });
    owners.forEach(o => o.items.forEach(i => { if (!i.c) i.c = decoy(R, K); }));
    return { who: t, ord, owners };
  },
  solve(d) {
    const o = d.owners[d.who]; if (!o) return [];
    return [order(o.items, d.ord).map(i => i.c).join('')];
  },
  hints: (d, ans) => ['持ち主は3人。字が付いた物のうち、指定された人の物だけを使う。', '指定の人の持ち物を探して、読む順の決まりを確かめる。名前の読みが要るなら、ひらがなで考える。', `最初の字は「${[...ans][0]}」。`],
  view: (d, h) => wrap(rule(`<b>${h.esc(d.owners[d.who].name)}</b>の持ち物だけを、<b>${ORD[d.ord]}</b>に読む`) +
    `<div class="eo-wrap" style="display:flex;gap:4px;justify-content:center">${d.owners.map(o => `<div data-toy="own_pick" data-sel="0" role="button" aria-label="この人の持ち物を選ぶ" style="cursor:pointer;width:102px;border:1px solid var(--line,#999);border-radius:8px;background:var(--soft);padding:2px 0"><div style="text-align:center;font-size:12px;line-height:20px">${h.esc(o.e)} ${h.esc(o.name)}</div><div style="position:relative;height:138px">${o.items.map(i => `<div style="position:absolute;left:${(i.slot % 2) * 50 + 1}px;top:${Math.floor(i.slot / 2) * 46}px;width:50px;height:46px;display:flex;flex-direction:column;align-items:center;justify-content:center"><span style="font-size:24px;line-height:26px">${h.esc(i.e)}</span>${badge(h.esc(i.c), 16)}</div>`).join('')}</div></div>`).join('')}</div>`)
};
