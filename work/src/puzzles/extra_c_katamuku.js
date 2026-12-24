// 傾ける（No179）：盤を傾けると玉が壁か外枠まで転がる。止まったマスの字を順に読む。矢印ボタン・矢印キーでも傾けられる（センサー不要）
import { wrap } from './extra_c_lib.js';
const W = 4, H = 4, DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0], AR = ['↑', '→', '↓', '←'];
const slide = (p, dir, walls) => { let x = p % W, y = Math.floor(p / W); for (;;) { const nx = x + DX[dir], ny = y + DY[dir]; if (nx < 0 || ny < 0 || nx >= W || ny >= H || walls.includes(ny * W + nx)) break; x = nx; y = ny; } return y * W + x; };
export default {
  id: 'katamuku', name: '傾けて転がす', tier: 'small',
  ok: (w, { K }) => K.chars(w).length >= 2 && K.chars(w).length <= 5,
  gen(ans, R, { K }) {
    const A = K.chars(ans);
    for (let t = 0; t < 80; t++) {
      const cells = R.shuffle([...Array(W * H).keys()]), walls = cells.slice(0, R.int(2, 4)), start = cells[W * H - 1];
      let cur = start; const seen = new Set([start]), moves = [], stops = [];
      for (let i = 0; i < A.length; i++) {
        const opt = R.shuffle([0, 1, 2, 3]).filter(dr => { const q = slide(cur, dr, walls); return q !== cur && !seen.has(q); });
        if (!opt.length) break; const dr = opt[0]; cur = slide(cur, dr, walls); seen.add(cur); moves.push(dr); stops.push(cur);
      }
      if (moves.length < A.length) continue;
      const chars = Array(W * H).fill(''); stops.forEach((q, i) => { chars[q] = A[i]; });
      for (let q = 0; q < W * H; q++) if (!walls.includes(q) && !chars[q]) chars[q] = R.pick(K.G);
      return { walls, start, moves, chars };
    }
    return null;
  },
  solve(d) { let cur = d.start; const out = []; for (const m of d.moves) { cur = slide(cur, m, d.walls); out.push(d.chars[cur]); } return [out.join('')]; },
  hints: () => ['傾けると、玉は壁か外枠にぶつかるまで止まらずに転がる。', '傾ける順（矢印）のとおりに、玉を1回ずつ転がす。ボタンで試してもよい。', '止まったマスの字を、止まった順に読む。'],
  view: (d, h) => wrap('roll', `<div class="row" style="flex-wrap:nowrap;align-items:flex-start;gap:8px"><div style="display:grid;grid-template-columns:repeat(${W},38px);gap:3px">${d.chars.map((c, i) => `<div class="cl${d.walls.includes(i) ? ' wall' : ''}${i === d.start ? ' ball' : ''}" data-i="${i}" style="width:38px;height:38px;font-size:17px">${d.walls.includes(i) ? '' : h.esc(c)}</div>`).join('')}</div>
    <div><div style="display:grid;grid-template-columns:repeat(3,44px);gap:3px"><span></span><button onclick="XC.roll(this,0)" aria-label="上に傾ける">▲</button><span></span><button onclick="XC.roll(this,3)" aria-label="左に傾ける">◀</button><button onclick="XC.roll(this,2)" aria-label="下に傾ける">▼</button><button onclick="XC.roll(this,1)" aria-label="右に傾ける">▶</button></div></div></div>
    <div class="cap">傾けると玉は壁か外枠まで止まらず転がる。止まったマスの字を、止まった順に読む。</div><div class="cap">傾けると玉は壁か外枠まで止まらず転がる。止まったマスの字を、止まった順に読む。</div><div class="cap">黄色が玉。黒は壁。傾ける順： <b style="font-size:16px;color:var(--ink)">${d.moves.map(m => AR[m]).join(' ')}</b></div>
    <div class="row"><span class="log" style="font-size:16px;min-width:130px">（まだ転がしていない）</span><button onclick="XC.rollReset(this)" style="font-size:12px">もどす</button></div>`, `tabindex="0" data-cfg="${h.esc(JSON.stringify({ W, H, walls: d.walls, start: d.start, chars: d.chars }))}" onkeydown="XC.rollKey(event,this)"`)
};
