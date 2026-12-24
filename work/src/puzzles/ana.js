// 字の穴：7セグの数字の、閉じた穴（囲まれたすきま）の数を数える。1行の合計を五十音の番号にする
import { okLen } from './_util.js';
const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abdeg', 3: 'abcdg', 4: 'bcfg', 5: 'acdfg', 6: 'acdefg', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' };
const PATH = { a: 'M6 4H24', b: 'M26 6V22', c: 'M26 28V44', d: 'M6 46H24', e: 'M4 28V44', f: 'M4 6V22', g: 'M6 25H24' };
const dg = n => `<svg viewBox="0 0 30 50" width="18" height="30" aria-hidden="true">${[...SEG[n]].map(k => `<path d="${PATH[k]}" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>`).join('')}</svg>`;
const HOLES = { 0: 1, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 1, 7: 0, 8: 2, 9: 1 };
export default {
  id: 'ana', name: '字の穴', tier: 'small', ok: (w, { K }) => okLen(3, 5)(w, { K }) && K.chars(w).every(c => K.gi(c) + 1 <= 24),
  gen(ans, R, { K }) { const rows = []; for (const c of K.chars(ans)) { const n = K.gi(c) + 1; let s = null; for (let t = 0; t < 500 && !s; t++) { const len = R.int(4, 14); const a = Array(len).fill(0).map(() => R.int(0, 9)); if (a.reduce((x, k) => x + HOLES[k], 0) === n) s = a; } if (!s) return null; rows.push(s.join('')); } return { rows }; },
  solve: (d, { K }) => [d.rows.map(r => K.G[[...r].reduce((x, k) => x + HOLES[k], 0) - 1]).join('')],
  hints: () => ['数字の形をよく見よう。0や8には、囲まれたすきま（穴）がある。', '穴の数：0・6・9は1つ、8は2つ、ほかは0。数字のまとまり1つぶんの穴を全部足す。', '合計を五十音の番号（あ=1…）として字にする。'],
  view: (d, h) => `<p class="rule">各行の穴の数を合計し、五十音の番号（あ=1…）の字にして、上から順に読む。</p><div class="pairs">${d.rows.map(r => `<div class="segline">${[...r].map(x => dg(+x)).join('')}</div>`).join('')}</div>`
};
