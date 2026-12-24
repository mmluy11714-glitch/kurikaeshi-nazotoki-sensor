// No205 視力検査のCの切れ目の向きにある文字を読む（8方位）
import { wrap, NUM } from './extra_d_util.js';
const P = (r, a) => `${(r * Math.sin(a * Math.PI / 180)).toFixed(2)} ${(-r * Math.cos(a * Math.PI / 180)).toFixed(2)}`;
const C = g => `<svg viewBox="-20 -20 40 40" width="44" height="44" aria-hidden="true"><path d="M${P(12, g + 20)} A12 12 0 1 1 ${P(12, g + 340)}" fill="none" stroke="currentColor" stroke-width="6"/></svg>`;
const POS = [1, 2, 5, 8, 7, 6, 3, 0]; // 方位0(上)から時計回りのマス番号（3x3）
export default {
  id: 'landolt', name: 'Cの切れ目', tier: 'small',
  ok: (w, { K }) => K.chars(w).length >= 2 && K.chars(w).length <= 5 && new Set(K.chars(w)).size <= 8,
  gen(ans, R, { K }) {
    const A = K.chars(ans), idx = R.shuffle([0, 1, 2, 3, 4, 5, 6, 7]), at = {}; for (const c of new Set(A)) at[c] = idx.pop();
    const ring = [0, 1, 2, 3, 4, 5, 6, 7].map(i => Object.keys(at).find(c => at[c] === i) || R.pick(K.G.filter(x => !A.includes(x))));
    return { dirs: A.map(c => at[c]), ring };
  },
  solve: d => [d.dirs.map(i => d.ring[i]).join('')],
  hints: () => ['Cは、どこかが切れている。切れ目が向いている先に注目する。', '右のコンパスで、切れ目と同じ向きにある文字を読む。', 'Cの順に読むと、言葉になる。'],
  view: (d, h) => wrap(`<div class="row" style="gap:12px;flex-wrap:nowrap;align-items:flex-start"><div style="display:flex;flex-direction:column;gap:2px">${d.dirs.map((g, i) => `<div style="display:flex;align-items:center;gap:4px;font-size:12px"><span>${NUM[i]}</span>${C(g * 45)}</div>`).join('')}</div>
    <div style="display:grid;grid-template-columns:repeat(3,44px);gap:2px">${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(cell => { const k = POS.indexOf(cell); return k >= 0 ? `<span class="t">${h.esc(d.ring[k])}</span>` : '<span class="t" style="border:0;color:var(--sub)">✚</span>'; }).join('')}</div></div><div class="cap">①から順に、Cの切れ目の向きにある字を読む（✚のまわりの8マス）。</div>`)
};
