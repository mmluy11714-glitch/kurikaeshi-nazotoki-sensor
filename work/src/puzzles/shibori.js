// しぼり込み：条件を全部満たす言葉は1つだけ
import { TOYS } from '../ui/toy.js';
// 言葉を押すと薄くなる（候補から消す印。紙の代わり）。もう一度押すと戻る
TOYS.shibori_dim = el => { const on = el.dataset.dim !== '1'; el.dataset.dim = on ? '1' : ''; el.style.opacity = on ? '.35' : ''; el.style.textDecoration = on ? 'line-through' : ''; el.setAttribute('aria-pressed', on ? 'true' : 'false'); };
const test = ([k, v], w, K) => { const a = K.chars(w); return k === 'len' ? a.length === v : k === 'has' ? a.includes(v) : k === 'not' ? !a.includes(v) : k === 'first' ? a[0] === v : a[a.length - 1] !== v; };
const TXT = { len: v => `${v}文字`, has: v => `「${v}」が入っている`, not: v => `「${v}」は入っていない`, first: v => `「${v}」で始まる`, nolast: v => `「${v}」で終わらない` };
export default {
  id: 'shibori', name: 'しぼり込み', tier: 'small',
  ok: () => true,
  gen(ans, R, { K, dict }) {
    const a = K.chars(ans);
    for (let t = 0; t < 60; t++) {
      const notc = R.pick(K.G.filter(c => !a.includes(c)));
      const all = [['len', a.length], ['has', R.pick(a)], ['not', notc], ['first', a[0]], ['nolast', R.pick(K.G.filter(c => c !== a[a.length - 1]))]];
      const cs = R.shuffle(all).slice(0, 3);
      const near = R.shuffle(dict.list.filter(e => e.kana !== ans && cs.filter(c => test(c, e.kana, K)).length === cs.length - 1)).slice(0, 3);
      const far = R.shuffle(dict.list.filter(e => e.kana !== ans && cs.filter(c => test(c, e.kana, K)).length < cs.length - 1)).slice(0, 5 - near.length);
      const words = R.shuffle([ans, ...near.map(e => e.kana), ...far.map(e => e.kana)]);
      if (words.length < 6) continue;
      const d = { words, cs };
      const s = this.solve(d, { K }); if (s.length === 1 && s[0] === ans) return d;
    }
    return null;
  },
  solve: (d, { K }) => d.words.filter(w => d.cs.every(c => test(c, w, K))),
  hints: () => ['条件を1つずつ当てはめて、合わない言葉を消していこう。', 'どの条件にも合う言葉だけが残る。', '残った1つが答え。'],
  view: (d, h) => `<p class="small" style="font-size:13px;margin:2px 0 4px">下の条件をすべて満たす言葉を、言葉の中から1つ選ぶ。言葉を押すと薄くして消せる（紙の代わり）。</p><div class="chips">${d.words.map(w => `<button type="button" class="chip" data-toy="shibori_dim" aria-pressed="false" style="min-height:44px;min-width:44px;font:inherit;color:inherit;cursor:pointer">${h.esc(w)}</button>`).join('')}</div><ul class="conds">${d.cs.map((c, i) => h.share(i) ? `<li>${h.esc(TXT[c[0]](c[1]))}</li>` : '<li class="small">（ほかの人の画面）</li>').join('')}</ul>`
};
