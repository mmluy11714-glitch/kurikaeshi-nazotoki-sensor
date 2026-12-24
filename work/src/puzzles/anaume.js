// 穴埋め：□に同じ字を入れると、どちらも言葉になる。□に入る字を上から順に読む
const fills = (ws, K, dict) => K.G.filter(x => ws.every(w => dict.has(w.replace('□', x))));
export default {
  id: 'anaume', name: '穴埋め', tier: 'small',
  ok: (w, { K }) => K.chars(w).length >= 3 && K.chars(w).length <= 5,
  gen(ans, R, { K, dict }) {
    const rows = [];
    for (const c of K.chars(ans)) {
      const pool = R.shuffle(dict.list.filter(e => e.len >= 3 && e.len <= 4 && e.kana.includes(c) && !e.kana.includes(ans) && !ans.includes(e.kana)));
      let got = null;
      for (let i = 0; i + 1 < Math.min(pool.length, 40) && !got; i++) for (let j = i + 1; j < Math.min(pool.length, 40) && !got; j++) {
        const pr = [pool[i].kana, pool[j].kana].map(w => { const a = K.chars(w); const q = a.indexOf(c); a[q] = '□'; return a.join(''); });
        if (pr[0] === pr[1]) continue;
        const f = fills(pr, K, dict); if (f.length === 1 && f[0] === c) got = pr;
      }
      if (!got) return null; rows.push(got);
    }
    return { rows };
  },
  solve(d, { K, dict }) { const out = []; for (const pr of d.rows) { const f = fills(pr, K, dict); if (f.length !== 1) return []; out.push(f[0]); } return [out.join('')]; },
  hints: () => ['どの段も、2つの言葉の□に同じ字が入る。', '□に入れると、2つとも知っている言葉になる字を探そう。', '□に入った字を上の段から順に読む。'],
  view: (d, h) => `<p class="rule">□に同じ字を入れて、どの段の2つの言葉も完成させる。□の字を上の段から順に読む。</p><div class="chips col">${d.rows.map((pr, i) => h.share(i) ? `<span class="chip">${pr.map(h.esc).join('　／　')}</span>` : '<span class="small">（ほかの人の画面）</span>').join('')}</div>`
};
