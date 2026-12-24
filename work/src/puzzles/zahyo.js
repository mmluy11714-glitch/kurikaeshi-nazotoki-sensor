// 地図の場所：地図のマス目は「ア〜オ」と「1〜5」で呼ぶ。指定のマスにある字を読む
import { okLen } from './_util.js';
const COL = 'アイウエオ';
export default {
  id: 'zahyo', name: '地図の場所', tier: 'small', ok: okLen(3, 5),
  gen(ans, R, { K }) { const g = Array(25).fill(null).map(() => R.pick(K.G)); const used = new Set(); const q = []; for (const c of K.chars(ans)) { let p; do { p = R.int(0, 24); } while (used.has(p)); used.add(p); g[p] = c; q.push(p); } return { g, q }; },
  solve: d => [d.q.map(p => d.g[p]).join('')],
  hints: () => ['地図の上に「ア〜オ」が左から順に、左に「1〜5」が上から順に書いてある。', '「ウ3」は、上の「ウ」の真下で、左の「3」と同じ高さのマス。', '札の順にマスの字を読む。'],
  view: (d, h) => `<table class="zh"><tr><td></td>${[...COL].map(c => `<th>${c}</th>`).join('')}</tr>${[0, 1, 2, 3, 4].map(r => `<tr><th>${r + 1}</th>${[0, 1, 2, 3, 4].map(c => `<td>${h.esc(d.g[r * 5 + c])}</td>`).join('')}</tr>`).join('')}</table><div class="tiles">${d.q.map(p => `<span class="tile wide">${COL[p % 5]}${Math.floor(p / 5) + 1}</span>`).join('')}</div><p class="rule">指定のマスにある字を、札の順に読む</p>`
};
