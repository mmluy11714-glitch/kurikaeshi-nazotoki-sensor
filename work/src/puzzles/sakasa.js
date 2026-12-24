// 逆さ文字：ひっくり返った文字だけを、スマホを逆さにして読む（「画面を回す」ボタンでも代わりにできる）
export default {
  id: 'sakasa', name: '逆さ文字', tier: 'small',
  ok: (w, { K }) => K.chars(w).length >= 3 && K.chars(w).length <= 5,
  gen(ans, R, { K }) {
    const a = K.chars(ans), D = R.int(2, 3);
    // 逆さの文字は、逆さにしたとき左から読めるよう、並びも逆にしておく
    const seq = a.slice().reverse().map(c => ({ c, flip: true }));
    for (let k = 0; k < D; k++) seq.splice(R.int(0, seq.length), 0, { c: R.pick(K.G), flip: false });
    return { seq };
  },
  solve: d => [d.seq.filter(x => x.flip).map(x => x.c).reverse().join('')],
  hints: (d, ans) => [
    '文字の向きをよく見てみよう。',
    'ひっくり返っている文字だけを使う。スマホを逆さにして読む（「画面を回す」でも同じ）。',
    `答えは「${[...ans][0]}」で始まる。`
  ],
  view: (d, h) => `<p class="rule">ひっくり返った字だけを、画面を回した向きで、左から右へ読む。</p><div class="sakasa"><div class="sk-row">${d.seq.map(x => `<span class="tile${x.flip ? ' up' : ''}">${h.esc(x.c)}</span>`).join('')}</div></div>
    <button class="quiet" data-flip aria-label="画面を回す">↻ 画面を回す</button>`
};
