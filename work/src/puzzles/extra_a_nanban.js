// 何番目の名前（No140・知識）：えと・星座・昔の月の名・惑星の「何番目」の頭の字を拾う
const CAT = {
  えと: ['ね', 'うし', 'とら', 'う', 'たつ', 'み', 'うま', 'ひつじ', 'さる', 'とり', 'いぬ', 'い'],
  星座: ['おひつじ', 'おうし', 'ふたご', 'かに', 'しし', 'おとめ', 'てんびん', 'さそり', 'いて', 'やぎ', 'みずがめ', 'うお'],
  昔の月の名: ['むつき', 'きさらぎ', 'やよい', 'うづき', 'さつき', 'みなづき', 'ふみづき', 'はづき', 'ながつき', 'かんなづき', 'しもつき', 'しわす'],
  惑星: ['すいせい', 'きんせい', 'ちきゅう', 'かせい', 'もくせい', 'どせい', 'てんのうせい', 'かいおうせい']
};
const INFO = { えと: '子から順に（ねずみの年が1番目）', 星座: 'おひつじ座から順に（誕生日の順）', 昔の月の名: '1月から順に', 惑星: '太陽に近い順に' };
export default {
  id: 'nanban', name: '何番目の名前', tier: 'small', knowledge: true,
  ok: (w, { K }) => { const A = K.chars(w); return A.length >= 2 && A.length <= 5 && A.every(c => Object.values(CAT).some(l => l.some(x => [...x][0] === c))); },
  gen(ans, R, { K }) {
    const items = []; let lastCat = null;
    for (const c of K.chars(ans)) {
      const cands = []; for (const [cat, l] of Object.entries(CAT)) l.forEach((x, i) => { if ([...x][0] === c) cands.push([cat, i + 1]); });
      const pref = cands.filter(x => x[0] !== lastCat); const p = R.pick(pref.length ? pref : cands); lastCat = p[0]; items.push(p);
    }
    return { items };
  },
  solve: d => { const s = d.items.map(([cat, n]) => CAT[cat] && CAT[cat][n - 1] ? [...CAT[cat][n - 1]][0] : null); return s.every(Boolean) ? [s.join('')] : []; },
  hints: d => ['「えと」「星座」などの名前を、順番どおりに思い出す。', `順番の数え方：${[...new Set(d.items.map(x => x[0]))].map(c => c + '＝' + INFO[c]).join('／')}`, `「${d.items[0][0]}の${d.items[0][1]}番目」＝「${CAT[d.items[0][0]][d.items[0][1] - 1]}」。その頭の字を読む。`],
  view: (d, h) => `<p class="q" style="margin:2px 0;font-size:14px">名前の最初の字（ひらがな）を順に読む。</p><p class="small" style="margin:0 0 4px;font-size:12px;text-align:center">数え方：えとは子から、星座はおひつじ座から、昔の月は1月から、惑星は太陽に近い順。</p><div style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:6px 0">${d.items.map(([cat, n], i) => h.share(i) ? `<span style="border:1px solid var(--ink);border-radius:8px;background:var(--box);padding:4px 10px;text-align:center;line-height:1.4;min-width:76px"><span class="small">${'①②③④⑤'[i]}</span><br>${h.esc(cat)}<br><b style="font-size:20px">${n}番目</b></span>` : `<span class="small">${'①②③④⑤'[i]}（ほかの人の画面）</span>`).join('')}</div>`
};
