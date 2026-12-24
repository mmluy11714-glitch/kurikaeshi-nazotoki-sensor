import { TOYS } from '../ui/toy.js';
// 輪っか（No144）：数字は、そのマスのまわりの辺のうち輪の線になる本数。輪の内側のマスの字を、左上から順に読む
import { okLen, svgOpen, txt } from './extra_a_util.js';
const N = 4;
let LOOPS = null;
const nb = i => { const r = Math.floor(i / N), c = i % N, o = []; if (r > 0) o.push(i - N); if (r < N - 1) o.push(i + N); if (c > 0) o.push(i - 1); if (c < N - 1) o.push(i + 1); return o; };
const connected = (set, cells) => { if (!cells.length) return false; const seen = new Set([cells[0]]), st = [cells[0]]; while (st.length) { const x = st.pop(); for (const y of nb(x)) if (set(y) && !seen.has(y)) { seen.add(y); st.push(y); } } return seen.size === cells.length; };
function loops() {
  if (LOOPS) return LOOPS; LOOPS = [];
  for (let m = 1; m < 1 << (N * N); m++) {
    const ins = i => !!(m >> i & 1), cells = [], out = []; for (let i = 0; i < N * N; i++) (ins(i) ? cells : out).push(i);
    if (cells.length < 2 || cells.length > 9 || !connected(ins, cells)) continue;
    // 外側（盤の外もふくむ）がひとつながり＝穴なし
    const outs = out.filter(i => { const r = Math.floor(i / N), c = i % N; return r === 0 || c === 0 || r === N - 1 || c === N - 1; });
    if (out.length) { const seen = new Set(), st = [...outs]; outs.forEach(x => seen.add(x)); while (st.length) { const x = st.pop(); for (const y of nb(x)) if (!ins(y) && !seen.has(y)) { seen.add(y); st.push(y); } } if (seen.size !== out.length) continue; }
    // 角で触れるだけ（たすきがけ）の形は輪にならない
    let pinch = false; for (let r = 0; r < N - 1 && !pinch; r++) for (let c = 0; c < N - 1; c++) { const a = ins(r * N + c), b = ins(r * N + c + 1), d = ins((r + 1) * N + c), e = ins((r + 1) * N + c + 1); if (a === e && b === d && a !== b) { pinch = true; break; } }
    if (pinch) continue;
    const clue = [...Array(N * N)].map((_, i) => { const r = Math.floor(i / N), c = i % N; let k = 0; for (const [a, b] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) { const x = r + a, y = c + b, o = x < 0 || x >= N || y < 0 || y >= N ? false : ins(x * N + y); if (o !== ins(i)) k++; } return k; });
    LOOPS.push({ cells, clue });
  }
  return LOOPS;
}
const match = (clues, L) => clues.every((q, i) => q < 0 || L.clue[i] === q);
TOYS.slither_cell = el => { const on = el.dataset.on === '1' ? '' : '1'; el.dataset.on = on; el.querySelector('.sl-r').style.fill = on ? '#bcd8f5' : ''; };
export default {
  id: 'slither', name: '輪っか', tier: 'small', ok: okLen(3, 5),
  gen(ans, R, { K }) {
    const A = K.chars(ans), pool = loops().filter(L => L.cells.length === A.length);
    if (!pool.length) return null;
    const L = R.pick(pool), letters = Array(N * N).fill(null), rest = R.shuffle(K.G.filter(c => !A.includes(c)));
    for (let i = 0; i < N * N; i++) letters[i] = L.cells.includes(i) ? A[L.cells.indexOf(i)] : rest.pop();
    let clues = L.clue.slice(); const all = loops();
    for (const i of R.shuffle([...Array(N * N).keys()])) { const t = clues.slice(); t[i] = -1; if (all.filter(x => match(t, x)).length === 1) clues = t; }
    return { clues, letters };
  },
  solve(d) { const s = loops().filter(L => match(d.clues, L)); return s.length === 1 ? [s[0].cells.map(i => d.letters[i]).join('')] : []; },
  hints: () => ['数字の0と3のマスから、線の通り道を決めていく。', '0のマスは、まわりに線がない。大きい数字のマスから、線の通り道を決めていく。', '輪の内側になるマスの字を、上の段から、左から右へ読む。'],
  view(d) {
    const cs = 42, m = 14, W = N * cs + m * 2;
    let s = svgOpen(W, W);
    d.letters.forEach((c, i) => { const r = Math.floor(i / N), k = i % N, x = m + k * cs, y = m + r * cs; s += `<g data-toy="slither_cell" data-i="${i}" data-on="" style="cursor:pointer" aria-label="マス${i + 1}を内側として塗る・消す"><rect class="sl-r" x="${x}" y="${y}" width="${cs}" height="${cs}" fill="var(--box)" stroke="var(--line)" stroke-width="1"/>` + txt(x + cs / 2 + 4, y + cs / 2 + 3, c, 20) + (d.clues[i] >= 0 ? `<circle cx="${x + 9}" cy="${y + 9}" r="8" fill="var(--acc)"/>` + txt(x + 9, y + 9.5, d.clues[i], 12, '#fff', 'font-weight="700"') : '') + '</g>'; });
    for (let r = 0; r <= N; r++) for (let k = 0; k <= N; k++) s += `<circle cx="${m + k * cs}" cy="${m + r * cs}" r="3" fill="currentColor"/>`;
    return '<div class="sl-wrap"><div class="cap" style="font-size:13px;color:var(--ink)">輪は1本のつながった線で、盤の中の線をたどって1周する。数字は、そのマスの4辺のうち輪の線が通る辺の数。マスを押すと、輪の内側として塗れる（もう一度押すと消える）。塗った範囲の境目が輪の線になる。輪の内側のマスの字を、上の段から順に読む。</div>' + s + '</svg></div>';
  }
};
