// 語の足し算（No177）：「ある言葉のはじめの○字」＋「別の言葉のおわりの○字」で、答えの言葉になる
import { wrap } from './extra_c_lib.js';
const plans = (ans, K, dict) => {
  const A = K.chars(ans), L = A.length, ws = dict.list.map(e => e.kana).filter(w => w !== ans), out = [];
  for (let k = 1; k < L; k++) {
    const pre = A.slice(0, k).join(''), suf = A.slice(k).join('');
    const f = ws.filter(w => K.chars(w).length > k && w.startsWith(pre)), g = ws.filter(w => K.chars(w).length > L - k && w.endsWith(suf));
    if (f.length && g.length && (f.length > 1 || g.length > 1 || f[0] !== g[0])) out.push({ k, f, g });
  }
  return out;
};
export default {
  id: 'tashizan', name: '語の足し算', tier: 'small',
  ok: (w, { K, dict }) => K.chars(w).length >= 2 && K.chars(w).length <= 5 && plans(w, K, dict).length > 0,
  gen(ans, R, { K, dict }) {
    const ps = plans(ans, K, dict); if (!ps.length) return null;
    const p = R.pick(ps), w1 = R.pick(p.f), c = p.g.filter(w => w !== w1); if (!c.length) return null;
    return { w1, k: p.k, w2: R.pick(c), m: K.chars(ans).length - p.k };
  },
  solve: d => [[...d.w1].slice(0, d.k).join('') + [...d.w2].slice(-d.m).join('')],
  hints: () => ['2つの言葉から、一部の字だけを取り出して足す。', '1つ目は「はじめ」から、2つ目は「おわり」から、書いてある数だけ取る。', '取り出した字を、1つ目→2つ目の順につなぐ。'],
  view: (d, h) => wrap('tashi', `<div style="display:flex;flex-direction:column;gap:6px;margin:6px 0;font-size:16px">
    <div class="row"><span style="font-size:26px;font-family:'Zen Old Mincho',serif;border:1.5px solid var(--ink);border-radius:8px;padding:2px 12px;background:var(--box)">${h.esc(d.w1)}</span> の <b>はじめの${d.k}字</b></div>
    <div class="row"><span style="font-size:20px">＋</span></div>
    <div class="row"><span style="font-size:26px;font-family:'Zen Old Mincho',serif;border:1.5px solid var(--ink);border-radius:8px;padding:2px 12px;background:var(--box)">${h.esc(d.w2)}</span> の <b>おわりの${d.m}字</b></div></div><div class="cap" style="font-size:14px;color:var(--ink)">足すと、ひとつの言葉になる。</div>`)
};
