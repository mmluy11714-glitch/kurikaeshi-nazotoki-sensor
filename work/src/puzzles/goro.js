// 語呂合わせ（知識を使う謎）：数字を読み替える
const G = d => (d.extra.goro || []);
export default {
  id: 'goro', name: '語呂合わせ', tier: 'small', knowledge: true,
  ok: (w, { dict }) => G(dict).filter(e => e.yomi === w).length === 1,
  gen(ans, R, { dict }) { const e = G(dict).find(x => x.yomi === ans); const d = { num: e.num, len: [...ans].length }; return this.solve(d, { dict }).length === 1 ? d : null; },
  solve: (d, { dict }) => G(dict).filter(e => e.num === d.num && [...e.yomi].length === d.len).map(e => e.yomi),
  hints: () => ['数字を、ことばの音に読み替える。', '0は「お」、1は「い」、4は「し」のように読む。', '文字数のマスに合う言葉を探そう。'],
  view: (d, h) => `<p class="small" style="font-size:13px;margin:2px 0 4px">数字を、ことばの音（語呂）に読み替え、マスの数に合う言葉を答える。</p><div class="morse">${h.esc(d.num)}</div><div class="cells">${[...Array(d.len).keys()].map(() => '<span class="cell"></span>').join('')}</div>`
};
