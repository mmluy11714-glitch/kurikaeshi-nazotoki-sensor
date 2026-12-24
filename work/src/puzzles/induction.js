// 例から決まりを見つける：例の2組と同じ変え方を、最後の言葉に当てはめる
const T = [
  { id: 'rev', f: (a) => a.slice().reverse() },
  { id: 'rotl', f: (a) => a.slice(1).concat(a[0]) },
  { id: 'rotr', f: (a) => [a[a.length - 1]].concat(a.slice(0, -1)) },
  { id: 'swap', f: (a) => { const b = a.slice(); [b[0], b[b.length - 1]] = [b[b.length - 1], b[0]]; return b; } },
  { id: 'pair', f: (a) => { const b = a.slice(); for (let i = 0; i + 1 < b.length; i += 2) [b[i], b[i + 1]] = [b[i + 1], b[i]]; return b; } }
];
const DESC = { rev: '最後の字から順に並べ直す', rotl: '先頭の字を最後へ回す', rotr: '最後の字を先頭へ回す', swap: '最初と最後の字を入れ替える', pair: '2文字ずつ前後を入れ替える' };
export default {
  id: 'induction', name: '例から決まり', tier: 'small', knowledge: false,
  ok: (w, { K }) => K.chars(w).length >= 3 && K.chars(w).length <= 5 && new Set(K.chars(w)).size === K.chars(w).length,
  gen(ans, R, { K, dict }) {
    for (let t = 0; t < 80; t++) {
      const tr = R.pick(T);
      const inv = T.find(x => x.id === (tr.id === 'rotl' ? 'rotr' : tr.id === 'rotr' ? 'rotl' : tr.id));
      const src = inv.f(K.chars(ans)).join('');
      if (src === ans) continue;
      const ex = R.shuffle(dict.list.filter(e => e.len === K.chars(ans).length && e.kana !== ans && new Set(K.chars(e.kana)).size === e.len)).slice(0, 2).map(e => e.kana);
      if (ex.length < 2) continue;
      const d = { ex: ex.map(w => [w, tr.f(K.chars(w)).join('')]), src, id: tr.id };
      const s = this.solve(d, { K });
      if (s.length === 1 && s[0] === ans) return d;
    }
    return null;
  },
  solve(d, { K }) { const out = new Set(); for (const t of T) if (d.ex.every(([a, b]) => t.f(K.chars(a)).join('') === b)) out.add(t.f(K.chars(d.src)).join('')); return [...out]; },
  hints: d => ['例の左と右で、文字がどう動いたかを見よう。', `決まりは「${DESC[d.id]}」。`, '同じ決まりを、最後の言葉に当てはめる。'],
  view: (d, h) => `<p class="small" style="font-size:13px;margin:2px 0 4px">例の左から右へ、文字がどう動いたかを見つけ、同じ動かし方を最後の言葉に当てはめる。</p><div class="pairs">${d.ex.map(([a, b], i) => h.share(i) ? `<div>${h.esc(a)} → ${h.esc(b)}</div>` : '<div class="small">（ほかの人の画面）</div>').join('')}<div><b>${h.esc(d.src)}</b> → ？</div></div>`
};
