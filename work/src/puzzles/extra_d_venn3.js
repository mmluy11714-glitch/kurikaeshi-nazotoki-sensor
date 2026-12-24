// No198 3つの円の重なりに入る言葉（ベン図）
import { wrap } from './extra_d_util.js';
const cats = ({ dict }) => dict.extra.categories || [];
const inter = (names, ctx) => { const c = cats(ctx); const sets = names.map(n => (c.find(x => x.name === n) || { members: [] }).members); return sets[0].filter(w => sets.every(s => s.includes(w))); };
export default {
  id: 'venn3', name: 'ベン図', tier: 'small', knowledge: true,
  ok(w, ctx) { return ctx.K.chars(w).length >= 2 && cats(ctx).filter(c => c.members.includes(w)).length >= 3 && !!this.pick(w, ctx); },
  pick(w, ctx) {
    const mine = cats(ctx).filter(c => c.members.includes(w)).map(c => c.name); const out = [];
    for (let i = 0; i < mine.length; i++) for (let j = i + 1; j < mine.length; j++) for (let k = j + 1; k < mine.length; k++) { const t = [mine[i], mine[j], mine[k]]; if (inter(t, ctx).length === 1) out.push(t); }
    return out.length ? out : null;
  },
  gen(ans, R, ctx) { const p = this.pick(ans, ctx); if (!p) return null; return { names: R.shuffle(R.pick(p)), len: ctx.K.chars(ans).length }; },
  solve(d, ctx) { const r = inter(d.names, ctx).filter(w => ctx.K.chars(w).length === d.len); return r.length === 1 ? r : []; },
  hints: () => ['3つの円のどれにも当てはまる言葉が、真ん中に入る。', 'まず2つの円に共通するものを考え、そこから3つ目で絞る。', '文字数のマスに合う言葉を選ぶ。'],
  view: (d, h) => wrap(`<svg viewBox="0 0 300 176" width="300" height="176" style="display:block;margin:0 auto" role="img" aria-label="3つの円の重なり">
    <g fill-opacity=".18" stroke-width="1.5"><circle cx="108" cy="62" r="56" fill="#e0524f" stroke="#e0524f"/><circle cx="192" cy="62" r="56" fill="#3a7bd5" stroke="#3a7bd5"/><circle cx="150" cy="118" r="56" fill="#3aa86b" stroke="#3aa86b"/></g>
    <g font-size="11" text-anchor="middle" fill="currentColor"><text x="82" y="46">${h.esc(d.names[0])}</text><text x="218" y="46">${h.esc(d.names[1])}</text><text x="150" y="152">${h.esc(d.names[2])}</text><text x="150" y="88" font-size="20">？</text></g></svg>
    <div class="row" style="justify-content:center">${[...Array(d.len).keys()].map(() => '<span class="t" style="height:40px"></span>').join('')}</div><div class="cap">3つの円が重なるところに入る言葉を答える。</div>`)
};
