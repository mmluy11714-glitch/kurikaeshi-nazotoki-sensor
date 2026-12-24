import { TOYS } from '../ui/toy.js';
import { okLen } from './_util.js';
// ブロック詰め（担当h）：ブロック（2〜4マス）を回して、枠にすき間なくはめる。
// 枠の★のマスをおおうブロックの字を、★の位置を左上から順に読む。
// 答えが1つに決まるよう、枠のうめ方（ブロックの形と位置）が1通りだけになるものを使う。
const POOL = c => c.slice(0, 45);
const W = 4, H = 4; // 枠は4×4の中の、つながった形（領域）。四角だと、うめ方が1通りにならないことが多い
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const first = (ans, n) => `答えは「${[...ans][0]}」で始まる${n}文字。`;

// 形の正規化（左上に詰める）・回す・回転のすべて・枠のうめ方の基準（いちばん上・左のマス）
const norm = cells => { const mr = Math.min(...cells.map(c => c[0])), mc = Math.min(...cells.map(c => c[1])); return cells.map(([r, c]) => [r - mr, c - mc]); };
const rot = cells => norm(cells.map(([r, c]) => [c, -r]));
const rotateBy = (base, k) => { let c = norm(base); for (let i = 0; i < k; i++) c = rot(c); return c; };
const rotations = cells => {
  const out = [], seen = new Set(); let cur = norm(cells);
  for (let k = 0; k < 4; k++) { const key = cur.map(p => p.join(',')).sort().join(';'); if (!seen.has(key)) { seen.add(key); out.push(cur); } cur = rot(cur); }
  return out;
};
const firstCell = cells => cells.reduce((b, c) => (c[0] < b[0] || (c[0] === b[0] && c[1] < b[1]) ? c : b));
// 枠のマス cell に、形の「いちばん上・左」のマスを合わせた置き方（回転ごと）
function placements(rots, W, H, cell) {
  const out = [];
  for (const sh of rots) {
    const f = firstCell(sh), dr = cell[0] - f[0], dc = cell[1] - f[1];
    const cs = sh.map(([r, c]) => [r + dr, c + dc]);
    if (cs.every(([r, c]) => r >= 0 && c >= 0 && r < H && c < W)) out.push(cs);
  }
  return out;
}
// 形の同じもの（回すと重なるもの）の判定用の印
const canon = sh => rotations(sh).map(r => r.map(p => p.join(',')).sort().join(';')).sort()[0];
// 枠をうめ方の数え上げ（最大2まで）。valid は枠の中のマスの番号の集合。assign は「マスごとの、かぶせたブロックの番号」
function solveTiling(W, H, shapes, valid) {
  const used = shapes.map(() => false), grid = Array(W * H).fill(-1);
  for (let i = 0; i < W * H; i++) if (!valid.has(i)) grid[i] = -2;
  let count = 0, assign = null;
  const rec = () => {
    if (count > 1) return;
    const x = grid.indexOf(-1);
    if (x < 0) { count++; if (count === 1) assign = grid.slice(); return; }
    const cell = [Math.floor(x / W), x % W];
    for (let p = 0; p < shapes.length; p++) {
      if (used[p]) continue;
      for (const cs of placements(shapes[p], W, H, cell)) {
        if (cs.some(([r, c]) => grid[r * W + c] !== -1)) continue;
        cs.forEach(([r, c]) => { grid[r * W + c] = p; }); used[p] = true;
        rec();
        cs.forEach(([r, c]) => { grid[r * W + c] = -1; }); used[p] = false;
        if (count > 1) return;
      }
    }
  };
  rec();
  return { count, assign };
}
// 4×4の中に、つながったn マスの領域を作る（ランダムな成長）
function region(R, n) {
  const set = new Set([R.int(0, H * W - 1)]);
  let guard = 0;
  while (set.size < n && guard++ < 500) {
    const arr = [...set], i = R.pick(arr), r = Math.floor(i / W), c = i % W, [dr, dc] = R.pick(DIRS);
    const nr = r + dr, nc = c + dc;
    if (nr >= 0 && nc >= 0 && nr < H && nc < W) set.add(nr * W + nc);
  }
  return set.size === n ? [...set] : null;
}
// 領域を、2〜4マスのかたまりに分ける（ランダムな成長）。失敗なら null
function partition(cells, R) {
  const left = new Set(cells), pieces = [];
  for (let guard = 0; guard < 200 && left.size; guard++) {
    const seed = R.pick([...left]), size = R.int(2, 4);
    const pc = [seed]; left.delete(seed);
    while (pc.length < size) {
      const cand = [];
      for (const i of pc) {
        const r = Math.floor(i / W), c = i % W;
        for (const [dr, dc] of DIRS) {
          const nr = r + dr, nc = c + dc;
          if (nr >= 0 && nc >= 0 && nr < H && nc < W) { const j = nr * W + nc; if (left.has(j) && !cand.includes(j)) cand.push(j); }
        }
      }
      if (!cand.length) break;
      const j = R.pick(cand); pc.push(j); left.delete(j);
    }
    if (pc.length < 2) return null;
    pieces.push(pc);
  }
  return left.size ? null : pieces;
}
const parseBase = s => s.split(';').map(p => p.split(',').map(Number));
const shapeHtml = cells => {
  const rowsN = Math.max(...cells.map(c => c[0])) + 1, colsN = Math.max(...cells.map(c => c[1])) + 1;
  return `<span class="bf-sh" style="display:inline-grid;grid-template-columns:repeat(${colsN},12px);grid-template-rows:repeat(${rowsN},12px);gap:2px">`
    + cells.map(([r, c]) => `<i style="grid-row:${r + 1};grid-column:${c + 1};display:block;width:12px;height:12px;border-radius:2px;background:var(--gold,#d4a017)"></i>`).join('')
    + `</span>`;
};

const blockfit = {
  id: 'blockfit', name: 'ブロック詰め', tier: 'small', lv: 2, ok: okLen(2, 4),
  // 逆に作る：枠を分けて、ブロックの形を決める。うめ方が1通りのときだけ使う。★は答えの字の数だけ、別々のブロックに置く
  gen(ans, R, { K }) {
    const a = K.chars(ans), L = a.length;
    for (let t = 0; t < 300; t++) {
      const cells = region(R, R.int(8, 10)); if (!cells) continue;
      const parts = partition(cells, R); if (!parts) continue;
      const m = parts.length; if (m < L || m > 6) continue;
      const shapes = parts.map(cs => norm(cs.map(i => [Math.floor(i / W), i % W])));
      const keys = shapes.map(canon); if (new Set(keys).size !== keys.length) continue; // 同じ形が2つあると、入れかえで別のうめ方ができる
      const valid = new Set(cells);
      if (solveTiling(W, H, shapes.map(sh => rotations(sh)), valid).count !== 1) continue;
      const pick = R.shuffle([...Array(m).keys()]).slice(0, L);
      const star = Array(m).fill(null);
      pick.forEach(p => { const cs = parts[p].map(i => [Math.floor(i / W), i % W]); star[p] = R.pick(cs); });
      const si = p => star[p][0] * W + star[p][1];
      const ord = pick.slice().sort((x, y) => si(x) - si(y));
      const dec = R.shuffle(POOL(K.G).filter(c => !a.includes(c)));
      const ch = Array(m); ord.forEach((p, j) => { ch[p] = a[j]; });
      let k = 0; for (let p = 0; p < m; p++) if (ch[p] === undefined) ch[p] = dec[k++];
      if (ch.join('').includes(ans)) continue; // 置き場の字を並べると答えそのものになるものは作らない
      const pieces = shapes.map((sh, p) => ({ base: sh, ch: ch[p], star: star[p], r0: R.int(0, 3) }));
      return { W, H, valid: cells, pieces };
    }
    return null;
  },
  solve(d) {
    const { W, H, pieces } = d;
    const r = solveTiling(W, H, pieces.map(p => rotations(p.base)), new Set(d.valid));
    if (r.count !== 1) return [];
    const cells = [];
    pieces.forEach(p => { if (p.star) cells.push(p.star[0] * W + p.star[1]); });
    cells.sort((x, y) => x - y);
    return [cells.map(si => pieces[r.assign[si]].ch).join('')];
  },
  hints: (d, ans) => ['ブロックは回してよい。枠の空いたマスの、いちばん上・左のマスを、ブロックでうめていく。', 'ブロックを押すと選ばれ、もう一度押すと回る。枠のマスを押すと、ブロックのいちばん上・左のマスが、そこに来る。', first(ans, [...ans].length)],
  view: (d, h) => {
    const { W, H, pieces } = d;
    const starSet = new Set(); pieces.forEach(p => { if (p.star) starSet.add(p.star[0] * W + p.star[1]); });
    const validSet = new Set(d.valid);
    const cells = [...Array(W * H).keys()].map(i => {
      if (!validSet.has(i)) return '<span></span>';
      const r = Math.floor(i / W), c = i % W, st = starSet.has(i);
      return `<button type="button" class="bf-c" data-toy="blockfit_cell" data-rc="${r},${c}" data-star="${st ? 1 : 0}" aria-label="枠のマス" style="min-width:44px;min-height:44px;border:1px solid var(--ink);border-radius:4px;background:var(--box);color:inherit;font:inherit;padding:0;cursor:pointer">${st ? '★' : ''}</button>`;
    }).join('');
    return `<div data-bf data-w="${W}" style="margin:6px auto;text-align:center">`
      + `<div style="display:grid;grid-template-columns:repeat(${W},44px);gap:3px;justify-content:center;margin:6px auto">${cells}</div>`
      + `<div style="display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin:8px 0">`
      + pieces.map((p, i) => `<button type="button" class="bf-p" data-toy="blockfit_pick" data-id="${i}" data-base="${p.base.map(([r, c]) => r + ',' + c).join(';')}" data-r="${p.r0}" aria-pressed="false" style="min-width:64px;min-height:64px;padding:4px;border:1.5px solid var(--ink);border-radius:8px;background:var(--box);cursor:pointer;color:inherit;font:inherit;display:flex;flex-direction:column;align-items:center;gap:2px">${shapeHtml(rotateBy(p.base, p.r0))}<strong>${h.esc(p.ch)}</strong></button>`).join('')
      + `</div><p data-msg style="min-height:1.2em;margin:2px 0;font-size:13px"></p></div>`
      + `<p class="rule">ブロックを押して選び、もう一度押すと回る。枠のマスを押すと、ブロックのいちばん上・左のマスがそこに来る（はみ出す・重なる所には置けない）。★のマスをおおうブロックの字を、★の位置を左上から順に読む。枠を、すき間なくうめる</p>`;
  }
};

// ブロックを押す：選ぶ。選んでいるものをもう一度押すと回す（回した形を描き直す）
TOYS.blockfit_pick = el => {
  const box = el.closest('[data-bf]'); if (!box) return;
  if (el.getAttribute('aria-pressed') === 'true') {
    const r = ((+el.dataset.r || 0) + 1) % 4; el.dataset.r = String(r);
    const sh = el.querySelector('.bf-sh');
    if (sh) sh.outerHTML = shapeHtml(rotateBy(parseBase(el.dataset.base), r));
    return;
  }
  box.querySelectorAll('.bf-p').forEach(x => x.setAttribute('aria-pressed', 'false'));
  el.setAttribute('aria-pressed', 'true');
  const msg = box.querySelector('[data-msg]'); if (msg) msg.textContent = '';
};

// 枠のマスを押す：選んだブロックを置く（置いたブロックのマスを押すと、とり外す）
TOYS.blockfit_cell = el => {
  const box = el.closest('[data-bf]'); if (!box) return;
  const msg = box.querySelector('[data-msg]');
  if (el.dataset.pid) {
    const pid = el.dataset.pid;
    box.querySelectorAll(`[data-pid="${pid}"]`).forEach(x => {
      x.dataset.pid = ''; x.dataset.ch = '';
      x.innerHTML = x.dataset.star === '1' ? '★' : '';
    });
    const p = box.querySelector(`.bf-p[data-id="${pid}"]`); if (p) { p.hidden = false; p.setAttribute('aria-pressed', 'false'); }
    if (msg) msg.textContent = '';
    return;
  }
  const sel = box.querySelector('.bf-p[aria-pressed="true"]');
  if (!sel) { if (msg) msg.textContent = 'ブロックを選んでから、枠のマスを押す'; return; }
  const [r0, c0] = el.dataset.rc.split(',').map(Number);
  const shape = rotateBy(parseBase(sel.dataset.base), +sel.dataset.r || 0);
  const f = firstCell(shape), dr = r0 - f[0], dc = c0 - f[1];
  const targets = shape.map(([r, c]) => box.querySelector(`.bf-c[data-rc="${r + dr},${c + dc}"]`));
  if (!targets.every(t => t && !t.dataset.pid)) { if (msg) msg.textContent = 'そこには置けない（はみ出す・重なる）'; return; }
  const id = sel.dataset.id, ch = sel.querySelector('strong').textContent;
  targets.forEach(t => {
    t.dataset.pid = id; t.dataset.ch = ch;
    t.innerHTML = `<b>${ch}</b>` + (t.dataset.star === '1' ? '<small>★</small>' : '');
  });
  sel.hidden = true; sel.setAttribute('aria-pressed', 'false');
  if (msg) msg.textContent = '';
};

export default blockfit;
