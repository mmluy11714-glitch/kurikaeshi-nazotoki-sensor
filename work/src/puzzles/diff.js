// 間違い探し：2枚の盤で違うマスの文字（下の盤）を、上の行から読む
import { TOYS } from '../ui/toy.js';
// マスを押すと印がつく（違うと思うマスを覚える紙の代わり。正誤は出さない）
TOYS.diff_mark = el => { el.classList.toggle('mk'); };
export default {
  id: 'diff', name: '間違い探し', tier: 'small', knowledge: false,
  ok: (w, { K }) => K.chars(w).length >= 2 && K.chars(w).length <= 5,
  gen(ans, R, { K }) {
    const a = K.chars(ans), S = 4, n = S * S;
    for (let t = 0; t < 40; t++) {
    const A = [...Array(n)].map(() => R.pick(K.G.slice(0, 45)));
    const cells = R.shuffle([...Array(n).keys()]).slice(0, a.length).sort((x, y) => x - y);
    const B = A.slice();
    cells.forEach((x, i) => { B[x] = a[i]; if (A[x] === a[i]) A[x] = R.pick(K.G.slice(0, 45).filter(c => c !== a[i])); });
    if (B.join('').includes(ans) || A.join('').includes(ans)) continue;
    return { S, A, B };
    }
    return null;
  },
  solve: d => [d.B.filter((c, i) => c !== d.A[i]).join('')],
  hints: () => ['2枚の盤を1マスずつ見比べよう。', '違うマスの、下の盤の文字を拾う。', '拾った文字を、上の行から左→右に読む。'],
  view: (d, h) => `<style>.diffs .dfm{min-width:44px;min-height:44px;aspect-ratio:auto;padding:0;font:17px "Zen Old Mincho",serif;color:var(--ink);background:var(--box);border:1px solid var(--line);border-radius:6px;cursor:pointer}.diffs .dfm.mk{box-shadow:inset 0 0 0 3px var(--gold,#d4ac0d)}</style><div class="diffs">${[d.A, d.B].map((g, k) => h.share(k) || h.n === 1 ? `<div class="kgrid" style="--w:${d.S}">${g.map(c => `<button type="button" class="dfm" data-toy="diff_mark">${h.esc(c)}</button>`).join('')}</div>` : '<div class="small">（もう1枚は、ほかの人の画面）</div>').join('')}</div><p class="rule">2枚の盤で違うマスの、下の盤の字を、上の行から左→右に読む（マスを押すと印がつく）</p>`
};
