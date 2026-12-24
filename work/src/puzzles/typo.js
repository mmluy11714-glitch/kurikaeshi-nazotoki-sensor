// 誤字：どの言葉にも1文字だけ間違いがある。間違っている字を、上から順に読む
const fixes = (w, K, dict) => { const a = K.chars(w), qs = new Set(); a.forEach((c, q) => { for (const x of K.G) if (x !== c) { const b = a.slice(); b[q] = x; if (dict.has(b.join(''))) { qs.add(q); break; } } }); return [...qs]; };
export default {
  id: 'typo', name: '誤字', tier: 'small',
  ok: (w, { K }) => K.chars(w).length >= 3 && K.chars(w).length <= 5,
  gen(ans, R, { K, dict }) {
    const A = K.chars(ans), rows = [];
    for (const c of A) {
      let got = null;
      for (const e of R.shuffle(dict.list.filter(e => e.len >= 3 && e.len <= 4)).slice(0, 60)) {
        const a = K.chars(e.kana), q = R.int(0, a.length - 1);
        if (a[q] === c) continue;
        const b = a.slice(); b[q] = c; const w = b.join('');
        if (dict.has(w) || rows.includes(w)) continue;
        const f = fixes(w, K, dict);
        if (f.length === 1 && f[0] === q) { got = w; break; }
      }
      if (!got) return null;
      rows.push(got);
    }
    return { rows };
  },
  solve(d, { K, dict }) { const out = []; for (const w of d.rows) { const f = fixes(w, K, dict); if (f.length !== 1) return []; out.push(K.chars(w)[f[0]]); } return [out.join('')]; },
  hints: () => ['どれも、よく知っている言葉に似ている。', 'どの言葉にも、1文字だけ間違った字が混じっている。正しい言葉を思い浮かべよう。', '間違っている方の字を、上から順に読む。'],
  view: (d, h) => `<p class="small" style="font-size:13px;margin:2px 0 4px">どの言葉も1字だけ間違っている。間違っている字を、上から順に読む。</p><div class="chips col">${d.rows.map((w, i) => h.share(i) ? `<span class="chip">${h.esc(w)}</span>` : '<span class="small">（ほかの人の画面）</span>').join('')}</div>`
};
