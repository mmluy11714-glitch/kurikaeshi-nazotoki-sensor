// 折る：帯をまん中の線で折ると、右半分の●が左半分の字に重なる。重なった字を左から読む（「折る」ボタンで折れる）
import { TOYS } from '../ui/toy.js';
// 「折る」ボタン：右半分の帯を、左半分の上へ折り返す（もう一度押すと広がる）。画面の上だけの動き
TOYS.fold_fold = el => {
  const fx = el.closest('.fold') && el.closest('.fold').querySelector('.fx'); if (!fx) return;
  const on = fx.classList.toggle('folded'); el.textContent = on ? '広げる' : '折る'; el.setAttribute('aria-pressed', on ? 'true' : 'false');
};
export default {
  id: 'fold', name: '折る', tier: 'small',
  ok: (w, { K }) => K.chars(w).length >= 3 && K.chars(w).length <= 5,
  gen(ans, R, { K }) {
    const A = K.chars(ans), N = A.length + R.int(2, 3);
    let pos, left;
    for (let t = 0; t < 40; t++) {
      pos = R.shuffle([...Array(N).keys()]).slice(0, A.length).sort((a, b) => a - b);
      left = Array(N).fill(null).map(() => R.pick(K.G)); pos.forEach((p, i) => { left[p] = A[i]; });
      if (!left.join('').includes(ans)) break;
      if (t === 39) return null;
    }
    const right = Array(N).fill(false); pos.forEach(p => { right[N - 1 - p] = true; });
    return { left, right };
  },
  solve: d => [d.left.filter((c, i) => d.right[d.left.length - 1 - i]).join('')],
  hints: () => ['帯のまん中に折り目がある。', 'まん中の線で、右半分を左半分の上に折り重ねる（「折る」を押しても折れる）。', '●が重なった字を、左から順に読む。'],
  view: (d, h) => `<style>.fx{display:grid;margin:8px 0}.fx>.strip{grid-column:1;grid-row:1;margin:0}.fx>.rs{grid-row:2;border-top:2px dashed var(--acc);padding-top:6px}.fx.folded>.rs{grid-row:1;border-top:0;padding-top:0;transform:scaleX(-1)}.fx.folded>.rs span{background:transparent;border-color:transparent;place-items:start end;font-size:13px}.fx-btn{min-height:44px;padding:0 16px;border:1.5px solid var(--acc);border-radius:10px;background:var(--box);color:var(--ink);font-size:16px;cursor:pointer}</style><div class="fold"><div class="fx"><div class="strip">${d.left.map(c => `<span>${h.esc(c)}</span>`).join('')}</div><div class="strip rs">${h.share(1) ? d.right.map(x => `<span>${x ? '●' : ''}</span>`).join('') : '<span class="small">（右半分は、ほかの人の画面）</span>'}</div></div>
    ${h.n === 1 ? `<button type="button" class="fx-btn" data-toy="fold_fold" aria-pressed="false">折る</button>` : ''}<p class="rule">折ると●が字に重なる。重なった字を左から読む</p></div>`
};
