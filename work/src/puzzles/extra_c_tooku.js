// 遠目で見える字（No172）：小さな字のかたまりを遠目に見ると、大きな数字が浮かぶ。数→字の表で字にする
import { wrap, numKey, DIGITS } from './extra_c_lib.js';
import { TOYS } from '../ui/toy.js';
// 「目を細める」ボタン：数字の字のかたまりをぼかして、遠目に見た形に近づける（見え方だけ変える。答えには使わない）
TOYS.tooku_blur = el => { const box = el.closest('.tkbox'); const on = box.classList.toggle('far'); el.setAttribute('aria-pressed', on ? 'true' : 'false'); el.textContent = on ? '目をもどす' : '目を細める（ぼかす）'; };
export default {
  id: 'tooku', name: '遠目の字', tier: 'small',
  ok: (w, { K }) => K.chars(w).length >= 2 && K.chars(w).length <= 5 && new Set(K.chars(w)).size <= 8,
  gen(ans, R, { K }) {
    const nk = numKey(K.chars(ans), R, K, 1, 8); if (!nk) return null;
    return { nums: nk.nums, key: nk.tbl, fill: nk.nums.map(() => Array.from({ length: 15 }, () => R.pick(K.G))) };
  },
  solve(d) { const m = new Map(d.key.map(([n, c]) => [n, c])); const s = d.nums.map(n => m.get(n)); return s.every(Boolean) ? [s.join('')] : []; },
  hints: () => ['字のかたまりが並んでいる。目を細める、または画面を離して見る。', '濃い字だけが作る形が、大きな数字になる。数字→字の表で読む。', '数字は1〜8のどれか。'],
  view: (d, h) => wrap('tooku', `<div class="tkbox"><style>.tkbox.far .tkd{filter:blur(1.6px)}.tkbox .tkb{margin:2px 0 4px;min-height:44px;padding:4px 12px;border:1.5px dashed var(--acc);border-radius:8px;background:var(--box);color:var(--ink);font:inherit;font-size:14px;cursor:pointer}</style>
    <div class="row tkd" style="gap:10px;margin:2px 0 6px;flex-wrap:nowrap">${d.nums.map((n, i) => `<div style="display:grid;grid-template-columns:repeat(3,14px);gap:0;font-size:11px;line-height:14px;text-align:center">${[...DIGITS[n]].map((b, k) => `<span style="${b === '1' ? 'color:#111;font-weight:900' : 'color:#cfcfcf'}">${h.esc(d.fill[i][k])}</span>`).join('')}</div>`).join('')}</div>
    <button type="button" class="tkb" data-toy="tooku_blur" aria-pressed="false">目を細める（ぼかす）</button>
    <div class="cap">かたまりに浮かぶ数字を、左から表で字にして読む（数字→字の表）</div><div class="row" style="gap:3px">${d.key.map(([n, c]) => `<span class="chip"><small>${n}</small><b>${h.esc(c)}</b></span>`).join('')}</div></div>`)
};
