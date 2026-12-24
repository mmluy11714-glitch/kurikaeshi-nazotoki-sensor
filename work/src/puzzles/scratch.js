// こする：★の付いた銀色のマスだけをこすると字が出る。出た字を左上から読む（押すとこすれる）
import { okLen } from './_util.js';
export default {
  id: 'scratch', name: 'こする', tier: 'small', ok: okLen(3, 5),
  gen(ans, R, { K }) { const n = 12, A = K.chars(ans); const pos = R.shuffle([...Array(n).keys()]).slice(0, A.length).sort((a, b) => a - b); const cells = Array(n).fill(null).map(() => ({ c: R.pick(K.G), star: false })); pos.forEach((p, i) => { cells[p] = { c: A[i], star: true }; }); return { cells }; },
  solve: d => [d.cells.filter(x => x.star).map(x => x.c).join('')],
  hints: () => ['銀色のマスは、押すとこすれて下の字が出る。', 'こするのは★の付いたマスだけでいい。', '★のマスの字を、左上から右へ読む。'],
  view: (d, h) => `<p class="small" style="font-size:13px;margin:2px 0 4px">★の付いた銀色のマスだけをこすり、出た字を左上から右へ読む。</p><div class="kgrid scr" style="--w:4">${d.cells.map(x => `<details><summary>${x.star ? '★' : ''}</summary><span>${h.esc(x.c)}</span></details>`).join('')}</div>`
};
