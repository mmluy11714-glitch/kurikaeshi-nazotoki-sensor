// 数え上げ（No169）：図の中の▲の数を数え、数→字の表で字にする
import { wrap, numKey } from './extra_c_lib.js';
const OTH = ['●', '■', '◆', '○', '□', '・'];
export default {
  id: 'kazoe', name: '数え上げ', tier: 'small',
  ok: (w, { K }) => K.chars(w).length >= 2 && K.chars(w).length <= 5 && new Set(K.chars(w)).size <= 8,
  gen(ans, R, { K }) {
    const nk = numKey(K.chars(ans), R, K, 2, 9); if (!nk) return null;
    const figs = nk.nums.map(n => { const pos = R.shuffle([...Array(12).keys()]).slice(0, n); return [...Array(12).keys()].map(i => pos.includes(i) ? '▲' : R.pick(OTH)); });
    return { figs, key: nk.tbl };
  },
  solve(d) {
    const m = new Map(d.key.map(([n, c]) => [n, c])); const s = d.figs.map(f => m.get(f.filter(x => x === '▲').length));
    return s.every(Boolean) ? [s.join('')] : [];
  },
  hints: () => ['図は小さな記号のかたまり。表には「数→字」がある。', '各図の中の「▲」だけを数える。数えた数を表で字にする。', '数え間違いに注意。▲に似た形はない。'],
  view: (d, h) => wrap('kazoe', `<div class="cap">各図の ▲ の数を数えて、表で字にする。図の左から順に読む</div>
    <div class="row" style="gap:8px;margin:4px 0">${d.figs.map(f => `<div style="display:grid;grid-template-columns:repeat(3,14px);gap:2px;padding:3px;border:1.5px solid var(--ink);border-radius:6px;background:var(--box);font-size:12px;line-height:14px;text-align:center">${f.map(x => `<span${x === '▲' ? ' style="color:#c0392b;font-weight:700"' : ''}>${x}</span>`).join('')}</div>`).join('')}</div>
    <div class="row" style="gap:3px">${d.key.map(([n, c]) => `<span class="chip"><small>${n}個</small><b>${h.esc(c)}</b></span>`).join('')}</div>`)
};
