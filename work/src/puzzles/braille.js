// 点字（6点、清音だけ）：表と照らして読む
const dots = (arr, sz = 1) => {
  const on = new Set(arr), pos = [[1, 0, 0], [2, 0, 1], [3, 0, 2], [4, 1, 0], [5, 1, 1], [6, 1, 2]];
  return `<svg class="br" viewBox="0 0 20 30" width="${20 * sz}" height="${30 * sz}" aria-hidden="true">${pos.map(([n, x, y]) => `<circle cx="${5 + x * 10}" cy="${5 + y * 10}" r="3.4" ${on.has(n) ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width=".8" opacity=".35"'}/>`).join('')}</svg>`;
};
export default {
  id: 'braille', name: '点字', tier: 'small',
  ok: (w, { K }) => K.chars(w).length >= 2 && K.chars(w).length <= 4,
  gen(ans, R, { K, tables }) {
    const letters = [...new Set(K.chars(ans))];
    const decoys = R.shuffle(K.G.filter(c => !letters.includes(c))).slice(0, R.int(3, 5));
    let order = null;
    for (let t = 0; t < 30; t++) { order = R.shuffle(letters.concat(decoys)); const s = order.join(''); if (!s.includes(ans) && !s.includes([...ans].reverse().join(''))) break; }
    return { cells: K.chars(ans).map(c => tables.braille[c]), key: order.map(c => [c, tables.braille[c]]) };
  },
  solve(d) {
    const m = new Map(); for (const [c, b] of d.key) { const k = b.join(''); if (m.has(k)) return []; m.set(k, c); }
    const s = d.cells.map(b => m.get(b.join(''))); return s.every(Boolean) ? [s.join('')] : [];
  },
  hints: (d, ans) => ['黒い点の並びが1文字ずつ。', '下の表と点の位置を照らし合わせる。', `最初の文字は「${[...ans][0]}」。`],
  view: (d, h) => `<div class="brl">${d.cells.map(b => dots(b, 1.6)).join('')}</div>
    <div class="keytab">${d.key.map(([c, b], i) => h.share(i) ? `<span><b>${h.esc(c)}</b> ${dots(b, .9)}</span>` : '').join('')}${h.n > 1 ? '<span class="small">ほかの文字は、ほかの人の画面</span>' : ''}</div>`
};
