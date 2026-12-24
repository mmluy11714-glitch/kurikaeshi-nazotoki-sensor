// 音のことばの強さ（知識を使う謎）：同じテーマの音のことばを、弱い順に並べる。決まった番目の最初の字を読む
export default {
  id: 'onomato', name: '音のことば', tier: 'small', knowledge: true,
  ok: (w, { K, dict }) => K.chars(w).length <= 4 && K.chars(w).every(c => (dict.extra.onomatopoeia_scales || []).some(s => s.order.some(o => o[0] === c && K.ok(o[0])))),
  gen(ans, R, { K, dict }) { const S = dict.extra.onomatopoeia_scales || []; return { rows: K.chars(ans).map(c => { const s = R.pick(S.filter(s => s.order.some(o => o[0] === c))); const i = s.order.findIndex(o => o[0] === c); return { theme: s.theme, words: R.shuffle(s.order.slice()), k: i + 1 }; }) }; },
  solve: (d, { dict }) => { const S = dict.extra.onomatopoeia_scales || []; return [d.rows.map(r => { const s = S.find(x => x.theme === r.theme && x.order.every(o => r.words.includes(o))); return s ? s.order[r.k - 1][0] : '?'; }).join('')]; },
  hints: () => ['どの段も、同じテーマの音のことばが3つ。', '弱い・小さい順に並べ直す。', '並べた中の決まった番目のことばの、最初の字を読む。'],
  view: (d, h) => `<div class="pairs">${d.rows.map(r => `<div>【${h.esc(r.theme)}】${r.words.map(h.esc).join('・')}　→ 弱い順の${r.k}番目</div>`).join('')}</div>`
};
