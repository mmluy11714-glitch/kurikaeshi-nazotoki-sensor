// 連想（知識を使う謎）：3つの言葉から連想される言葉
const E = d => (d.extra.associations || []);
export default {
  id: 'assoc', name: '連想', tier: 'small', knowledge: true,
  ok: (w, { dict }) => E(dict).some(e => e.word === w),
  gen(ans, R, { dict }) {
    const e = E(dict).find(x => x.word === ans);
    for (let t = 0; t < 20; t++) { const pick = R.shuffle(e.assoc.filter(x => !x.includes(ans) && !ans.includes(x))).slice(0, 3); if (pick.length < 3) return null; const d = { words: pick, len: [...ans].length }; const s = this.solve(d, { dict }); if (s.length === 1 && s[0] === ans) return d; }
    return null;
  },
  solve: (d, { dict }) => E(dict).filter(e => [...e.word].length === d.len && d.words.every(w => e.assoc.includes(w))).map(e => e.word),
  hints: d => ['3つの言葉に共通して結びつくものは？', `${d.len}文字の言葉。`, '景色や場所を思い浮かべてみよう。'],
  view: (d, h) => `<div class="chips">${d.words.map((w, i) => h.share(i) ? `<span class="chip">${h.esc(w)}</span>` : '').join('')}</div><div class="cells">${[...Array(d.len).keys()].map(() => '<span class="cell"></span>').join('')}</div><p class="rule">3つの言葉に共通して結びつく言葉を、ひらがなで答えよ</p>`
};
