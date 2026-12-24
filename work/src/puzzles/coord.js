// 五十音の座標
export default {
  id: 'coord', name: '五十音の座標', tier: 'small',
  ok: () => true,
  gen(ans, R, { K }) {
    const ex = R.pick(['く', 'し', 'ね', 'み', 'る', 'ひ']);
    return { pairs: K.chars(ans).map(K.toCoord), ex, exC: K.toCoord(ex) };
  },
  solve(d, { K }) { const s = d.pairs.map(p => K.fromCoord(p[0], p[1])); return s.every(Boolean) ? [s.join('')] : []; },
  hints: (d, ans) => [
    '数字は2つで1組、1組が1文字。例の文字が五十音表のどこにあるか考えよう。',
    '前の数は行（あ行=1、か行=2…）、後ろの数は段（あ段=1〜お段=5）。や=8-1・ゆ=8-3・よ=8-5、わ=10-1・を=10-5、ん=11-1。',
    `最初の文字は「${[...ans][0]}」。`
  ],
  view: (d, h) => `<div class="chips">${d.pairs.map(x => `<span class="chip">${x[0]}-${x[1]}</span>`).join('')}</div>
    ${h.share(0) ? `<div class="memo">${h.esc(d.ex)} = ${d.exC[0]}-${d.exC[1]}</div>` : h.other()}`
};
