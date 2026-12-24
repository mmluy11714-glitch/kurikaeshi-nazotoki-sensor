// 印のあいだ：行ごとに○のついた字を上から読む。最初の字と最後の字はあいだの目印で、答えはそのあいだ
export default {
  id: 'aida', name: '印のあいだ', tier: 'small',
  ok: (w, { K }) => K.chars(w).length >= 2 && K.chars(w).length <= 4,
  gen(ans, R, { K, dict }) {
    const A = K.chars(ans);
    for (let t = 0; t < 60; t++) {
      const X = R.pick(K.G.slice(0, 45)), Y = R.pick(K.G.slice(0, 45));
      const seq = [X, ...A, Y];
      const rows = []; const used = new Set([ans]);
      for (const c of seq) {
        const pool = dict.list.filter(e => e.len >= 3 && e.len <= 6 && e.kana.includes(c) && !used.has(e.kana));
        if (!pool.length) { rows.length = 0; break; }
        const e = R.pick(pool); used.add(e.kana);
        const idx = K.chars(e.kana).map((x, i) => (x === c ? i : -1)).filter(i => i >= 0);
        rows.push({ w: e.kana, p: R.pick(idx) });
      }
      if (rows.length === seq.length) return { rows, X, Y };
    }
    return null;
  },
  solve: d => [d.rows.slice(1, -1).map(r => [...r.w][r.p]).join('')],
  hints: (d, ans) => [
    '各行に、○のついた字がある。上から順に読んでみよう。',
    `読んだ字の最初は「${d.X}」、最後は「${d.Y}」。この2つはあいだの目印で、答えにはならない。`,
    `答えは「${[...ans][0]}」で始まる${[...ans].length}文字。`
  ],
  view: (d, h) => `<div class="memo" style="text-align:center;line-height:2.1">${d.rows.map(r => `<div style="font-size:21px;letter-spacing:.1em">${[...r.w].map((c, i) => (i === r.p ? `<span style="display:inline-block;width:1.5em;height:1.5em;line-height:1.5em;border:2px solid var(--acc,#c0392b);border-radius:50%;letter-spacing:0">${h.esc(c)}</span>` : h.esc(c))).join('')}</div>`).join('')}</div>
    <p class="rule">○の字を上から読む。「${h.esc(d.X)}」と「${h.esc(d.Y)}」の、あいだ</p>`
};
