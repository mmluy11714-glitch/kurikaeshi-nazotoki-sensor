// 拾い文字：絵の名前（マスの数で読みが1つに決まる）の、印のマスの文字を上から拾う
const SHAPES = ['●', '■', '▲', '◆', '★'];
// 絵文字ごとに、その文字数の読みが1つだけのもの
export function namesOf(dict) {
  if (dict._names) return dict._names;
  const out = [];
  for (const e of dict.emojiList) {
    const byLen = new Map(); e.yomi.forEach(y => byLen.set([...y].length, (byLen.get([...y].length) || []).concat(y)));
    for (const [len, ys] of byLen) if (ys.length === 1 && len >= 2 && len <= 6) out.push({ emoji: e.emoji, yomi: ys[0], len });
  }
  // 同じ絵文字が別の項目にもあると読みが割れるので外す
  const cnt = new Map(); dict.emojiList.forEach(e => cnt.set(e.emoji, (cnt.get(e.emoji) || 0) + 1));
  return (dict._names = out.filter(o => cnt.get(o.emoji) === 1));
}
export function nameSolve(dict, emoji, len) {
  return dict.emojiList.filter(e => e.emoji === emoji).flatMap(e => e.yomi).filter(y => [...y].length === len);
}
export default {
  id: 'hiroi_moji', name: '拾い文字', tier: 'small', knowledge: false,
  ok(w, { K, dict }) { const N = namesOf(dict); return K.chars(w).length >= 2 && K.chars(w).length <= 5 && K.chars(w).every(c => N.some(n => n.yomi.includes(c))); },
  gen(ans, R, { K, dict }) {
    const N = namesOf(dict), used = new Set(), rows = [];
    for (const c of K.chars(ans)) {
      const opts = N.filter(n => !used.has(n.emoji) && n.yomi !== ans && [...n.yomi].includes(c));
      if (!opts.length) return null;
      const n = R.pick(opts); used.add(n.emoji);
      const qs = [...n.yomi].map((x, i) => (x === c ? i : -1)).filter(i => i >= 0);
      rows.push({ emoji: n.emoji, len: n.len, q: R.pick(qs) });
    }
    return { rows, shape: R.pick(SHAPES) };
  },
  solve(d, { dict }) {
    const out = [];
    for (const r of d.rows) { const ys = nameSolve(dict, r.emoji, r.len); if (ys.length !== 1) return []; out.push([...ys[0]][r.q]); }
    return [out.join('')];
  },
  hints: (d, ans, { dict }) => ['絵の名前を、マスの数のひらがなで書いてみよう。', `${d.shape}の付いたマスの文字を、上から順に拾う。`, `一つ目の絵は「${nameSolve(dict, d.rows[0].emoji, d.rows[0].len)[0]}」。`],
  view: (d, h) => `<p class="rule">絵の名前をマスに書き、印のついたマスの字を、上から順に拾う。</p><div class="pick">${d.rows.map((r, i) => `<div class="pick-row">${h.share(i) ? `<span class="big-emoji">${r.emoji}</span>` : '<span class="small">（ほかの人の画面）</span>'}<span class="cells">${[...Array(r.len).keys()].map(q => `<span class="cell${q === r.q ? ' hl' : ''}">${q === r.q ? `<span class="sym">${d.shape}</span>` : ''}</span>`).join('')}</span></div>`).join('')}</div>`
};
