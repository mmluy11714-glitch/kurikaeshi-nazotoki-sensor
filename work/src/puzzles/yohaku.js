// 余白：何もないように見える所に、うすい字が並んでいる。うすい字だけを読む
import { okLen } from './_util.js';
export default {
  id: 'yohaku', name: '余白', tier: 'small', ok: okLen(3, 5),
  gen(ans, R, { K }) { const n = 16, A = K.chars(ans); const pos = R.shuffle([...Array(n).keys()]).slice(0, A.length).sort((a, b) => a - b); const cells = Array(n).fill(null).map(() => ({ c: R.pick(K.G), faint: false })); pos.forEach((p, i) => { cells[p] = { c: A[i], faint: true }; }); return { cells }; },
  solve: d => [d.cells.filter(x => x.faint).map(x => x.c).join('')],
  hints: () => ['空いているように見えるマスを、よく見よう。画面を明るくすると見やすい。', 'うすく書かれた字が隠れている。濃い字は使わない。', 'うすい字を、左上から右へ読む。'],
  view: (d, h) => `<div class="kgrid yh" style="--w:4">${d.cells.map(x => `<span class="${x.faint ? 'faint' : 'blankc'}">${x.faint ? h.esc(x.c) : ''}</span>`).join('')}</div><p class="small">うすく書かれた字を、左上から右へ読む。（濃い字は、ここには書かれていない）</p>`
};
