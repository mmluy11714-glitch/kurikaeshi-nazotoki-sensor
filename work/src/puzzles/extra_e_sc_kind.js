// 一枚絵の探索（仲間）：絵の中の物のうち、指定された仲間だけの字を、上の段から左から右の順に読む
import { okLen, pool, KINDS, place, ro, wrap, rule, decoy, badge } from './extra_e_util.js';
import { TOYS } from '../ui/toy.js';
// 物を押すと、薄く消す・もどす（紙の代わり。字は消えない）
TOYS.sck_pick = el => { const off = el.dataset.off !== '1'; el.dataset.off = off ? '1' : '0'; el.style.opacity = off ? '.25' : ''; };
const sceneT = (items, h, { rows = 3, cols = 6, cw = 52, ch = 50 } = {}) => `<div style="position:relative;width:${cols * cw}px;height:${rows * ch}px;margin:4px auto;border:1px solid var(--line,#999);border-radius:8px;background:var(--soft)">${items.map(i => `<button type="button" data-toy="sck_pick" data-off="0" aria-label="この物を薄くする・もどす" style="position:absolute;left:${i.col * cw + i.dx}px;top:${i.row * ch + i.dy}px;width:${cw}px;height:${ch}px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;padding:0;border:0;background:transparent;color:inherit;cursor:pointer"><span style="font-size:27px;line-height:29px">${h.esc(i.e)}</span>${i.c ? badge(h.esc(i.c)) : '<span style="height:18px"></span>'}</button>`).join('')}</div>`;
export default {
  id: 'e_sc_kind', name: '仲間だけ拾う', tier: 'small', lv: 1, ok: okLen(2, 4),
  gen(ans, R, ctx) {
    const { K } = ctx, A = K.chars(ans), P = pool(ctx);
    const by = k => R.shuffle(P.filter(p => p.k === k));
    const kinds = Object.keys(KINDS).filter(k => by(k).length >= A.length + 1);
    if (kinds.length < 3) return null;
    const kind = R.pick(kinds), others = R.shuffle(kinds.filter(k => k !== kind)).slice(0, 2);
    const items = place(R, [...by(kind).slice(0, A.length), ...others.flatMap(k => by(k).slice(0, R.int(2, 3)))].map(p => ({ e: p.e, n: p.n, k: p.k, c: '' })), 3, 6);
    items.filter(i => i.k === kind).sort(ro).forEach((i, n) => { i.c = A[n]; });
    items.forEach(i => { if (!i.c) i.c = decoy(R, K); });
    return { kind, items };
  },
  solve(d) { const t = d.items.filter(i => i.k === d.kind).sort(ro); return t.length ? [t.map(i => i.c).join('')] : []; },
  hints: (d, ans) => ['絵の中の物は、いくつかの仲間に分かれている。指定された仲間だけを使う。', `「${d.kind}」に当てはまる物を探して、字を拾う。`, `上の段から左から右の順。最初の字は「${[...ans][0]}」。`],
  view: (d, h) => wrap(rule(`<b>${h.esc(d.kind)}</b>の仲間の字だけを、上の段から、左から右の順に読む`) + sceneT(d.items, h))
};
