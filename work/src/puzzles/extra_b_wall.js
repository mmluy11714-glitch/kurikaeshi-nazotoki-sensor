// 塗り壁：数字は島の大きさ。島以外を壁として塗る。壁のマスの下線の字を読む
import { cs, UL, gridHtml, note, placeStars, readStars, nb4 } from './extra_b_util.js';
import { TOYS } from '../ui/toy.js';
// 壁のマスを押すと、灰色に塗る・戻す（紙の代わり。正誤は出さない）
TOYS.wall_cell = el => { const on = el.dataset.p !== '1'; el.dataset.p = on ? '1' : '0'; el.querySelector('.wl-p').style.display = on ? 'block' : 'none'; };
const S = 4, N = 16;
const NB = [...Array(N).keys()].map(i => nb4.map(([dr, dc]) => [Math.floor(i / S) + dr, i % S + dc]).filter(([r, c]) => r >= 0 && r < S && c >= 0 && c < S).map(([r, c]) => r * S + c));
function comps(inSet) { const seen = Array(N).fill(false), out = []; for (let i = 0; i < N; i++) if (inSet[i] && !seen[i]) { const q = [i]; seen[i] = true; const c = []; while (q.length) { const x = q.pop(); c.push(x); NB[x].forEach(y => { if (inSet[y] && !seen[y]) { seen[y] = true; q.push(y); } }); } out.push(c); } return out; }
const no2x2 = w => { for (let r = 0; r < S - 1; r++) for (let c = 0; c < S - 1; c++) { const i = r * S + c; if (w[i] && w[i + 1] && w[i + S] && w[i + S + 1]) return false; } return true; };
function validWall(w, nums) {
  if (!no2x2(w)) return false;
  if (comps(w).length !== 1) return false;
  const land = w.map(x => !x), cs_ = comps(land);
  return cs_.length === nums.length && cs_.every(c => { const n = nums.filter(([i]) => c.includes(i)); return n.length === 1 && n[0][1] === c.length; });
}
function solveWall(nums, lim = 2) {
  const total = nums.reduce((a, [, n]) => a + n, 0), wn = N - total, res = [];
  const free = [...Array(N).keys()].filter(i => !nums.some(([j]) => j === i));
  (function go(k, chosen) {
    if (res.length >= lim) return;
    if (chosen.length === wn) { const w = Array(N).fill(false); chosen.forEach(i => { w[i] = true; }); if (validWall(w, nums)) res.push(w); return; }
    if (free.length - k < wn - chosen.length) return;
    chosen.push(free[k]); go(k + 1, chosen); chosen.pop(); go(k + 1, chosen);
  })(0, []);
  return res;
}
export default {
  id: 'wall', name: '塗り壁', tier: 'small',
  ok: (w, { K }) => K.chars(w).length >= 3 && K.chars(w).length <= 5,
  gen(ans, R, { K }) {
    for (let t = 0; t < 120; t++) {
      const wn = R.int(7, 9); const w = Array(N).fill(false); let s = R.int(0, N - 1); w[s] = true; const cells = [s];
      while (cells.length < wn) { const fr = cells.flatMap(i => NB[i]).filter(i => !w[i]); if (!fr.length) break; const x = R.pick(fr); w[x] = true; cells.push(x); }
      if (cells.length < wn || !no2x2(w)) continue;
      const lands = comps(w.map(x => !x)); if (lands.length < 2 || lands.length > 4) continue;
      const nums = lands.map(c => [R.pick(c), c.length]).sort((a, b) => a[0] - b[0]);
      if (solveWall(nums).length !== 1) continue;
      const wallCells = cells.slice().sort((a, b) => a - b), islandCells = [...Array(N).keys()].filter(i => !w[i] && !nums.some(([j]) => j === i));
      const pl = placeStars(R, K, ans, N, wallCells, R.shuffle(islandCells).slice(0, 2)); if (!pl) continue;
      const d = { nums, letters: pl.letters, star: pl.star };
      const sl = this.solve(d); if (sl.length === 1 && sl[0] === ans) return d;
    }
    return null;
  },
  solve(d) { const s = solveWall(d.nums); if (s.length !== 1) return []; return [readStars(d, [...Array(N).keys()].filter(i => s[0][i]))]; },
  hints: () => ['数字のマスは島の大きさ（つながるマスの数）。島は数字を1つだけ含む。', '壁（塗るマス）は全部つながり、2×2の塊にはならない。島どうしは壁で分ける。', '壁になったマスのうち、字に下線があるものを左上から右へ読む（島の下線は読まない）。'],
  view: (d, h) => `${note('数字＝島の大きさ。島でないマスを壁にする。壁のマスの下線の字を、左上から右へ読む')}${gridHtml(S, 52, [...Array(N).keys()].map(i => { const n = d.nums.find(x => x[0] === i); return n ? `<div style="${cs(52, 'background:#cde;font-weight:700;')}">${n[1]}</div>` : `<div data-toy="wall_cell" data-p="0" role="button" aria-label="このマスを塗る・戻す" style="${cs(52, 'cursor:pointer;')}"><i class="wl-p" style="position:absolute;inset:0;background:rgba(40,40,40,.3);display:none;pointer-events:none"></i><span style="position:relative;${d.star[i] ? UL : ''}">${h.esc(d.letters[i])}</span></div>` }))}`
};
