import { TOYS } from '../ui/toy.js';
// 方向錠：迷路のスタートからゴールへの道順を、矢印ボタンの字で並べる
import { cs } from './extra_b_util.js';
const S = 4, D = { '↑': [-1, 0], '↓': [1, 0], '←': [0, -1], '→': [0, 1] }, DK = Object.keys(D);
const id = (r, c) => r * S + c;
function route(d) {
  const adj = new Map(); d.edges.forEach(([a, b]) => { (adj.get(a) || adj.set(a, []).get(a)).push(b); (adj.get(b) || adj.set(b, []).get(b)).push(a); });
  const prev = new Map([[d.start, -1]]), q = [d.start];
  while (q.length) { const x = q.shift(); if (x === d.goal) break; (adj.get(x) || []).forEach(y => { if (!prev.has(y)) { prev.set(y, x); q.push(y); } }); }
  if (!prev.has(d.goal)) return null; const path = []; for (let x = d.goal; x !== -1; x = prev.get(x)) path.unshift(x); return path;
}
const dirOf = (a, b) => { const dr = Math.floor(b / S) - Math.floor(a / S), dc = b % S - a % S; return DK.find(k => D[k][0] === dr && D[k][1] === dc); };
TOYS.dirlock_move = el => {
  const w = el.closest('.dl-wrap'), S = +w.dataset.s, cells = [...w.querySelectorAll('.dl-c')], cur = +w.dataset.pos, a = el.dataset.dir, msg = w.querySelector('.dl-msg');
  if (!cells[cur].dataset.ok.includes(a)) { msg.textContent = 'そちらはかべで進めない'; return; }
  const nx = cur + { '↑': -S, '↓': S, '←': -1, '→': 1 }[a];
  w.dataset.pos = nx; cells[nx].dataset.vis = '1'; msg.textContent = '';
  cells.forEach(c => { c.querySelector('.dl-m').style.display = +c.dataset.i === nx ? 'block' : 'none'; });
};
TOYS.dirlock_reset = el => {
  const w = el.closest('.dl-wrap'), st = +w.dataset.start;
  w.dataset.pos = st; w.querySelectorAll('.dl-c').forEach(c => { c.dataset.vis = +c.dataset.i === st ? '1' : ''; c.querySelector('.dl-m').style.display = +c.dataset.i === st ? 'block' : 'none'; });
  w.querySelector('.dl-msg').textContent = '';
};
export default {
  id: 'dirlock', name: '方向錠', tier: 'small',
  ok: (w, { K }) => { const c = K.chars(w); return c.length >= 3 && c.length <= 5 && new Set(c).size <= 4; },
  gen(ans, R, { K }) {
    const A = K.chars(ans); const uniq = [...new Set(A)];
    for (let t = 0; t < 200; t++) {
      const dirs = R.shuffle(DK); const map = {}; uniq.forEach((c, i) => { map[dirs[i]] = c; });
      const keys = {}; DK.forEach(k => { keys[k] = map[k] || R.pick(K.G.filter(g => !uniq.includes(g))); });
      const seq = A.map(c => DK.find(k => map[k] === c));
      let r = R.int(0, S - 1), c = R.int(0, S - 1); const start = id(r, c); const path = [start], seen = new Set(path); let ok = true;
      for (const k of seq) { r += D[k][0]; c += D[k][1]; if (r < 0 || r >= S || c < 0 || c >= S || seen.has(id(r, c))) { ok = false; break; } seen.add(id(r, c)); path.push(id(r, c)); }
      if (!ok) continue;
      // 通り道を先に通して、残りを木になるようにつなぐ（道順が1通り）
      const par = [...Array(S * S).keys()]; const f = x => par[x] === x ? x : (par[x] = f(par[x]));
      const edges = []; for (let i = 0; i + 1 < path.length; i++) { edges.push([path[i], path[i + 1]]); par[f(path[i])] = f(path[i + 1]); }
      const all = []; for (let r2 = 0; r2 < S; r2++) for (let c2 = 0; c2 < S; c2++) { if (c2 + 1 < S) all.push([id(r2, c2), id(r2, c2 + 1)]); if (r2 + 1 < S) all.push([id(r2, c2), id(r2 + 1, c2)]); }
      R.shuffle(all).forEach(([a, b]) => { if (f(a) !== f(b)) { par[f(a)] = f(b); edges.push([a, b]); } });
      const d = { start, goal: path[path.length - 1], edges, keys };
      const s = this.solve(d); if (s.length === 1 && s[0] === ans) return d;
    }
    return null;
  },
  solve(d) { const p = route(d); if (!p) return []; return [p.slice(1).map((x, i) => d.keys[dirOf(p[i], x)]).join('')]; },
  hints: () => ['Sからゴール（G）への道は1本だけ。壁は通れない。', '道を1マスずつたどり、進んだ向き（上下左右）を順に書き出す。', '矢印ボタンに書かれた字に置き換えて、進んだ順に並べる。'],
  view: (d, h) => { const open = new Set(d.edges.map(([a, b]) => a + '-' + b).concat(d.edges.map(([a, b]) => b + '-' + a)));
    const cell = i => { const r = Math.floor(i / S), c = i % S; const e = open.has(i + '-' + (i + 1)) && c + 1 < S, s = open.has(i + '-' + (i + S)) && r + 1 < S;
      const ok = [r > 0 && open.has(i + '-' + (i - S)) ? '↑' : '', r + 1 < S && open.has(i + '-' + (i + S)) ? '↓' : '', c > 0 && open.has(i + '-' + (i - 1)) ? '←' : '', c + 1 < S && open.has(i + '-' + (i + 1)) ? '→' : ''].join('');
      return `<div class="dl-c" data-i="${i}" data-ok="${ok}" data-vis="${i === d.start ? '1' : ''}" style="${cs(36, `border:0;border-top:${r === 0 ? '3px' : '0'} solid #555;border-left:${c === 0 ? '3px' : '0'} solid #555;border-right:${e ? '0' : '3px'} solid #555;border-bottom:${s ? '0' : '3px'} solid #555;font-weight:700;`)}">${i === d.start ? 'S' : i === d.goal ? 'G' : ''}<i class="dl-m" style="display:${i === d.start ? 'block' : 'none'};position:absolute;right:1px;bottom:1px;width:10px;height:10px;border-radius:50%;background:#e8a020"></i></div>`; };
    return `<div class="dl-wrap" data-s="${S}" data-start="${d.start}" data-pos="${d.start}"><style>.dl-wrap .dl-c[data-vis="1"]{background:#fde7a0 !important}</style>`
      + `<div style="display:grid;grid-template-columns:repeat(${S},36px);justify-content:center;margin:8px auto">${[...Array(S * S).keys()].map(cell).join('')}</div>`
      + `<div style="display:grid;grid-template-columns:repeat(4,52px);gap:4px;justify-content:center;margin-top:6px">${['↑', '↓', '←', '→'].map(k => `<button type="button" data-toy="dirlock_move" data-dir="${k}" aria-label="${k}へ1マス進む" style="${cs(48, 'flex-direction:column;font-size:14px;line-height:1.1;cursor:pointer;color:inherit;padding:0;font-family:inherit;')}"><span>${k}</span><b>${h.esc(d.keys[k])}</b></button>`).join('')}</div>`
      + `<p class="dl-msg" style="font-size:13px;min-height:18px;text-align:center;margin:2px 0"></p><div style="text-align:center"><button type="button" data-toy="dirlock_reset" style="min-height:44px;min-width:120px;border:1px solid var(--line,#888);border-radius:8px;background:var(--box,transparent);color:inherit;font:inherit;cursor:pointer">はじめから</button></div>`
      + `<p class="rule">Sからゴール（G）まで道を1本たどる。矢印を押すと1マス進む（かべは進めない）。進んだ矢印の字を、進んだ順に読む</p></div>`; }
};
