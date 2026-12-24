// No194 反対語に変換してから頭文字を拾う
import { wrap, NUM } from './extra_d_util.js';
const table = ({ dict, K }) => {
  const m = new Map();
  for (const e of dict.extra.opposites || []) { for (const [x, y] of [[e.a, e.b], [e.b, e.a]]) { if (!m.has(x)) m.set(x, new Set()); m.get(x).add(y); } }
  return m;
};
export default {
  id: 'opp_pick', name: '反対語の頭文字', tier: 'small', knowledge: true,
  ok(w, ctx) {
    const { K } = ctx, A = K.chars(w); if (A.length < 2 || A.length > 5) return false;
    const m = table(ctx);
    return A.every(c => [...m].some(([a, s]) => s.size === 1 && [...s][0].startsWith(c) && K.chars(a).length >= 2));
  },
  gen(ans, R, ctx) {
    const { K } = ctx, m = table(ctx), words = [];
    for (const c of K.chars(ans)) {
      const c2 = R.shuffle([...m].filter(([a, s]) => s.size === 1 && [...s][0].startsWith(c) && !words.includes(a) && K.chars(a).length >= 2));
      if (!c2.length) return null; words.push(c2[0][0]);
    }
    return { words };
  },
  solve(d, ctx) { const { K } = ctx, m = table(ctx); const out = []; for (const a of d.words) { const s = m.get(a); if (!s || s.size !== 1) return []; out.push(K.chars([...s][0])[0]); } return [out.join('')]; },
  hints: () => ['どの言葉にも、反対の意味の言葉がある。', '反対の言葉に直してから、その最初の1文字だけを取る。', '上から順に取った文字をつなぐと、ひとつの言葉になる。'],
  view: (d, h) => wrap(`<div style="display:grid;grid-template-columns:1fr 1fr;gap:4px 8px">${d.words.map((w, i) => `<div style="display:flex;align-items:center;gap:3px;font-size:13px"><span class="lbl">${NUM[i]}</span><span class="t" style="padding:0 6px;min-width:0;font-size:15px">${h.esc(w)}</span><span>⇔</span><span class="t" style="width:30px;min-width:0;border-style:dashed">？</span></div>`).join('')}</div>
    <p class="lbl">それぞれの反対の言葉の、最初の1字を順に読む。</p>`)
};
