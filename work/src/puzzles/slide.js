// スライド：空きマスに、となりの札をすべらせる。矢印の順に動かしたあと、上の段を左から読む
import { okLen } from './_util.js';
import { TOYS } from '../ui/toy.js';
const S = 3, MV = { '↑': -S, '↓': S, '←': -1, '→': 1 };
const apply = (g, moves) => { const a = g.slice(); for (const m of moves) { const e = a.indexOf(''), t = e - MV[m]; // 札が空きに向かって動く
  if (t < 0 || t >= S * S || (m === '←' && t % S === 0 && e % S === S - 1) || (m === '→' && e % S === 0 && t % S === S - 1) || ((m === '←' || m === '→') && Math.floor(t / S) !== Math.floor(e / S))) return null; [a[e], a[t]] = [a[t], a[e]]; } return a; };
// 札を押すと、となりの空きマスへすべる（空きマスに縦横で隣り合う札だけ）。画面の上だけの動き
TOYS.slide_slide = el => {
  const box = el.closest('.kgrid.sl'); if (!box) return;
  const cells = [...box.children]; const t = cells.indexOf(el), e = cells.findIndex(c => c.classList.contains('solid'));
  if (t < 0 || e < 0 || t === e) return;
  const adj = Math.abs(t - e) === S || (Math.abs(t - e) === 1 && Math.floor(t / S) === Math.floor(e / S)); if (!adj) return;
  cells[e].textContent = cells[t].textContent; cells[e].classList.remove('solid');
  cells[t].textContent = ''; cells[t].classList.add('solid');
};
export default {
  id: 'slide', name: 'スライド', tier: 'small', ok: okLen(3, 3),
  gen(ans, R, { K }) {
    for (let t = 0; t < 60; t++) {
      let g = K.chars(ans).concat(R.shuffle(K.G).slice(0, 5), ['']); const goal = g.slice();
      const back = []; let cur = goal.slice();
      for (let k = 0; k < R.int(3, 5); k++) { const opts = Object.keys(MV).filter(m => apply(cur, [m])); const m = R.pick(opts); cur = apply(cur, [m]); back.push(m); }
      const inv = { '↑': '↓', '↓': '↑', '←': '→', '→': '←' }; const moves = back.slice().reverse().map(m => inv[m]);
      if (cur.slice(0, 3).join('') === ans) continue;
      const d = { start: cur, moves }; if (this.solve(d)[0] === ans) return d;
    }
    return null;
  },
  solve: d => { const r = apply(d.start, d.moves); return r ? [r.slice(0, S).join('')] : []; },
  hints: () => ['矢印は、札をすべらせる向き。空いたマスに札が入る。', '矢印の順に1つずつ動かしてみよう。', '動かし終わったら、上の段を左から読む。'],
  view: (d, h) => `<style>.kgrid.sl button{min-height:44px;aspect-ratio:1;display:grid;place-items:center;border:1px solid var(--line);border-radius:6px;background:var(--box);color:var(--ink);font-size:20px;font-family:"Zen Old Mincho",serif;cursor:pointer;padding:0}.kgrid.sl button.solid{background:light-dark(#555,#0e1118);border-color:transparent;cursor:default}</style><div class="kgrid sl" style="--w:${S}">${d.start.map((c, i) => `<button type="button" class="${c ? '' : 'solid'}" data-toy="slide_slide" data-i="${i}">${h.esc(c)}</button>`).join('')}</div><div class="tiles">${d.moves.map(m => `<span class="tile">${m}</span>`).join('')}</div><p class="rule">札は、となりの空きマスへ押してすべらせられる（矢印の順に動かしてもよい）。上の段を左から読む</p>`
};
