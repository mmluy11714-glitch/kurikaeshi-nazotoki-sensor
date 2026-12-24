// ワードラダー：上の言葉から1文字ずつ変えて下の言葉へ。間の段に入る言葉
const dist = (a, b) => [...a].filter((c, i) => c !== [...b][i]).length;
const mids = (dict, s, e, len, tag) => dict.full.filter(x => x.len === len && x.kana !== s && x.kana !== e && x.tags[0] === tag && dist(x.kana, s) === 1 && dist(x.kana, e) === 1).map(x => x.kana);
export default {
  id: 'ladder', name: 'ワードラダー', tier: 'small', knowledge: false,
  ok: (w, { K }) => K.chars(w).length >= 3 && K.chars(w).length <= 4,
  gen(ans, R, { K, dict }) {
    const len = K.chars(ans).length, tag = dict.tag.get(ans);
    const near = dict.full.filter(x => x.len === len && x.kana !== ans && dist(x.kana, ans) === 1);
    for (const s of R.shuffle(near)) for (const e of R.shuffle(near)) {
      if (s.kana === e.kana || dist(s.kana, e.kana) !== 2) continue;
      const m = mids(dict, s.kana, e.kana, len, tag);
      if (m.length === 1 && m[0] === ans) return { top: s.kana, bottom: e.kana, len, tag };
    }
    return null;
  },
  solve: (d, { dict }) => mids(dict, d.top, d.bottom, d.len, d.tag),
  hints: (d, ans) => ['上から下へ、1段ごとに1文字だけ変わる。', `上の言葉と1文字、下の言葉とも1文字だけ違う【${d.tag}】の言葉。`, `答えは「${[...ans][0]}」で始まる。`],
  view: (d, h) => `<p class="small" style="font-size:13px;margin:2px 0 4px">上と下の言葉の間に、1段ごとに1字だけ変わる言葉を入れる。</p><div class="ladder"><div class="tiles">${[...d.top].map(c => `<span class="tile">${h.esc(c)}</span>`).join('')}</div>
    <div class="tiles">${[...Array(d.len).keys()].map(() => '<span class="tile blank"></span>').join('')}${h.share(0) ? `<span class="small">【${h.esc(d.tag)}】</span>` : ''}</div>
    <div class="tiles">${[...d.bottom].map(c => `<span class="tile">${h.esc(c)}</span>`).join('')}</div></div>`
};
