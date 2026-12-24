// 当てっこ：同じ文字数の言葉で試した結果（●＝字も場所も合う、○＝字だけ合う）から、隠れた言葉を当てる
const score = (g, s) => { let hit = 0, blow = 0; g.forEach((c, i) => { if (s[i] === c) hit++; else if (s.includes(c)) blow++; }); return [hit, blow]; };
export default {
  id: 'hitblow', name: '当てっこ', tier: 'small',
  ok: (w, { K }) => K.chars(w).length >= 3 && K.chars(w).length <= 4 && new Set(K.chars(w)).size === K.chars(w).length,
  gen(ans, R, { K, dict }) {
    const a = K.chars(ans), pool = dict.full.filter(e => K.chars(e.kana).length === a.length && e.kana !== ans);
    const guesses = [];
    for (let t = 0; t < 8; t++) {
      const cands = dict.full.filter(e => K.chars(e.kana).length === a.length && guesses.every(([g, s]) => score(K.chars(g), K.chars(e.kana)).join() === s.join()));
      if (cands.length === 1 && guesses.length >= 2) break;
      const g = R.pick(pool.filter(e => !guesses.some(x => x[0] === e.kana) && score(K.chars(e.kana), a).join() !== '0,0' ? true : R() < 0.15)).kana;
      guesses.push([g, score(K.chars(g), a)]);
    }
    const d = { guesses, len: a.length };
    const s = this.solve(d, { K, dict }); return s.length === 1 && s[0] === ans && guesses.length <= 6 ? d : null;
  },
  solve: (d, { K, dict }) => dict.full.filter(e => K.chars(e.kana).length === d.len && d.guesses.every(([g, s]) => score(K.chars(g), K.chars(e.kana)).join() === s.join())).map(e => e.kana),
  hints: () => ['●は「字も場所も合っている」、○は「字は入っているが場所が違う」。', '●○が0の試しに出た字は、答えに入っていない。', `答えは${'？'}文字の、ふだん使う言葉。`],
  view: (d, h) => `<div class="pairs">${d.guesses.map(([g, [hit, blow]], i) => h.share(i) ? `<div>${h.esc(g)}　${'●'.repeat(hit)}${'○'.repeat(blow)}${hit + blow ? '' : '（なし）'}</div>` : '<div class="small">（ほかの人の画面）</div>').join('')}<div class="small">●＝字も場所も合う、○＝字は入っているが場所が違う</div><div><b>${'□'.repeat(d.len)}</b> は？</div></div>`
};
