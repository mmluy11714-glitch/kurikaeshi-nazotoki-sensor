// 仲間はずれ（知識なし）：5つの言葉のうち4つは、見て分かる共通点（最初の字・最後の字・同じ字を含む・文字数）を持つ。持たない1つが答え
import { TOYS } from '../ui/toy.js';
// 言葉の札を押すと暗くなる（候補から消す紙の代わり。正誤は出さない）
TOYS.odd_dim = el => { const on = el.classList.toggle('dim'); el.setAttribute('aria-pressed', on ? 'true' : 'false'); };
const props = (ws, K) => {
  const a = ws.map(w => K.chars(w)), P = [];
  if (a.every(x => x[0] === a[0][0])) P.push(['first', a[0][0]]);
  if (a.every(x => x[x.length - 1] === a[0][a[0].length - 1])) P.push(['last', a[0][a[0].length - 1]]);
  if (a.every(x => x.length === a[0].length)) P.push(['len', a[0].length]);
  for (const c of new Set(a[0])) if (a.every(x => x.includes(c))) P.push(['has', c]);
  return P;
};
const fits = (w, [k, v], K) => { const x = K.chars(w); return k === 'first' ? x[0] === v : k === 'last' ? x[x.length - 1] === v : k === 'len' ? x.length === v : x.includes(v); };
export default {
  id: 'odd_one', name: '仲間はずれ', tier: 'small',
  ok: (w, { K }) => K.chars(w).length >= 3 && K.chars(w).length <= 5,
  gen(ans, R, { K, dict }) {
    const A = K.chars(ans);
    for (let t = 0; t < 40; t++) {
      const kind = R.pick(['first', 'last', 'has']);
      const c = R.pick(K.G.filter(x => x !== 'ん' && !A.includes(x)));
      const pool = dict.list.filter(e => e.kana !== ans && e.len >= 3 && e.len <= 5 && fits(e.kana, [kind, c], K));
      if (pool.length < 4) continue;
      const four = R.shuffle(pool).slice(0, 4).map(e => e.kana);
      const d = { words: R.shuffle(four.concat(ans)) };
      const s = this.solve(d, { K });
      if (s.length === 1 && s[0] === ans) return d;
    }
    return null;
  },
  solve(d, { K }) {
    const out = [];
    for (const x of d.words) { const rest = d.words.filter(w => w !== x); if (props(rest, K).some(p => !fits(x, p, K))) out.push(x); }
    return out;
  },
  hints: () => ['5つのうち4つには、見て分かる共通点がある。', '最初の字・最後の字・どの言葉にも入っている字・文字数を比べよう。', '共通点を持たない1つが答え。'],
  view: (d, h) => `<style>.odd{min-height:44px;font:inherit;color:var(--ink);cursor:pointer}.odd.dim{opacity:.3;text-decoration:line-through}</style><div class="chips">${d.words.map(w => `<button type="button" class="chip odd" data-toy="odd_dim" aria-pressed="false">${h.esc(w)}</button>`).join('')}</div><p class="rule">5つのうち、ほかの4つと共通点がない言葉を答えよ（言葉を押すと暗くなる。紙の代わり）</p>`
};
