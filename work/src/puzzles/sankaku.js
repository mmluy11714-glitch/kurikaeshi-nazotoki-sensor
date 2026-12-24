// 3点からの距離：ア・イ・ウの3つの印から、たて横に何マス離れているかで場所が1つに決まる
import { okLen } from './_util.js';
import { TOYS } from '../ui/toy.js';
const S = 6;
const dist = (a, b) => Math.abs(Math.floor(a / S) - Math.floor(b / S)) + Math.abs(a % S - b % S);
// マスを押すと、そのマスからア・イ・ウまでの距離が出る（数えるための道具。どのマスが答えかは言わない）
TOYS.sankaku_pick = el => {
  const box = el.closest('.skb'), bc = box.dataset.bc.split(',').map(Number), i = +el.dataset.i;
  box.querySelector('.skr').textContent = `このマスからの距離　ア${dist(bc[0], i)}・イ${dist(bc[1], i)}・ウ${dist(bc[2], i)}`;
};
export default {
  id: 'sankaku', name: '3点の距離', tier: 'small', ok: okLen(3, 5),
  gen(ans, R, { K }) {
    for (let t = 0; t < 40; t++) {
      const bc = R.shuffle([...Array(S * S).keys()]).slice(0, 3); const grid = Array(S * S).fill(null).map(() => R.pick(K.G)); bc.forEach(b => { grid[b] = null; });
      const q = []; let ok = true; const used = new Set();
      for (const c of K.chars(ans)) {
        const cands = R.shuffle([...Array(S * S).keys()].filter(i => !bc.includes(i) && !used.has(i)));
        const cell = cands.find(i => [...Array(S * S).keys()].filter(j => !bc.includes(j) && bc.every(b => dist(b, j) === dist(b, i))).length === 1);
        if (cell == null) { ok = false; break; } used.add(cell); grid[cell] = c; q.push(bc.map(b => dist(b, cell)));
      }
      if (!ok) continue; const d = { bc, grid, q }; if (this.solve(d)[0] === ans) return d;
    }
    return null;
  },
  solve(d) { return [d.q.map(ds => { const c = [...Array(S * S).keys()].filter(j => !d.bc.includes(j) && d.bc.every((b, k) => dist(b, j) === ds[k])); return c.length === 1 ? d.grid[c[0]] : '?'; }).join('')]; },
  hints: () => ['距離は、たてと横に何マス動くかの合計（ななめには動かない）。', 'ア・イ・ウそれぞれから数えて、3つとも合うマスは1つだけ。', '見つけたマスの字を、上の段から順に読む。'],
  view: (d, h) => `<div class="skb" data-bc="${d.bc.join(',')}"><style>.skb .kgrid button{min-width:44px;min-height:44px;aspect-ratio:auto;padding:0;font:20px "Zen Old Mincho",serif;color:var(--ink);background:var(--box);border:1px solid var(--line);border-radius:6px;cursor:pointer}.skb .kgrid button.mk{box-shadow:inset 0 0 0 3px var(--gold,#d4ac0d)}</style><div class="kgrid" style="--w:${S}">${d.grid.map((c, i) => d.bc.includes(i) ? `<span class="bcn">${'アイウ'[d.bc.indexOf(i)]}</span>` : `<button type="button" data-toy="sankaku_pick" data-i="${i}">${h.esc(c)}</button>`).join('')}</div><p class="skr small">マスを押すと、そのマスからア・イ・ウまでの距離が出る</p><div class="pairs">${d.q.map(ds => `<div>ア${ds[0]}・イ${ds[1]}・ウ${ds[2]}</div>`).join('')}</div><p class="rule">数は、ア・イ・ウそれぞれからのマス数（たて・横の合計）。各行の場所の字を、上の行から順に読む</p></div>`
};
