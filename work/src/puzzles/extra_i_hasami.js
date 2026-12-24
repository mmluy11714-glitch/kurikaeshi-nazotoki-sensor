// 二文字のあいだ（結婚式の謎の「キミのアイダにあるものは？」から）：メニューや黒板のような一覧の文字から、
// 「X」と「Y」にはさまれた、ある分類の言葉を1行から1字ずつ拾って見つける。舞台に合わせて、一覧の枠（黒板・メニュー・品書き…）が変わる
const SEQ = (K, A, X, Y) => [X, ...A, Y];
function paths(rows, K) { // 各行から1字ずつ選んだ全部の並び
  let acc = [[]];
  for (const w of rows) { const cs = [...new Set(K.chars(w))]; const nx = []; for (const a of acc) for (const c of cs) nx.push(a.concat(c)); acc = nx; if (acc.length > 40000) return null; }
  return acc.map(a => a.join(''));
}
function answers(rows, X, Y, tag, { K, dict }) {
  const ps = paths(rows, K); if (!ps) return [];
  const got = new Set();
  for (const s of ps) { const cs = K.chars(s); if (cs[0] === X && cs[cs.length - 1] === Y) { const m = cs.slice(1, -1).join(''); if (dict.tag.get(m) === tag) got.add(m); } }
  return [...got];
}
export const hasami = {
  id: 'hasami', name: '二文字のあいだ', tier: 'small', lv: 2,
  ok: (w, { K, dict }) => { const n = K.chars(w).length; return n >= 3 && n <= 4 && !!dict.tag.get(w); },
  gen(ans, R, ctx) {
    const { K, dict } = ctx, A = K.chars(ans), tag = dict.tag.get(ans);
    const pool0 = dict.list.filter(e => e.tags[0] === tag && e.len >= 3 && e.len <= 6 && e.kana !== ans);
    if (pool0.length < 8) return null;
    for (let t = 0; t < 80; t++) {
      const X = R.pick(K.G.slice(0, 45)), Y = R.pick(K.G.slice(0, 45)), seq = SEQ(K, A, X, Y), used = new Set(), rows = [];
      for (const c of seq) {
        const pool = pool0.filter(e => e.kana.includes(c) && !used.has(e.kana)); if (!pool.length) { rows.length = 0; break; }
        const e = R.pick(pool); used.add(e.kana); rows.push(e.kana);
      }
      if (rows.length !== seq.length) continue;
      const got = answers(rows, X, Y, tag, ctx);
      if (got.length === 1 && got[0] === ans) return { rows, X, Y, tag };
    }
    return null;
  },
  solve: (d, ctx) => answers(d.rows, d.X, d.Y, d.tag, ctx),
  hints: (d, ans) => [
    '1行から1字ずつ拾って、上から順につなげる。',
    `最初の字は「${d.X}」、最後の字は「${d.Y}」。そのあいだが、${d.tag}の言葉。`,
    `答えは「${[...ans][0]}」で始まる${[...ans].length}文字。`
  ],
  view: (d, h) => {
    const b = h.board || { name: '掲示板', head: '' };
    const k = b.skin, T = n => `url(assets/art/tex/t${String(n).padStart(2, '0')}.webp)`;
    return `<div class="boardf${k ? ' sk' : /黒板/.test(b.name) ? ' chalk' : ''}"${k ? ` style="background-image:${T(k.o)}"` : ''}><div class="bin ${k ? 'ink' + k.ink : ''}"${k ? ` style="background-image:${T(k.i)}"` : ''}><div class="bhead">${h.esc(b.head || '')}</div>${d.rows.map(r => `<div class="bl">${h.esc(r)}</div>`).join('')}</div></div>
    <p class="rule">「${h.esc(d.X)}」と「${h.esc(d.Y)}」のあいだにある、${h.esc(d.tag)}は？</p>`;
  }
};
export default hasami;
