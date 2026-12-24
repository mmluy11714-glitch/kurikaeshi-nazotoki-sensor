// 検算の共通部品
export const DIRS8 = [[0, 1], [1, 0], [1, 1], [-1, 1], [0, -1], [-1, 0], [-1, -1], [1, -1]];

// 枠（行=言葉、列=文字位置）に、印を重ならないように置く。hidden は◇用（順序を守る）
export function placeMarks(words, needs, hiddenWord, R, used0) {
  const used = new Set(used0 || []);
  const key = (i, q) => i + ',' + q;
  const diamonds = [];
  if (hiddenWord) {
    const cells = [];
    words.forEach((w, i) => [...w].forEach((c, q) => cells.push([i, q, c])));
    let ci = 0;
    for (const c of [...hiddenWord]) {
      const opts = [];
      for (let j = ci; j < cells.length; j++) if (cells[j][2] === c && !used.has(key(cells[j][0], cells[j][1]))) opts.push(j);
      if (!opts.length) return null;
      const j = opts[Math.min(opts.length - 1, R.int(0, 1))];
      diamonds.push([cells[j][0], cells[j][1]]); used.add(key(cells[j][0], cells[j][1])); ci = j + 1;
    }
  }
  const sets = [];
  for (const need of needs) {
    const marks = [];
    for (const [o, ch] of [...need].entries()) {
      const opts = [];
      words.forEach((w, i) => [...w].forEach((c, q) => { if (c === ch && !used.has(key(i, q))) opts.push([i, q]); }));
      if (!opts.length) return null;
      const [i, q] = R.pick(opts); used.add(key(i, q)); marks.push({ i, q, o: o + 1 });
    }
    sets.push(marks);
  }
  return { diamonds, sets };
}
export function readMarks(words, marks, dir) {
  return marks.slice().sort((a, b) => (dir === 'desc' ? b.o - a.o : a.o - b.o)).map(m => [...(words[m.i] || '')][m.q] || '?').join('');
}
// 盤面の8方向で、長さ minLen 以上の辞書語を全部探す（[word, r, c, dir]）
export function scanWords(grid, dict, minLen = 3) {
  const H = grid.length, W = grid[0].length, out = [];
  for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) for (const [dr, dc] of DIRS8) {
    let s = '', rr = r, cc = c;
    while (rr >= 0 && rr < H && cc >= 0 && cc < W) {
      s += grid[rr][cc] || '';
      if ([...s].length >= minLen && dict.has(s)) out.push([s, r, c, dr, dc]);
      rr += dr; cc += dc;
    }
  }
  return out;
}
export const uniq = a => [...new Set(a)];
