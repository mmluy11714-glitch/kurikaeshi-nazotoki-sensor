// 7セグメント：光っている線から数字を読み、五十音の番号で文字にする
const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abdeg', 3: 'abcdg', 4: 'bcfg', 5: 'acdfg', 6: 'acdefg', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' };
const PATH = { a: 'M6 4h18', b: 'M26 6v16', c: 'M26 28v16', d: 'M6 46h18', e: 'M4 28v16', f: 'M4 6v16', g: 'M6 25h18' };
const digit = n => `<svg class="seg" viewBox="0 0 30 50" width="30" height="50" aria-hidden="true">${Object.keys(PATH).map(s => `<path d="${PATH[s]}" stroke="currentColor" stroke-width="4" stroke-linecap="round" opacity="${SEG[n].includes(s) ? 1 : 0.1}"/>`).join('')}</svg>`;
const NUM = ['①', '②', '③', '④', '⑤'];
export default {
  id: 'seg7', name: '7セグメント', tier: 'small', knowledge: false,
  ok: (w, { K }) => K.chars(w).length >= 2 && K.chars(w).length <= 5,
  gen: (ans, R, { K }) => ({ nums: K.chars(ans).map(c => K.gi(c) + 1) }),
  solve: (d, { K }) => [d.nums.map(n => K.G[n - 1] || '?').join('')],
  hints: d => ['光っている線は数字の形。', '数字を、五十音の何番目か（あ=1、い=2…ん=46）で文字にする。', `①の数は ${d.nums[0]}。`],
  view: (d, h) => `<div class="segs">${d.nums.map((n, i) => h.share(i) ? `<span class="segw"><span class="small">${NUM[i]}</span>${String(n).split('').map(x => digit(+x)).join('')}</span>` : `<span class="segw"><span class="small">${NUM[i]}（ほかの人）</span></span>`).join('')}</div><p class="rule">光っている数字を、表で字にして①から順に読む。（□ … あ=1、い=2 …）</p>`
};
