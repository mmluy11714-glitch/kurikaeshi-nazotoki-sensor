// No208 誤答したときの反応（緑＝その場所で合っている／黄＝別の場所にある／灰＝ない）から答えを絞る
import { wrap } from './extra_d_util.js';
const fb = (guess, ans) => { const g = [...guess], a = [...ans], r = Array(g.length).fill('x'), left = []; g.forEach((c, i) => { if (a[i] === c) r[i] = 'g'; else left.push(a[i]); }); g.forEach((c, i) => { if (r[i] === 'x') { const k = left.indexOf(c); if (k >= 0) { r[i] = 'y'; left.splice(k, 1); } } }); return r.join(''); };
const cand = (d, { dict, K }) => dict.full.map(e => e.kana).filter(w => K.chars(w).length === d.n && d.tries.every(t => fb(t.w, w) === t.f));
export default {
  id: 'try_log', name: '誤答の反応', tier: 'small',
  ok: (w, { K }) => K.chars(w).length >= 3 && K.chars(w).length <= 5,
  gen(ans, R, { K, dict }) {
    const n = K.chars(ans).length, pool = dict.full.map(e => e.kana).filter(w => K.chars(w).length === n && w !== ans);
    const d = { n, tries: [] }; let cs = cand(d, { dict, K });
    for (let s = 0; s < 5 && cs.length > 1; s++) {
      let best = null, bc = 1e9;
      for (let k = 0; k < 40; k++) { const w = R.pick(pool); const f = fb(w, ans); const c = cs.filter(x => fb(w, x) === f).length; if (c < bc && !d.tries.some(t => t.w === w)) { bc = c; best = { w, f }; } }
      if (!best) return null; d.tries.push(best); cs = cand(d, { dict, K });
    }
    return cs.length === 1 && cs[0] === ans ? d : null;
  },
  solve(d, ctx) { const c = cand(d, ctx); return c.length === 1 ? c : []; },
  hints: () => ['過去に入れた言葉と、その反応が並んでいる。緑・黄・灰の意味は下の説明のとおり。', '緑の字は答えの同じ場所にある。黄の字は答えのどこか別の場所にある。灰の字は答えに使われない。', '緑と黄の字を手がかりに、文字数に合う言葉を探す。'],
  view: (d, h) => wrap(`${d.tries.map(t => `<div class="row" style="margin:3px 0">${[...t.w].map((c, i) => `<span class="t" style="background:${t.f[i] === 'g' ? '#8fd694' : t.f[i] === 'y' ? '#ffd25a' : '#c9ccd2'};color:#111">${h.esc(c)}</span>`).join('')}</div>`).join('')}
    <div class="row" style="margin-top:6px">${[...Array(d.n).keys()].map(() => '<span class="t" style="border-style:dashed">？</span>').join('')}</div>
    <p class="lbl">？？？に入る言葉を、過去の反応から当てる。<br>🟩その場所で合っている　🟨ほかの場所にある　⬜答えにない</p>`)
};
