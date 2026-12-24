// 反対の言葉（知識を使う謎）
const O = d => (d.extra.opposites || []);
export default {
  id: 'opposite', name: '反対の言葉', tier: 'small', knowledge: true,
  ok: (w, { dict, K }) => O(dict).filter(e => e.b === w && K.ok(e.a)).length >= 1,
  gen(ans, R, { dict, K }) { const e = R.pick(O(dict).filter(e => e.b === ans && K.ok(e.a))); const d = { a: e.a, len: [...ans].length }; const s = this.solve(d, { dict }); return s.length === 1 ? d : null; },
  solve: (d, { dict }) => [...new Set(O(dict).filter(e => e.a === d.a && [...e.b].length === d.len).map(e => e.b).concat(O(dict).filter(e => e.b === d.a && [...e.a].length === d.len).map(e => e.a)))],
  hints: () => ['左の言葉と反対の意味の言葉。', 'マスの数に合うものを考えよう。', '上と下、前と後ろのような組を思い出そう。'],
  view: (d, h) => `<div class="emorow"><span class="chip">${h.esc(d.a)}</span><span class="eq">⇔</span><span class="cells">${[...Array(d.len).keys()].map(() => '<span class="cell"></span>').join('')}</span></div>`
};
