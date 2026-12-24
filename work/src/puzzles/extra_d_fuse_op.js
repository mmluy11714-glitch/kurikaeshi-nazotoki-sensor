// No199 伏せた演算子（□に＋−×÷）を推理し、2つの記号の組を表で文字にする
import { wrap, NUM } from './extra_d_util.js';
const OPS = ['＋', '－', '×', '÷'];
const calc = (a, b, c, o1, o2) => {
  const f = (x, o, y) => (o === 0 ? x + y : o === 1 ? x - y : o === 2 ? x * y : y === 0 ? NaN : x / y);
  const hi = o => o >= 2;
  if (!hi(o1) && hi(o2)) return f(a, o1, f(b, o2, c));
  return f(f(a, o1, b), o2, c);
};
const hit = (c, n) => { const r = []; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (Math.abs(calc(c[0], c[1], c[2], i, j) - n) < 1e-9) r.push([i, j]); return r; };
export default {
  id: 'fuse_op', name: '伏せた記号', tier: 'small',
  ok: (w, { K }) => K.chars(w).length >= 2 && K.chars(w).length <= 5,
  gen(ans, R, { K }) {
    const A = K.chars(ans), cells = [...Array(16).keys()];
    // 文字ごとに表のますを割り当てる（同じ文字は同じます）
    const pos = {}; const free = R.shuffle(cells); for (const c of new Set(A)) pos[c] = free.pop();
    const grid = cells.map(i => Object.keys(pos).find(c => pos[c] === i) || R.pick(K.G.filter(x => !A.includes(x))));
    const eq = [];
    for (const c of A) {
      let ok = false;
      for (let t = 0; t < 300 && !ok; t++) {
        const nums = [R.int(1, 9), R.int(1, 9), R.int(1, 9)], o1 = Math.floor(pos[c] / 4), o2 = pos[c] % 4;
        const n = calc(nums[0], nums[1], nums[2], o1, o2); if (!Number.isInteger(n) || n < 0 || n > 99) continue;
        const hs = hit(nums, n); if (hs.length === 1) { eq.push({ nums, n }); ok = true; }
      }
      if (!ok) return null;
    }
    return { eq, grid };
  },
  solve(d) { const o = []; for (const e of d.eq) { const h = hit(e.nums, e.n); if (h.length !== 1) return []; o.push(d.grid[h[0][0] * 4 + h[0][1]]); } return [o.join('')]; },
  hints: () => ['□には＋ − × ÷ のどれかが入る。式が成り立つ組み合わせは1つだけ。', '×と÷は、＋と－より先に計算する。', '右の表で、1つ目の□は左はしの記号、2つ目の□は上はしの記号。2つが重なるマスの字を読む。'],
  view: (d, h) => wrap(`<div class="row" style="gap:12px;align-items:flex-start"><div>${d.eq.map((e, i) => `<div style="height:34px;font-size:16px;white-space:nowrap">${NUM[i]} ${e.nums[0]}□${e.nums[1]}□${e.nums[2]}＝${e.n}</div>`).join('')}</div>
    <div style="display:grid;grid-template-columns:20px repeat(4,32px);gap:2px;font-size:13px;text-align:center"><span></span>${OPS.map(o => `<b>${o}</b>`).join('')}${[0, 1, 2, 3].map(r => `<b>${OPS[r]}</b>` + [0, 1, 2, 3].map(c => `<span class="t s" style="width:32px;height:32px">${h.esc(d.grid[r * 4 + c])}</span>`).join('')).join('')}</div></div>
    <p class="lbl">各式の□に入る記号を表で探し、その表の字を①から順に読む。<br>各式の□に入る記号を表で探し、その表の字を①から順に読む。<br>表：左はしの記号＝1つ目の□、上はしの記号＝2つ目の□。</p>`)
};
