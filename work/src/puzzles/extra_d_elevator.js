import { TOYS } from '../ui/toy.js';
// No200 エレベーターの階の移動（0階が無い）。館内案内図を画面に出すので知識は要らない
import { wrap, NUM } from './extra_d_util.js';
const FL = [-2, -1, 1, 2, 3, 4, 5, 6];
const lab = f => (f < 0 ? 'B' + -f : f + 'F');
const move = (f, d) => { let n = f; const s = Math.sign(d); for (let i = 0; i < Math.abs(d); i++) { n += s; if (n === 0) n += s; } return n; };
TOYS.elev_go = el => {
  const w = el.closest('.el-wrap'), from = +el.dataset.from, target = from + +el.dataset.d, cur = +el.dataset.pos;
  const next = cur === target ? from : cur + Math.sign(target - cur);
  el.dataset.pos = next; w.dataset.act = el.dataset.k;
  el.querySelector('.el-st').textContent = next === target ? '着いた（もう一度でもどる）' : next === from ? '' : '移動中';
  w.querySelectorAll('.el-f').forEach(f => { f.style.outline = +f.dataset.f === next ? '3px solid #e8a020' : ''; });
};
export default {
  id: 'elevator', name: 'エレベーター', tier: 'small',
  ok: (w, { K }) => K.chars(w).length >= 2 && K.chars(w).length <= 5 && new Set(K.chars(w)).size <= 8,
  gen(ans, R, { K }) {
    const A = K.chars(ans);
    for (let t = 0; t < 60; t++) {
      const idx = R.shuffle(FL.map((_, i) => i)); const where = {}; for (const c of new Set(A)) where[c] = idx.pop();
      const map = FL.map((_, i) => Object.keys(where).find(c => where[c] === i) || R.pick(K.G.filter(x => !A.includes(x))));
      const trips = A.map(c => { const e = where[c]; let s; do { s = R.int(0, FL.length - 1); } while (s === e || Math.abs(s - e) > 4); return { from: FL[s], d: e - s }; });
      if (trips.some(tr => { const a = FL.indexOf(tr.from), b = a + tr.d; return Math.min(a, b) <= 1 && Math.max(a, b) >= 2; })) return { map, trips };
    }
    return null;
  },
  solve(d) { const o = []; for (const tr of d.trips) { const f = move(tr.from, tr.d); const i = FL.indexOf(f); if (i < 0) return []; o.push(d.map[i]); } return [o.join('')]; },
  hints: () => ['移動した先の階にある文字を読む。', '1階の下は地下1階（B1）。0階は無い。', '階を1つずつ数える。B1から1つ上がると1階になる。'],
  view: (d, h) => wrap(`<div class="el-wrap" data-act="">
<p class="lbl" style="margin:2px 0">館内案内（下の階から順に）</p>
<div class="row" style="gap:2px">${FL.map((f, i) => `<span class="t el-f" data-f="${i}" style="min-width:0;width:38px;height:48px;flex-direction:column;display:inline-flex;font-size:18px;justify-content:center;align-items:center"><small style="font-size:10px;color:var(--sub)">${lab(f)}</small>${h.esc(d.map[i])}</span>`).join('')}</div>
${d.trips.map((tr, i) => `<button type="button" class="el-go" data-toy="elev_go" data-k="${i}" data-from="${FL.indexOf(tr.from)}" data-d="${tr.d}" data-pos="${FL.indexOf(tr.from)}" aria-label="${NUM[i]}の移動を1階ずつ進める" style="display:flex;justify-content:space-between;align-items:center;width:100%;min-height:44px;box-sizing:border-box;font-size:14px;border:1px solid var(--line,#888);border-radius:8px;background:var(--box,transparent);color:inherit;font-family:inherit;padding:4px 8px;margin:3px 0;cursor:pointer;text-align:left"><span>${NUM[i]} ${lab(tr.from)} から ${tr.d > 0 ? '▲ ' + tr.d + '階 上がる' : '▼ ' + -tr.d + '階 下がる'} → ？</span><span class="el-st" style="color:var(--sub);font-size:12px;white-space:nowrap"></span></button>`).join('')}
<p class="lbl">→ の先の階にある字を、①から順に読む。行を押すと、エレベーターが1階ずつ動く（着いたあとにもう一度押すと、はじめの階にもどる）</p></div>`)
};
