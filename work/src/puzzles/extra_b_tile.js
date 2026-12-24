// 敷き詰め：決まった形のピースで盤を埋める。★のピースが覆うマスの字を読む
import { cs, gridHtml, note } from './extra_b_util.js';
const W = 4, N = 16;
const norm = cells => { const mr = Math.min(...cells.map(c => c[0])), mc = Math.min(...cells.map(c => c[1])); return cells.map(([r, c]) => [r - mr, c - mc]).sort((a, b) => a[0] - b[0] || a[1] - b[1]); };
const orients = cells => { const s = new Map(); let cur = cells; for (let f = 0; f < 2; f++) { for (let r = 0; r < 4; r++) { cur = cur.map(([r0, c0]) => [c0, -r0]); const n = norm(cur); s.set(n.join(';'), n); } cur = cur.map(([r0, c0]) => [r0, -c0]); } return [...s.values()]; };
const shapeKey = cells => orients(cells).map(o => o.join(';')).sort()[0];
function tilings(shapes, blocked, limit = 400) {
  const ors = shapes.map(orients); const board = Array(N).fill(-1); blocked.forEach((b, i) => { if (b) board[i] = -2; }); const res = []; const used = Array(shapes.length).fill(false);
  (function go() {
    if (res.length >= limit) return;
    const f = board.indexOf(-1); if (f < 0) { res.push(board.slice()); return; }
    const fr = Math.floor(f / W), fc = f % W;
    for (let p = 0; p < shapes.length; p++) if (!used[p]) for (const o of ors[p]) {
      const [ar, ac] = o[0]; const cells = o.map(([r, c]) => [r - ar + fr, c - ac + fc]);
      if (cells.every(([r, c]) => r >= 0 && r < 4 && c >= 0 && c < W && board[r * W + c] === -1)) { cells.forEach(([r, c]) => { board[r * W + c] = p; }); used[p] = true; go(); used[p] = false; cells.forEach(([r, c]) => { board[r * W + c] = -1; }); }
    }
  })();
  return res;
}
function partition(sizes, R) {
  const board = Array(N).fill(-1); const pieces = [];
  for (let p = 0; p < sizes.length; p++) {
    const free = board.map((v, i) => v < 0 ? i : -1).filter(i => i >= 0); if (!free.length) return null;
    let cells = [R.pick(free)]; board[cells[0]] = p;
    while (cells.length < sizes[p]) {
      const fr = []; cells.forEach(i => { const r = Math.floor(i / W), c = i % W; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dr, dc]) => { const rr = r + dr, cc = c + dc; if (rr >= 0 && rr < 4 && cc >= 0 && cc < W && board[rr * W + cc] < 0) fr.push(rr * W + cc); }); });
      if (!fr.length) return null; const x = R.pick(fr); board[x] = p; cells.push(x);
    }
    pieces.push(cells.map(i => [Math.floor(i / W), i % W]));
  }
  return board.every(v => v >= 0) ? pieces : null;
}
import { TOYS } from '../ui/toy.js';
const CELL_CSS = 'width:48px;height:48px;box-sizing:border-box;display:flex;align-items:center;justify-content:center;border:1px solid var(--line,#888);background:var(--box,transparent);font-size:20px;position:relative;margin:0;padding:0;font-family:inherit;color:inherit;';
const PCOL = p => (p === 0 ? '#e8a020' : '#7a9cc6');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// 盤のマス。placed＝置いたピース（{p, cells}）。覆われたマスは、そのピースの色になる
function tileBoard(letters, blocked, placed) {
  const owner = Array(N).fill(-1); placed.forEach(q => q.cells.forEach(([r, c]) => { owner[r * W + c] = q.p; }));
  return letters.map((c, i) => {
    if (blocked[i]) return `<div style="${CELL_CSS}background:#8a97a8;"></div>`;
    const o = owner[i];
    return `<button type="button" data-toy="tile_cell" data-i="${i}" aria-label="マス${i + 1}" style="${CELL_CSS}cursor:pointer;${o < 0 ? '' : `background:${PCOL(o)}66;`}">${esc(c)}</button>`;
  }).join('');
}
// ピースの形（セル座標の並び）を小さく描く
function tileMini(cells, p) {
  const ww = Math.max(...cells.map(c => c[1])) + 1, hh = Math.max(...cells.map(c => c[0])) + 1;
  const has = new Set(cells.map(([r, c]) => r * ww + c));
  let s = `<span style="display:inline-grid;grid-template-columns:repeat(${ww},12px);gap:1px">`;
  for (let i = 0; i < hh * ww; i++) s += `<i style="display:block;width:12px;height:12px;${has.has(i) ? 'background:' + PCOL(p) : ''}"></i>`;
  return s + '</span>';
}
const tileWrap = el => el.closest('.tile-wrap');
function tileMsg(w, t) { w.querySelector('.tile-msg').textContent = t; }
// 盤と、ピースの選び・置いた印を、状態（data-*）から描き直す
function tileRedraw(w) {
  const letters = JSON.parse(w.dataset.letters), blocked = JSON.parse(w.dataset.blocked), placed = JSON.parse(w.dataset.placed || '[]'), sel = w.dataset.sel;
  w.querySelector('.tile-board').innerHTML = tileBoard(letters, blocked, placed);
  w.querySelectorAll('[data-toy="tile_pick"]').forEach(b => {
    const p = +b.dataset.p, on = String(p) === sel;
    b.style.boxShadow = on ? '0 0 0 3px #e8a020' : '';
    b.style.opacity = placed.some(q => q.p === p) ? '.45' : '1';
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
}
TOYS.tile_pick = el => {
  const w = tileWrap(el), p = el.dataset.p;
  w.dataset.sel = w.dataset.sel === p ? '' : p;
  tileRedraw(w);
  tileMsg(w, w.dataset.sel === '' ? '' : '盤のマスをタップすると、ピースを置く（ピースの左上の角をそのマスに合わせる）');
};
// えらんだピースの向きを次へ（回す・裏返すを含む）。置いてあったら外れる
TOYS.tile_turn = el => {
  const w = tileWrap(el), p = w.dataset.sel;
  if (p === '') { tileMsg(w, '先にピースを1つえらぶ'); return; }
  const b = w.querySelector(`[data-toy="tile_pick"][data-p="${p}"]`), ors = JSON.parse(b.dataset.ors), o = (+b.dataset.o + 1) % ors.length;
  b.dataset.o = o; b.querySelector('.tm').innerHTML = tileMini(ors[o], +p);
  let placed = JSON.parse(w.dataset.placed || '[]'); const was = placed.some(q => String(q.p) === p);
  placed = placed.filter(q => String(q.p) !== p); w.dataset.placed = JSON.stringify(placed);
  tileRedraw(w); tileMsg(w, was ? '向きを変えたので、盤から外れた。置き直す' : '');
};
// マスを押す：置いたピースの上なら外す。そうでなければ、えらんだピースの左上をそのマスに合わせて置く
TOYS.tile_cell = el => {
  const w = tileWrap(el), i = +el.dataset.i, r0 = Math.floor(i / W), c0 = i % W;
  let placed = JSON.parse(w.dataset.placed || '[]'); const blocked = JSON.parse(w.dataset.blocked);
  const hit = placed.findIndex(q => q.cells.some(([r, c]) => r * W + c === i));
  if (hit >= 0) { placed.splice(hit, 1); w.dataset.placed = JSON.stringify(placed); tileRedraw(w); tileMsg(w, '外した'); return; }
  const p = w.dataset.sel;
  if (p === '') { tileMsg(w, 'ピースをえらんでから、マスをタップ'); return; }
  const b = w.querySelector(`[data-toy="tile_pick"][data-p="${p}"]`), cells = JSON.parse(b.dataset.ors)[+b.dataset.o];
  const dr = r0 - cells[0][0], dc = c0 - cells[0][1], abs = cells.map(([r, c]) => [r + dr, c + dc]);
  placed = placed.filter(q => String(q.p) !== p);
  const free = abs.every(([r, c]) => r >= 0 && r < 4 && c >= 0 && c < W && !blocked[r * W + c] && !placed.some(q => q.cells.some(([x, y]) => x === r && y === c)));
  if (!free) { tileMsg(w, 'ここには置けない（はみ出すか、ほかのピースと重なる）'); return; }
  placed.push({ p: +p, cells: abs }); w.dataset.placed = JSON.stringify(placed); tileRedraw(w); tileMsg(w, '');
};
export default {
  id: 'tile', name: '敷き詰め', tier: 'small',
  ok: (w, { K }) => K.chars(w).length >= 3 && K.chars(w).length <= 5,
  gen(ans, R, { K }) {
    const A = K.chars(ans), rest = N - A.length;
    for (let t = 0; t < 120; t++) {
      const sizes = [A.length]; let left = rest; const parts = [];
      while (left > 0) { const opts = [3, 4, 5].filter(s => s <= left && (left - s === 0 || left - s >= 3)); if (!opts.length) { parts.length = 0; break; } const s = R.pick(opts); parts.push(s); left -= s; }
      if (!parts.length || parts.length > 4) continue;
      const sz = sizes.concat(parts);
      const pcs = partition(sz, R); if (!pcs) continue;
      if (pcs[0].some(([r, c]) => r === 0 && c === 0)) continue; // ★のピースが左上だと、置かずに読めてしまう
      const keys = pcs.map(shapeKey); if (new Set(keys).size < keys.length) continue;
      const others = R.shuffle([...Array(pcs.length).keys()].slice(1)); const blocked = Array(N).fill(false); let pre = 0, T = [];
      for (; pre <= others.length - 1; pre++) { if (pre) pcs[others[pre - 1]].forEach(([r, c]) => { blocked[r * W + c] = true; }); const rem = [pcs[0], ...others.slice(pre).map(i => pcs[i])].map(norm); T = tilings(rem, blocked); if (T.length && new Set(T.map(b => b.map(v => v === 0 ? 1 : 0).join(''))).size === 1) break; T = []; }
      if (!T.length) continue;
      const shapes = [pcs[0], ...others.slice(pre).map(i => pcs[i])].map(norm);
      const board = T[0]; const cellsA = board.map((v, i) => v === 0 ? i : -1).filter(i => i >= 0);
      const letters = Array(N).fill(null).map(() => R.pick(K.G)); cellsA.forEach((p, i) => { letters[p] = A[i]; });
      const order = R.shuffle([...Array(shapes.length).keys()]); // 表示の並び（★は0番）
      const d = { letters, shapes, order, blocked };
      const s = this.solve(d); if (s.length === 1 && s[0] === ans) return d;
    }
    return null;
  },
  solve(d) {
    const T = tilings(d.shapes, d.blocked); if (!T.length || new Set(T.map(b => b.map(v => v === 0 ? 1 : 0).join(''))).size !== 1) return [];
    return [T[0].map((v, i) => v === 0 ? d.letters[i] : '').join('')];
  },
  hints: () => ['★のピースは、盤の上でどこに入るかがポイント。ほかのピースが入る場所を先に決めると絞れる。', 'ピースは回したり裏返したりしてよい。角や端の細いすきまに入るピースから決める。', '全部のピースを置いたあと、★のピースが覆ったマスの字を、左上から右へ読む。'],
  view: (d, h) => {
    const tray = d.order.map(p => {
      const ors = orients(d.shapes[p]), o0 = Math.max(0, ors.findIndex(q => q.join(';') === d.shapes[p].join(';')));
      return `<button type="button" data-toy="tile_pick" data-p="${p}" data-o="${o0}" data-ors="${esc(JSON.stringify(ors))}" aria-pressed="false" style="min-width:60px;min-height:60px;padding:4px;background:var(--box,transparent);border:1px solid var(--line,#888);border-radius:8px;cursor:pointer;color:inherit;font:inherit;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px"><span class="tm">${tileMini(d.shapes[p], p)}</span><small style="font-size:11px">${p === 0 ? '★' : ''}</small></button>`;
    }).join('');
    return `<div class="tile-wrap" data-sel="" data-placed="[]" data-letters="${esc(JSON.stringify(d.letters))}" data-blocked="${esc(JSON.stringify(d.blocked))}">
    ${note('ピースをえらんで、盤のマスをタップして置く（置いたピースをタップすると外れる）。ピースは回したり裏返したりできる。★のピースが覆うマスの字を、左上から右へ読む')}
    <div class="tile-board" style="display:grid;grid-template-columns:repeat(${W},48px);justify-content:center;margin:4px auto">${tileBoard(d.letters, d.blocked, [])}</div>
    <div style="display:flex;justify-content:center;gap:8px;margin-top:6px;flex-wrap:wrap">${tray}</div>
    <div style="display:flex;justify-content:center;margin:6px 0"><button type="button" data-toy="tile_turn" style="min-height:44px;min-width:150px;border:1px solid var(--line,#888);border-radius:8px;background:var(--box,transparent);color:inherit;font:inherit;cursor:pointer">えらんだピースを回す ↻</button></div>
    <div class="tile-msg" style="font-size:12px;min-height:16px;text-align:center"></div>
    </div>`;
  }
};
