// ボタン打ち：数字のボタンを押した回数で字を選ぶ（ボタンの絵は画面に出す）
const KEYS = ['1あ', '2か', '3さ', '4た', '5な', '6は', '7ま', '8や', '9ら', '0わ'];
const code = (c, K) => { const i = K.gi(c); if (i <= 34) return KEYS[Math.floor(i / 5)][0].repeat(i % 5 + 1); if (i <= 37) return '8'.repeat(i - 34); if (i <= 42) return '9'.repeat(i - 37); return '0'.repeat(i - 42); };
export default {
  id: 'garake', name: 'ボタン打ち', tier: 'small',
  ok: () => true,
  gen: (ans, R, { K }) => ({ code: K.chars(ans).map(c => code(c, K)) }),
  solve(d, { K }) { const m = {}; K.G.forEach(c => { m[code(c, K)] = c; }); return [d.code.map(x => m[x] || '?').join('')]; },
  hints: () => ['昔の携帯電話のボタンを思い出そう。', '同じボタンを押した回数で、その行の何番目の字かが決まる（2を3回なら、か行の3番目）。', '8は「や・ゆ・よ」、0は「わ・を・ん」の順。'],
  view: (d, h) => `<p class="rule">数字のまとまりごとに、押した回数で字を決めて読む。</p><div class="tiles">${d.code.map(x => `<span class="tile wide">${h.esc(x)}</span>`).join('')}</div>${h.share(0) ? `<div class="keypad">${KEYS.map(k => `<span><b>${k[0]}</b>${k[1]}</span>`).join('')}</div>` : h.other()}`
};
