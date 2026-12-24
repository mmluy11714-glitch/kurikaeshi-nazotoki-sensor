// 同じ読みの絵：絵文字が2〜3つ。どれも同じ読みになる言葉
const usable = dict => {
  if (dict._homo) return dict._homo;
  const out = [];
  for (const e of dict.extra.homophones || []) {
    if (e.dark) continue;
    const ms = e.meanings.filter(m => m.emoji && !m.dark && !m.nojm);
    if (ms.length >= 2) out.push({ yomi: e.yomi, emojis: ms.map(m => m.emoji) });
  }
  return (dict._homo = out);
};
export default {
  id: 'homophone', name: '同じ読みの絵', tier: 'small', knowledge: false,
  ok: (w, { dict }) => usable(dict).some(e => e.yomi === w),
  gen(ans, R, { dict }) {
    const e = usable(dict).find(x => x.yomi === ans);
    const em = R.shuffle(e.emojis).slice(0, Math.min(3, e.emojis.length));
    const d = { emojis: em, len: [...ans].length };
    const s = this.solve(d, { dict });
    return s.length === 1 && s[0] === ans ? d : null;
  },
  solve: (d, { dict }) => usable(dict).filter(e => [...e.yomi].length === d.len && d.emojis.every(x => e.emojis.includes(x))).map(e => e.yomi),
  hints: () => ['まず絵を1つ選んで、読み方をひらがなで書き出してみる。', '漢字にすると別々の言葉だが、ひらがなにすると同じになる。', 'マスの数の読みで、全部の絵に当てはまる言葉を探そう。'],
  view: (d, h) => `<p class="small" style="font-size:13px;margin:2px 0 4px">どの絵も同じ読み方の言葉で表せる。全部に当てはまる言葉を、ひらがなで答える。</p><div class="emorow">${d.emojis.map((e, i) => h.share(i) ? `<span class="big-emoji">${e}</span>` : '<span class="small">（ほかの人）</span>').join('<span class="eq">＝</span>')}</div>
    <div class="cells">${[...Array(d.len).keys()].map(() => '<span class="cell"></span>').join('')}</div>`
};
