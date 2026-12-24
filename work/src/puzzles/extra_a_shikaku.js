import { TOYS } from '../ui/toy.js';
// 四角に切り分け（No148）：数字＝そのマスをふくむ長方形の面積。盤を長方形に切り分ける。長方形の右下のマスの字を、左上の角が早い順に読む
import { okLen, svgOpen, txt } from './extra_a_util.js';
// 数字のマス nums＝[[index,面積]...]。長方形の分け方を数える（2まで）
function solveAll(n, nums, limit = 2) {
  const used = Array(n * n).fill(-1), found = [], rects = [];
  const cands = nums.map(([p, a], k) => { const r = Math.floor(p / n), c = p % n, out = []; for (let h = 1; h <= a; h++) { if (a % h) continue; const w = a / h; for (let r0 = r - h + 1; r0 <= r; r0++) for (let c0 = c - w + 1; c0 <= c; c0++) { if (r0 < 0 || c0 < 0 || r0 + h > n || c0 + w > n) continue; const cells = []; for (let i = r0; i < r0 + h; i++) for (let j = c0; j < c0 + w; j++) cells.push(i * n + j); if (cells.some(x => x !== p && nums.some(q => q[0] === x))) continue; out.push({ r0, c0, h, w, cells }); } } return out; });
  const order = nums.map((_, k) => k).sort((a, b) => cands[a].length - cands[b].length);
  const rec = k => {
    if (found.length >= limit) return;
    if (k === order.length) { if (used.every(x => x >= 0)) found.push(rects.slice()); return; }
    const q = order[k];
    for (const rc of cands[q]) { if (rc.cells.some(x => used[x] >= 0)) continue; rc.cells.forEach(x => { used[x] = q; }); rects.push(rc); rec(k + 1); rects.pop(); rc.cells.forEach(x => { used[x] = -1; }); }
  };
  rec(0); return found;
}
const SHK_TINT = ['#ffe9a8', '#bfe3ff', '#d4f5c4', '#f8cdea', '#ffd6b0'];
const shkRedraw = w => {
  const n = +w.dataset.n, rects = JSON.parse(w.dataset.rects), pend = w.dataset.pend === '' ? -1 : +w.dataset.pend, own = Array(n * n).fill(-1);
  rects.forEach((q, k) => { for (let r = q[0]; r <= q[2]; r++) for (let c = q[1]; c <= q[3]; c++) own[r * n + c] = k; });
  w.querySelectorAll('[data-toy="shk_cell"]').forEach(g => { const i = +g.dataset.i, rc = g.querySelector('.shk-r'), k = own[i]; rc.style.fill = k >= 0 ? SHK_TINT[k % SHK_TINT.length] : ''; rc.style.stroke = i === pend ? '#c0392b' : ''; rc.style.strokeWidth = i === pend ? '3' : ''; });
  w.querySelector('.shk-msg').textContent = pend >= 0 ? 'もう1つの角を押すと、その間が長方形になる' : '';
};
TOYS.shk_cell = el => {
  const w = el.closest('.shk-wrap'), n = +w.dataset.n, i = +el.dataset.i, rects = JSON.parse(w.dataset.rects), pend = w.dataset.pend === '' ? -1 : +w.dataset.pend, r = Math.floor(i / n), c = i % n;
  const hit = rects.findIndex(q => r >= q[0] && r <= q[2] && c >= q[1] && c <= q[3]);
  if (hit >= 0) { rects.splice(hit, 1); w.dataset.rects = JSON.stringify(rects); w.dataset.pend = ''; }
  else if (pend < 0) w.dataset.pend = String(i);
  else {
    const pr = Math.floor(pend / n), pc = pend % n, q = [Math.min(pr, r), Math.min(pc, c), Math.max(pr, r), Math.max(pc, c)];
    if (rects.some(p => !(q[2] < p[0] || p[2] < q[0] || q[3] < p[1] || p[3] < q[1]))) { w.querySelector('.shk-msg').textContent = 'ほかの長方形と重なるので、ここは置けない'; return; }
    rects.push(q); w.dataset.rects = JSON.stringify(rects); w.dataset.pend = '';
  }
  shkRedraw(w);
};
TOYS.shk_reset = el => { const w = el.closest('.shk-wrap'); w.dataset.rects = '[]'; w.dataset.pend = ''; shkRedraw(w); };
export default {
  id: 'shikaku', name: '四角に切り分け', tier: 'small', ok: okLen(3, 5),
  gen(ans, R, { K }) {
    const A = K.chars(ans);
    for (let t = 0; t < 400; t++) {
      const n = A.length === 5 ? 5 : R.pick([4, 5]);
      // 盤を長方形に、ちょうど A.length 個に分ける（ランダムに割っていく）
      let parts = [{ r0: 0, c0: 0, h: n, w: n }];
      while (parts.length < A.length) { const i = R.int(0, parts.length - 1), p = parts[i]; const dir = R.int(0, 1); if (dir === 0 && p.h > 1) { const k = R.int(1, p.h - 1); parts.splice(i, 1, { ...p, h: k }, { ...p, r0: p.r0 + k, h: p.h - k }); } else if (p.w > 1) { const k = R.int(1, p.w - 1); parts.splice(i, 1, { ...p, w: k }, { ...p, c0: p.c0 + k, w: p.w - k }); } }
      const nums = parts.map(p => [(p.r0 + R.int(0, p.h - 1)) * n + p.c0 + R.int(0, p.w - 1), p.h * p.w]);
      const sol = solveAll(n, nums); if (sol.length !== 1) continue;
      const rs = sol[0].map(r => ({ tl: r.r0 * n + r.c0, br: (r.r0 + r.h - 1) * n + r.c0 + r.w - 1 })).sort((a, b) => a.tl - b.tl);
      const letters = [...Array(n * n)].map(() => R.pick(K.G)); rs.forEach((r, i) => { letters[r.br] = A[i]; });
      return { n, nums, letters };
    }
    return null;
  },
  solve(d) {
    const s = solveAll(d.n, d.nums); if (s.length !== 1) return [];
    const rs = s[0].map(r => ({ tl: r.r0 * d.n + r.c0, br: (r.r0 + r.h - 1) * d.n + r.c0 + r.w - 1 })).sort((a, b) => a.tl - b.tl); return [rs.map(r => d.letters[r.br]).join('')];
  },
  hints: () => ['盤を、すき間なく長方形に分ける。長方形1つに数字は1つだけで、その数字がマスの数と同じ。', '大きい数字や、すみの数字から、長方形のとれる形を絞っていく。', '長方形の右下のマスの字を、長方形の左上のマスが早い順（上の段、左から）に読む。'],
  view(d) {
    const cs = d.n === 5 ? 44 : 52, W = d.n * cs + 8; let s = svgOpen(W, W); const num = new Map(d.nums);
    d.letters.forEach((c, i) => { const r = Math.floor(i / d.n), k = i % d.n, x = 4 + k * cs, y = 4 + r * cs; s += `<g data-toy="shk_cell" data-i="${i}" style="cursor:pointer" aria-label="マス${i + 1}を長方形の角にする"><rect class="shk-r" x="${x}" y="${y}" width="${cs}" height="${cs}" fill="var(--box)" stroke="var(--line)" stroke-width="1"/>` + txt(x + cs / 2 + 3, y + cs / 2 + 4, c, 18) + (num.has(i) ? `<circle cx="${x + 11}" cy="${y + 11}" r="10" fill="var(--acc)"/>` + txt(x + 11, y + 11.5, num.get(i), 13, '#fff', 'font-weight="700"') : '') + '</g>'; });
    return `<div class="shk-wrap" data-n="${d.n}" data-pend="" data-rects='[]'><div class="cap" style="font-size:13px;color:var(--ink)">盤を、すき間なく長方形に切り分ける。マスを2つ押すと、その2マスを角とする長方形ができる。長方形の中のマスを押すと外れる。各長方形の右下のマスの字を、左上が早い順（上の段、左から）に読む。</div>` + s + `</svg><p class="shk-msg" style="font-size:13px;min-height:18px;text-align:center;margin:2px 0"></p><div style="text-align:center"><button type="button" data-toy="shk_reset" style="min-height:44px;min-width:130px;border:1px solid var(--line,#888);border-radius:8px;background:var(--box,transparent);color:inherit;font:inherit;cursor:pointer">ぜんぶ消す</button></div></div>`;
  }
};
