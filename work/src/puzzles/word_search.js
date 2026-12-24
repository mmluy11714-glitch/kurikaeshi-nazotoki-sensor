import { TOYS } from '../ui/toy.js';
// ワードサーチ：リストの言葉を消して、残ったマスを上から読む
// 日本語の感覚で読めるよう、言葉は「右へ・下へ・右下へ」だけ（逆向き・右から左は使わない）
const FWD = [[0, 1], [1, 0], [1, 1]];
function occurrences(grid, w) {
  const H = grid.length, W = grid[0].length, a = [...w], out = [];
  for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) for (const [dr, dc] of FWD) {
    let ok = true; const cells = [];
    for (let i = 0; i < a.length; i++) { const rr = r + dr * i, cc = c + dc * i; if (rr < 0 || rr >= H || cc < 0 || cc >= W || grid[rr][cc] !== a[i]) { ok = false; break; } cells.push(rr * W + cc); }
    if (ok) out.push(cells);
  }
  return out;
}
export function wsRemain(grid, words) {
  const W = grid[0].length, cov = new Set();
  for (const w of words) { const o = occurrences(grid, w); if (o.length !== 1) return null; o[0].forEach(x => cov.add(x)); }
  return grid.flat().filter((c, i) => !cov.has(i)).join('');
}
const wsSel = w => (w.dataset.sel ? w.dataset.sel.split(',').map(Number) : []);
const wsRedraw = w => { const sel = wsSel(w); w.querySelectorAll('[data-toy="ws_cell"]').forEach(b => { const k = sel.indexOf(+b.dataset.i); b.classList.toggle('on', k >= 0); b.querySelector('.ws-o').textContent = k >= 0 ? String(k + 1) : ''; }); };
TOYS.ws_cell = el => { const w = el.closest('.ws-wrap'), i = +el.dataset.i, sel = wsSel(w), k = sel.indexOf(i); w.dataset.sel = (k >= 0 ? sel.slice(0, k) : [...sel, i]).join(','); wsRedraw(w); };
TOYS.ws_word = el => { const on = el.dataset.f !== '1'; el.dataset.f = on ? '1' : ''; el.style.textDecoration = on ? 'line-through' : ''; el.style.opacity = on ? '.45' : ''; el.setAttribute('aria-pressed', on ? 'true' : 'false'); };
TOYS.ws_reset = el => { const w = el.closest('.ws-wrap'); w.dataset.sel = ''; wsRedraw(w); };
export default {
  id: 'word_search', name: 'ワードサーチ', tier: 'small',
  ok: (w, { K }) => K.chars(w).length >= 2 && K.chars(w).length <= 5,
  gen(ans, R, { K, dict }) {
    const a = K.chars(ans);
    for (let t = 0; t < 600; t++) {
      const S = a.length >= 4 ? 5 : 4;
      const g = [...Array(S)].map(() => Array(S).fill(null));
      const words = [];
      const pool = R.shuffle(dict.list.filter(e => e.len >= 3 && e.len <= Math.min(5, S) && e.kana !== ans));
      let empty = S * S;
      for (const e of pool) {
        if (empty <= a.length) break;
        const w = K.chars(e.kana);
        for (let tr = 0; tr < 20; tr++) {
          const [dr, dc] = R.pick(FWD), r0 = R.int(0, S - 1), c0 = R.int(0, S - 1);
          const cells = w.map((ch, i) => [r0 + dr * i, c0 + dc * i]);
          if (cells.some(([r, c]) => r < 0 || r >= S || c < 0 || c >= S)) continue;
          if (cells.some(([r, c], i) => g[r][c] !== null && g[r][c] !== w[i])) continue;
          const add = cells.filter(([r, c]) => g[r][c] === null).length;
          if (add === 0 || empty - add < a.length) continue;
          cells.forEach(([r, c], i) => { g[r][c] = w[i]; }); empty -= add; words.push(e.kana); break;
        }
        if (words.length >= 5) break;
      }
      if (empty !== a.length || words.length < 2) continue;
      let k = 0; for (let r = 0; r < S; r++) for (let c = 0; c < S; c++) if (g[r][c] === null) g[r][c] = a[k++];
      if (wsRemain(g, words) !== ans) continue;
      return { grid: g, words: R.shuffle(words) };
    }
    return null;
  },
  solve(d) { const r = wsRemain(d.grid, d.words); return r ? [r] : []; },
  hints: (d, ans) => ['リストの言葉を盤から探して消そう（右へ・下へ・右下へ、ふつうの向きで）。', '消えずに残ったマスを、上の段から、左から右へ読む。', `残る文字は「${[...ans][0]}」から始まる。`],
  view: (d, h) => { const W = d.grid[0].length; return `<style>.ws-wrap .ws-c{position:relative;display:flex;align-items:center;justify-content:center;aspect-ratio:1;min-height:44px;padding:0;border:1px solid var(--line);border-radius:6px;background:var(--box);font-size:20px;font-family:'Zen Old Mincho',serif;color:inherit;cursor:pointer}.ws-wrap .ws-c.on{background:#fde7a0;color:#22262e}</style><div class="ws-wrap" data-sel="">`
    + `<p class="small" style="font-size:13px;margin:2px 0 4px">下の言葉を盤から探す（右へ・下へ・右下へ）。字を押すと、押した順に線になる（線の途中の字をもう一度押すと、そこから先が外れる）。見つけた言葉は押すと消し線になる。消えずに残った字を、上の段から順に読む。</p>`
    + `<div style="display:grid;grid-template-columns:repeat(${W},minmax(0,44px));gap:4px;justify-content:center;margin:8px 0">${d.grid.flat().map((c, i) => `<button type="button" class="ws-c" data-toy="ws_cell" data-i="${i}" aria-label="マス${i + 1}を線に加える・外す"><span>${h.esc(c)}</span><b class="ws-o" style="position:absolute;top:0;right:3px;font-size:10px;color:#a0522d"></b></button>`).join('')}</div>`
    + `<div class="chips">${d.words.map((w, i) => h.share(i) ? `<button type="button" class="chip sm" data-toy="ws_word" data-f="" aria-pressed="false" style="cursor:pointer;font:inherit;color:inherit">${h.esc(w)}</button>` : '').join('')}${h.n > 1 ? '<span class="small">ほかの言葉は、ほかの人の画面</span>' : ''}</div>`
    + `<div style="text-align:center"><button type="button" data-toy="ws_reset" style="min-height:44px;min-width:130px;border:1px solid var(--line,#888);border-radius:8px;background:var(--box,transparent);color:inherit;font:inherit;cursor:pointer">線を消す</button></div></div>`; }
};
