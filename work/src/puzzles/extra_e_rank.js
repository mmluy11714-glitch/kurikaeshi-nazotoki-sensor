// 並び順の札：数字の付いた札を、背の高さ・重さ・値段・古さなどの順に並べて、付いている字を読む
import { okLen, pool, wrap, rule, badge, chip, len, decoy } from './extra_e_util.js';
import { TOYS } from '../ui/toy.js';
// 札を押すと下の列に並ぶ（押した順）。下の列の札を押すと戻る
TOYS.rk_card = el => { const w = el.closest('.rk-wrap'); const line = w.querySelector('.rk-line'), pool = w.querySelector('.rk-pool'); (el.parentNode === line ? pool : line).appendChild(el); };
const MODES = [
  { w: '背の高い順', u: 'cm', asc: false, lo: 90, hi: 190, step: 1, fmt: v => v + 'cm' },
  { w: '重い順', u: 'kg', asc: false, lo: 3, hi: 90, step: 1, fmt: v => v + 'kg' },
  { w: '安い順', u: '円', asc: true, lo: 50, hi: 990, step: 10, fmt: v => v + '円' },
  { w: '古い順（できた年）', u: '年', asc: true, lo: 1950, hi: 2020, step: 1, fmt: v => v + '年製' },
  { w: '短い順', u: 'cm', asc: true, lo: 2, hi: 120, step: 1, fmt: v => v + 'cm' },
  { w: '大きい順（面積）', u: 'm2', asc: false, lo: 5, hi: 400, step: 5, fmt: v => v + '㎡' }
];
export default {
  id: 'e_rank', name: '並び順の札', tier: 'small', lv: 1, ok: okLen(2, 4),
  gen(ans, R, ctx) {
    const { K } = ctx, A = K.chars(ans), P = R.shuffle(pool(ctx)), m = R.pick(MODES), vs = new Set();
    const X = R.int(1, 2); // 先頭から読む枚数より多く札を出す（字の付いた余分な札は読まない）
    while (vs.size < A.length + X) vs.add(m.lo + R.int(0, Math.floor((m.hi - m.lo) / m.step)) * m.step);
    const sorted = [...vs].sort((a, b) => (m.asc ? a - b : b - a));
    const cards = R.shuffle(sorted.map((v, k) => ({ v, c: k < A.length ? A[k] : decoy(R, K) }))).map((x, i) => ({ ...x, e: P[i].e }));
    return { m: MODES.indexOf(m), n: A.length, cards };
  },
  solve(d) {
    const m = MODES[d.m]; if (!m || new Set(d.cards.map(c => c.v)).size !== d.cards.length) return [];
    return [d.cards.slice().sort((a, b) => (m.asc ? a.v - b.v : b.v - a.v)).slice(0, d.n).map(c => c.c).join('')];
  },
  hints: (d, ans) => ['札には絵と数字と字が付いている。数字を比べて並べる。読むのは先頭から決まった枚数だけ。', `決まりは「${MODES[d.m].w}」。並べ替えたあとの字を読む。`, `先頭の札の字は「${[...ans][0]}」。`],
  view: (d, h) => { const m = MODES[d.m]; return wrap(rule(`札を<b>${m.w}</b>に並べて、先頭の<b>${d.n}枚</b>の字を読む`) +
    `<div class="rk-wrap"><div class="rk-pool" style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin:8px 0">${d.cards.map(c => `<button type="button" data-toy="rk_card" aria-label="この札を下の列に並べる・もどす" style="cursor:pointer;color:inherit;font:inherit;padding:5px 0;width:76px;height:98px;border:2px solid var(--line,#999);border-radius:10px;background:var(--box,#fff);display:flex;flex-direction:column;align-items:center;justify-content:space-around;padding:5px 0;box-sizing:border-box"><span style="font-size:32px;line-height:36px">${h.esc(c.e)}</span><span style="font-size:14px">${h.esc(m.fmt(c.v))}</span>${badge(h.esc(c.c), 22)}</button>`).join('')}</div><div class="rk-line" style="display:flex;gap:6px;justify-content:flex-start;flex-wrap:wrap;min-height:110px;margin:6px 0;border:1px dashed var(--line,#999);border-radius:8px;padding:4px;box-sizing:border-box"></div></div>`); }
};
