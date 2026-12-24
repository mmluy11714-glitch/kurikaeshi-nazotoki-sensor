// チェック済みでない物：見つけた物の一覧に載っていない物の字を、上の段から左から右の順に読む
import { okLen, pool, place, ro, wrap, rule, decoy, badge } from './extra_e_util.js';
import { TOYS } from '../ui/toy.js';
// 物を押すと、薄く消す・もどす（紙の代わり。字は消えない）
TOYS.unc_pick = el => { const off = el.dataset.off !== '1'; el.dataset.off = off ? '1' : '0'; el.style.opacity = off ? '.25' : ''; };
const sceneT = (items, h, { rows = 3, cols = 6, cw = 52, ch = 50 } = {}) => `<div style="position:relative;width:${cols * cw}px;height:${rows * ch}px;margin:4px auto;border:1px solid var(--line,#999);border-radius:8px;background:var(--soft)">${items.map(i => `<button type="button" data-toy="unc_pick" data-off="0" aria-label="この物を薄くする・もどす" style="position:absolute;left:${i.col * cw + i.dx}px;top:${i.row * ch + i.dy}px;width:${cw}px;height:${ch}px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;padding:0;border:0;background:transparent;color:inherit;cursor:pointer"><span style="font-size:27px;line-height:29px">${h.esc(i.e)}</span>${i.c ? badge(h.esc(i.c)) : '<span style="height:18px"></span>'}</button>`).join('')}</div>`;
export default {
  id: 'e_unchecked', name: '残った物', tier: 'small', lv: 1, ok: okLen(2, 4),
  gen(ans, R, { K, dict, ...rest }) {
    const ctx = { K, dict, ...rest }, A = K.chars(ans), P = R.shuffle(pool(ctx));
    const tot = R.int(Math.max(A.length + 5, 8), 11), objs = P.slice(0, tot);
    const items = place(R, objs.map(p => ({ e: p.e, c: '' })), 3, 6);
    const done = R.shuffle(items.map(i => i.e)).slice(0, tot - A.length);
    items.filter(i => !done.includes(i.e)).sort(ro).forEach((i, k) => { i.c = A[k]; });
    items.forEach(i => { if (!i.c) i.c = decoy(R, K); });
    return { items, done };
  },
  solve(d) { const t = d.items.filter(i => !d.done.includes(i.e)).sort(ro); return t.length ? [t.map(i => i.c).join('')] : []; },
  hints: (d, ans) => ['絵の下に「見つけた物」の一覧がある。一覧に載っていない物が残り。', '一覧と絵を見比べて、載っていない物を探す。', `残った物を上の段から左から右へ。最初の字は「${[...ans][0]}」。`],
  view: (d, h) => wrap(sceneT(d.items, h, { rows: 3, cols: 6, cw: 52, ch: 48 }) +
    `<div style="border:1px dashed var(--line,#999);border-radius:8px;padding:2px 6px;margin:3px 0;line-height:28px;font-size:12px">✔ 見つけた物：${d.done.map(e => `<span style="font-size:20px">${h.esc(e)}</span>`).join(' ')}</div>` + rule('一覧に<b>載っていない</b>物の字を、上の段から、左から右の順に読む'))
};
