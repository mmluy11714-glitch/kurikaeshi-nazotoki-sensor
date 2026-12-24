// スケルトン：リストの言葉を、長さと交わる文字だけを頼りにマスへ入れる。★を数字の順に読む
export function skSolve(slots, words, limit = 3) {
  const fill = new Map(), used = new Array(words.length).fill(false), grids = new Set();
  const order = slots.map((s, i) => i).sort((a, b) => slots[b].len - slots[a].len);
  const cellsOf = s => [...Array(s.len).keys()].map(i => s.dir === 'h' ? [s.r, s.c + i] : [s.r + i, s.c]);
  (function rec(k) {
    if (grids.size >= limit) return;
    if (k === order.length) { grids.add(JSON.stringify([...fill.entries()].sort())); return; }
    const s = slots[order[k]], cells = cellsOf(s);
    for (let w = 0; w < words.length; w++) {
      if (used[w]) continue;
      const a = [...words[w]]; if (a.length !== s.len) continue;
      if (cells.some(([r, c], i) => fill.has(r + ',' + c) && fill.get(r + ',' + c) !== a[i])) continue;
      const added = [];
      cells.forEach(([r, c], i) => { const key = r + ',' + c; if (!fill.has(key)) { fill.set(key, a[i]); added.push(key); } });
      used[w] = true; rec(k + 1); used[w] = false;
      added.forEach(key => fill.delete(key));
    }
  })(0);
  return [...grids].map(g => new Map(JSON.parse(g)));
}
export default {
  id: 'skeleton', name: 'スケルトン', tier: 'small',
  ok: (w, { K }) => K.chars(w).length >= 3 && K.chars(w).length <= 4,
  gen(ans, R, { K, dict }) {
    const T = K.chars(ans);
    for (let t = 0; t < 300; t++) {
      const H = R.pick(dict.list.filter(e => e.len >= 4 && e.len <= 5 && e.kana !== ans)).kana, h = K.chars(H);
      const colSets = h.length === 5 ? [[0, 2, 4], [0, 2], [1, 3], [0, 3], [1, 4], [2, 4], [0, 4]] : [[0, 2], [1, 3], [0, 3]];
      const cols = R.pick(colSets);
      const used = new Set([H, ans]), verts = [];
      let ok = true;
      for (const col of cols) {
        const opts = dict.list.filter(e => e.len >= 3 && e.len <= 5 && !used.has(e.kana) && e.kana.includes(h[col]));
        if (!opts.length) { ok = false; break; }
        const v = R.pick(opts).kana; used.add(v);
        const ks = K.chars(v).map((x, i) => (x === h[col] ? i : -1)).filter(i => i >= 0);
        verts.push({ word: v, col, k: R.pick(ks) });
      }
      if (!ok) continue;
      const rH = Math.max(...verts.map(v => v.k));
      const slots = [{ dir: 'h', r: rH, c: 0, len: h.length }].concat(verts.map(v => ({ dir: 'v', r: rH - v.k, c: v.col, len: K.chars(v.word).length })));
      const rows = Math.max(...slots.map(s => (s.dir === 'v' ? s.r + s.len : s.r + 1)));
      const letters = new Map();
      [H, ...verts.map(v => v.word)].forEach((w, si) => { const s = slots[si]; K.chars(w).forEach((ch, i) => letters.set(s.dir === 'h' ? `${s.r},${s.c + i}` : `${s.r + i},${s.c}`, ch)); });
      // ★：答えの文字を別々のマスに置く
      const free = [...letters.entries()];
      const stars = []; const usedCell = new Set(); let fail = false;
      T.forEach((ch, o) => {
        const opts = free.filter(([key, c]) => c === ch && !usedCell.has(key));
        if (!opts.length) { fail = true; return; }
        const [key] = R.pick(opts); usedCell.add(key); const [r, c] = key.split(',').map(Number); stars.push({ r, c, o: o + 1 });
      });
      if (fail) continue;
      const words = R.shuffle([H, ...verts.map(v => v.word)]);
      const sols = skSolve(slots, words, 2);
      if (sols.length !== 1) continue;
      return { rows, cols: h.length, slots, words, stars };
    }
    return null;
  },
  solve(d) {
    return [...new Set(skSolve(d.slots, d.words, 3).map(m => d.stars.slice().sort((a, b) => a.o - b.o).map(s => m.get(`${s.r},${s.c}`) || '?').join('')))];
  },
  hints: (d, ans) => ['リストの言葉を全部マスに入れる。長さと、交わるマスの文字で決まる。', '一番長い言葉から入れてみよう。入ったら★の文字を数字の順に読む。', `答えは「${[...ans][0]}」で始まる。`],
  view(d, h) {
    const on = new Set(); d.slots.forEach(s => { for (let i = 0; i < s.len; i++) on.add(s.dir === 'h' ? `${s.r},${s.c + i}` : `${s.r + i},${s.c}`); });
    const cells = [];
    for (let r = 0; r < d.rows; r++) for (let c = 0; c < d.cols; c++) {
      const st = d.stars.find(s => s.r === r && s.c === c);
      cells.push(on.has(`${r},${c}`) ? `<span class="cell">${st ? `<span class="sym">★${st.o}</span>` : ''}</span>` : '<span class="void"></span>');
    }
    const byLen = d.words.slice().sort((a, b) => [...a].length - [...b].length || a.localeCompare(b, 'ja'));
    return `<p class="small">リストの言葉をすべてマスに入れる。★のマスの字を、番号の順に読む。</p><div class="skel" style="--w:${d.cols}">${cells.join('')}</div>
      <div class="chips">${byLen.map((w, i) => h.share(i) ? `<span class="chip sm">${h.esc(w)}</span>` : '').join('')}${h.n > 1 ? '<span class="small">ほかの言葉は、ほかの人の画面</span>' : ''}</div>`;
  }
};
