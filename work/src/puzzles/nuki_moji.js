// 抜き文字：答えの間に同じ文字を混ぜ、例の1組から「どの文字を抜くか」を読ませる
const strip = (s, c) => [...s].filter(x => x !== c).join('');
function insert(w, X, k, R) {
  const a = [...w];
  for (let i = 0; i < k; i++) a.splice(R.int(0, a.length), 0, X);
  return a.join('');
}
export default {
  id: 'nuki_moji', name: '抜き文字', tier: 'small',
  ok: (w, { K }) => K.chars(w).length >= 2 && K.chars(w).length <= 5,
  gen(ans, R, { K, dict }) {
    for (let t = 0; t < 80; t++) {
      const X = R.pick(K.G.slice(0, 45).filter(c => !ans.includes(c)));
      const s = insert(ans, X, R.int(2, 3), R);
      const exW = R.pick(dict.list.filter(e => e.len >= 3 && e.len <= 4 && !e.kana.includes(X) && e.kana !== ans)).kana;
      const exS = insert(exW, X, R.int(1, 2), R);
      const d = { s: [...s], ex: exW, exS: [...exS], X, tanuki: X === 'た' };
      // 例の1組から決まる「抜く文字」が1つだけで、ほかの文字を抜いても辞書の言葉ができないこと
      const cand = [...new Set(exS)].filter(c => strip(exS, c) === exW);
      if (cand.length !== 1) continue;
      const alt = [...new Set(s)].filter(c => c !== X && dict.has(strip(s, c)));
      if (alt.length) continue;
      return d;
    }
    return null;
  },
  solve(d) {
    const exS = d.exS.join(''), s = d.s.join('');
    return [...new Set([...new Set(d.exS)].filter(c => strip(exS, c) === d.ex).map(c => strip(s, c)))];
  },
  hints: (d, ans) => [
    '例の2つを見比べて、消えた文字を探そう。',
    `「${d.X}」を全部抜いて読む。`,
    `答えは「${[...ans][0]}」で始まる${[...ans].length}文字。`
  ],
  view: (d, h) => `<p class="rule">例と同じきまりで字を消すと、何と読めるか。</p><div class="tiles">${d.s.map(c => `<span class="tile">${h.esc(c)}</span>`).join('')}</div>
    ${h.share(0) ? `<div class="memo">${d.tanuki ? '<span class="big-emoji">🦝</span> ' : ''}「${h.esc(d.exS.join(''))}」→「${h.esc(d.ex)}」</div>` : h.other()}`
};
