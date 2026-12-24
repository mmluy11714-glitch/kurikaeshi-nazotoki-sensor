// 記号の名前（知識を使う謎）：記号の呼び名の最初の字を読む
export default {
  id: 'kigou', name: '記号の名前', tier: 'small', knowledge: true,
  ok: (w, { K, dict }) => K.chars(w).length <= 5 && K.chars(w).every(c => (dict.extra.symbol_names || []).some(s => s.yomi.every(y => y[0] === c))),
  gen(ans, R, { K, dict }) { const S = (dict.extra.symbol_names || []).filter(s => s.yomi.every(y => y[0] === s.yomi[0][0])); return { syms: K.chars(ans).map(c => R.pick(S.filter(s => s.yomi[0][0] === c)).symbol) }; },
  solve: (d, { dict }) => [d.syms.map(x => { const s = (dict.extra.symbol_names || []).find(e => e.symbol === x); return s ? s.yomi[0][0] : '?'; }).join('')],
  hints: () => ['キーボードにある記号の呼び名を思い出そう。', '呼び名の最初の字だけを使う。', '左から順に読む。'],
  view: (d, h) => `<div class="tiles">${d.syms.map(x => `<span class="tile">${h.esc(x)}</span>`).join('')}</div>`
};
