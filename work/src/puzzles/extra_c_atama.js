// 頭の音の入れ替え（No176）：2語の頭の1字を入れ替えて、1つ目の語がどうなるかを答える（入れ替えた後も実在の語になる組だけを出す）
import { wrap } from './extra_c_lib.js';
const cache = new WeakMap();
const idx = dict => { let r = cache.get(dict); if (!r) { const set = new Set(dict.list.map(e => e.kana)), byHead = new Map(); set.forEach(w => { const c = [...w][0]; (byHead.get(c) || byHead.set(c, []).get(c)).push(w); }); r = { set, byHead }; cache.set(dict, r); } return r; };
const cands = (ans, K, dict) => {
  const { set, byHead } = idx(dict), A = K.chars(ans), rest = A.slice(1).join(''), out = [];
  for (const c of K.G) {
    if (c === A[0]) continue;
    const X = c + rest; if (!set.has(X)) continue;
    for (const Z of byHead.get(c) || []) { if (Z === X) continue; const P = A[0] + K.chars(Z).slice(1).join(''); if (P !== Z && P !== X && P !== ans && set.has(P)) out.push([X, P]); }
  }
  return out;
};
export default {
  id: 'atama', name: '頭の入れ替え', tier: 'small',
  ok: (w, { K, dict }) => K.chars(w).length >= 2 && K.chars(w).length <= 5 && cands(w, K, dict).length > 0,
  gen(ans, R, { K, dict }) { const c = cands(ans, K, dict); if (!c.length) return null; const [a, b] = R.pick(c); return { a, b }; },
  solve: d => [[...d.b][0] + [...d.a].slice(1).join('')],
  hints: () => ['2つの言葉の「いちばん最初の字」だけを入れ替える。', '1つ目の言葉の頭を、2つ目の言葉の頭に取りかえる。残りの字はそのまま。', '入れ替えた後の1つ目の言葉は、ふつうの言葉になる。'],
  view: (d, h) => wrap('atama', `<div class="cap">2つの言葉の「最初の字」を入れ替える</div>
    <div class="row" style="gap:12px;margin:8px 0;justify-content:center;font-size:30px;font-family:'Zen Old Mincho',serif"><span style="border:1.5px solid var(--ink);border-radius:8px;padding:6px 14px;background:var(--box)">${h.esc(d.a)}</span><span>⇄</span><span style="border:1.5px solid var(--ink);border-radius:8px;padding:6px 14px;background:var(--box)">${h.esc(d.b)}</span></div>
    <div class="cap" style="font-size:14px;color:var(--ink)">入れ替えたあと、<b>左の言葉</b>はなんになる？</div>`)
};
