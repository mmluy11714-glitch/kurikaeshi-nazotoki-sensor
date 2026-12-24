// 箱押し：箱を最短でゴールへ押す。箱が通ったマス（出発点をのぞく）の字を順に読む
import { cs } from './extra_b_util.js';
const W = 6, Hh = 5, N = 30;
const DIRS = [[0, 1], [0, -1], [1, 0], [-1, 0]];
const inb = (r, c) => r >= 0 && r < Hh && c >= 0 && c < W;
function solvePush(d) {
  const wall = d.wall; const key = (b, p) => b * N + p; const dist = new Map(), q0 = [], q1 = [];
  const s0 = key(d.box, d.player); dist.set(s0, 0); let layer = [s0];
  const edges = new Map(); // state -> list of [next, box moved?]
  let goalD = -1; let cur = 0;
  const seen = new Set([s0]); let frontier = [s0]; const order = [];
  // 押す回数を重みにした探索（歩くのは0）
  const D = new Map([[s0, 0]]); const bucket = [[s0]];
  for (let k = 0; k < 12; k++) {
    const stack = bucket[k] || []; if (!stack.length) break;
    while (stack.length) {
      const s = stack.pop(); if (D.get(s) !== k) continue; const b = Math.floor(s / N), p = s % N; const pr = Math.floor(p / W), pc = p % W;
      for (const [dr, dc] of DIRS) {
        const r = pr + dr, c = pc + dc; if (!inb(r, c) || wall[r * W + c]) continue;
        if (r * W + c === b) { const br = r + dr, bc = c + dc; if (!inb(br, bc) || wall[br * W + bc]) continue; const t = key(br * W + bc, b); if (!D.has(t) || D.get(t) > k + 1) { D.set(t, k + 1); (bucket[k + 1] || (bucket[k + 1] = [])).push(t); } }
        else { const t = key(b, r * W + c); if (!D.has(t) || D.get(t) > k) { D.set(t, k); stack.push(t); } }
      }
    }
  }
  let best = Infinity; for (const [s, v] of D) if (Math.floor(s / N) === d.goal && v < best) best = v;
  if (best === Infinity) return null;
  // 最短の押し方での箱の通り道をすべて集める
  const paths = new Set();
  const memo = new Map();
  const walk = (s, k, acc) => {
    if (paths.size > 1) return; const b = Math.floor(s / N);
    if (k === best) { if (b === d.goal) paths.add(acc.join(',')); return; }
    // 歩いて動ける範囲を広げてから押す
    const reach = new Set([s]); const st = [s];
    while (st.length) { const x = st.pop(); const bb = Math.floor(x / N), p = x % N; for (const [dr, dc] of DIRS) { const r = Math.floor(p / W) + dr, c = p % W + dc; if (inb(r, c) && !wall[r * W + c] && r * W + c !== bb) { const t = key(bb, r * W + c); if (!reach.has(t)) { reach.add(t); st.push(t); } } } }
    for (const x of reach) { const bb = Math.floor(x / N), p = x % N; for (const [dr, dc] of DIRS) { const r = Math.floor(p / W) + dr, c = p % W + dc; if (!inb(r, c) || r * W + c !== bb) continue; const br = r + dr, bc = c + dc; if (!inb(br, bc) || wall[br * W + bc]) continue; walk(key(br * W + bc, bb), k + 1, acc.concat(br * W + bc)); } }
  };
  walk(s0, 0, []);
  return { best, paths: [...paths] };
}
import { TOYS } from '../ui/toy.js';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const PCELL = 'position:relative;width:40px;height:40px;box-sizing:border-box;display:flex;align-items:center;justify-content:center;font-size:20px;border:1px solid var(--line,#888);background:var(--box,transparent);margin:0;padding:0;color:inherit;font-family:inherit;';
const PBTN = 'min-width:52px;min-height:44px;font-size:20px;border:1px solid var(--line,#888);border-radius:8px;background:var(--box,transparent);color:inherit;font-family:inherit;cursor:pointer;';
// 盤の描き方。trail＝箱が通ったマス（通った順）。通ったマスは黄色
function pushGrid(wall, letters, goal, p, b, trail) {
  return wall.map((wl, i) => {
    if (wl) return `<div style="${PCELL}background:#777;"></div>`;
    const obj = i === p ? '🧍' : i === b ? '<img src="assets/art/puzzle/crate.webp" alt="箱" style="width:34px;height:34px;object-fit:contain;display:block">' : i === goal ? '⭐' : '', lit = trail.includes(i) ? 'background:#f5d76e;' : '';
    return `<div style="${PCELL}${lit}">${obj}<span style="position:absolute;right:2px;bottom:0;font-size:19px;font-weight:700;line-height:1.1;text-shadow:0 0 3px #fff,0 0 3px #fff;opacity:${i === p || i === b ? 0.8 : 1}">${esc(letters[i])}</span></div>`;
  }).join('');
}
function pushRedraw(w) {
  w.querySelector('.push-grid').innerHTML = pushGrid(JSON.parse(w.dataset.wall), JSON.parse(w.dataset.letters), +w.dataset.goal, +w.dataset.p, +w.dataset.b, JSON.parse(w.dataset.trail));
}
// 人を1マス動かす。行き先に箱があれば、箱も1マス押す（壁や外には動けない）
TOYS.push_move = el => {
  const w = el.closest('.push-wrap'), wall = JSON.parse(w.dataset.wall);
  let p = +w.dataset.p, b = +w.dataset.b; const trail = JSON.parse(w.dataset.trail);
  const [dr, dc] = DIRS[+el.dataset.dir], r = Math.floor(p / W) + dr, c = (p % W) + dc;
  if (!inb(r, c) || wall[r * W + c]) return;
  const t = r * W + c;
  if (t === b) {
    const br = r + dr, bc = c + dc;
    if (!inb(br, bc) || wall[br * W + bc]) return;
    b = br * W + bc; trail.push(b);
  }
  p = t;
  w.dataset.p = p; w.dataset.b = b; w.dataset.trail = JSON.stringify(trail);
  pushRedraw(w);
};
TOYS.push_reset = el => {
  const w = el.closest('.push-wrap');
  w.dataset.p = w.dataset.p0; w.dataset.b = w.dataset.b0; w.dataset.trail = '[]';
  pushRedraw(w);
};
export default {
  id: 'push', name: '箱押し', tier: 'small',
  ok: (w, { K }) => K.chars(w).length >= 3 && K.chars(w).length <= 5,
  gen(ans, R, { K }) {
    const A = K.chars(ans);
    for (let t = 0; t < 400; t++) {
      const wall = Array(N).fill(false).map(() => R() < 0.22);
      const fl = R.shuffle([...Array(N).keys()].filter(i => !wall[i])); if (fl.length < 5) continue;
      const d = { wall, player: fl[0], box: fl[1], goal: fl[2] };
      const sol = solvePush(d); if (!sol || sol.best !== A.length || sol.paths.length !== 1) continue;
      const cells = sol.paths[0].split(',').map(Number);
      d.letters = Array(N).fill(null).map(() => R.pick(K.G)); cells.forEach((p, i) => { d.letters[p] = A[i]; });
      const s = this.solve(d); if (s.length === 1 && s[0] === ans) return d;
    }
    return null;
  },
  solve(d) { const s = solvePush(d); if (!s || s.paths.length !== 1) return []; return [s.paths[0].split(',').map(i => d.letters[+i]).join('')]; },
  hints: () => ['箱は押すだけで、引けない。押す向きの反対側に人が立てる必要がある。', '箱を一番少ない回数で押してゴールまで運ぶ道は1通りだけ。壁に気をつける。', '箱が通ったマス（最初の位置はのぞく、ゴールは含む）の字を順に読む。'],
  view: (d, h) => {
    const dir = (k, label) => `<button type="button" data-toy="push_move" data-dir="${k}" aria-label="${label}へ動く" style="${PBTN}">${label}</button>`;
    return `<div class="push-wrap" data-wall="${esc(JSON.stringify(d.wall))}" data-letters="${esc(JSON.stringify(d.letters))}" data-goal="${d.goal}" data-p="${d.player}" data-b="${d.box}" data-p0="${d.player}" data-b0="${d.box}" data-trail="[]">
    <div style="font-size:12px;text-align:center;margin:4px 0">🧍＝人　箱の絵＝箱　⭐＝ゴール　■＝壁。下のボタンで人を動かす。箱にぶつかると、箱を押して動かす。箱が通ったマスは黄色くなる。箱を最短で押す。黄色いマスの字を、通った順に読む。</div>
    <div class="push-grid" style="display:grid;grid-template-columns:repeat(${W},40px);justify-content:center;margin:4px auto">${pushGrid(d.wall, d.letters, d.goal, d.player, d.box, [])}</div>
    <div style="display:grid;grid-template-columns:repeat(3,52px);gap:4px;justify-content:center;margin-top:6px"><span></span>${dir(3, '↑')}<span></span>${dir(1, '←')}<span></span>${dir(0, '→')}<span></span>${dir(2, '↓')}<span></span></div>
    <div style="text-align:center;margin-top:4px"><button type="button" data-toy="push_reset" style="${PBTN}font-size:13px;min-width:120px">はじめから</button></div>
    </div>`;
  }
};
