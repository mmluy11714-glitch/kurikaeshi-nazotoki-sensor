// お絵かきロジック：数字の通りにマスを塗り、塗ったマスの字を左上から読む
import { okLen } from './_util.js';
import { TOYS } from '../ui/toy.js';
// マスを押すと塗る・戻す（紙の代わり。正誤は出さない）
TOYS.nono_cell = el => { const on = el.dataset.p !== '1'; el.dataset.p = on ? '1' : '0'; el.style.background = on ? 'rgba(40,40,40,.25)' : ''; };
const S = 5;
const clue = a => { const r = []; let n = 0; a.forEach(x => { if (x) n++; else if (n) { r.push(n); n = 0; } }); if (n) r.push(n); return r.length ? r : [0]; };
const pats = [...Array(1 << S).keys()].map(m => [...Array(S).keys()].map(i => !!(m >> i & 1)));
function solveGrid(rc, cc) {
  let rows = rc.map(c => pats.filter(p => clue(p).join() === c.join())), cols = cc.map(c => pats.filter(p => clue(p).join() === c.join()));
  for (let it = 0; it < 30; it++) {
    let ch = false;
    for (let r = 0; r < S; r++) for (let c = 0; c < S; c++) {
      const rv = new Set(rows[r].map(p => p[c])), cv = new Set(cols[c].map(p => p[r]));
      const both = [...rv].filter(x => cv.has(x));
      if (both.length < rv.size) { rows[r] = rows[r].filter(p => both.includes(p[c])); ch = true; }
      if (both.length < cv.size) { cols[c] = cols[c].filter(p => both.includes(p[r])); ch = true; }
    }
    if (!ch) break;
  }
  return rows.every(r => r.length === 1) ? rows.map(r => r[0]) : null;
}
export default {
  id: 'nonogram', name: 'お絵かきロジック', tier: 'small', ok: okLen(3, 5),
  gen(ans, R, { K }) {
    const A = K.chars(ans);
    for (let t = 0; t < 80; t++) {
      const pos = R.shuffle([...Array(S * S).keys()]).slice(0, A.length + R.int(2, 5)).sort((a, b) => a - b);
      const fill = Array(S * S).fill(false); pos.forEach(p => { fill[p] = true; });
      const g = [...Array(S).keys()].map(r => fill.slice(r * S, r * S + S));
      const rc = g.map(clue), cc = [...Array(S).keys()].map(c => clue(g.map(row => row[c])));
      const sol = solveGrid(rc, cc); if (!sol) continue;
      // 塗るマスのうち、答えの字を置くのは「◎」の付いたマスだけにする（ほかの塗りマスは×）
      const letters = Array(S * S).fill(null).map(() => R.pick(K.G));
      const mark = R.shuffle(pos).slice(0, A.length).sort((a, b) => a - b); mark.forEach((p, i) => { letters[p] = A[i]; });
      const star = Array(S * S).fill(false); mark.forEach(p => { star[p] = true; });
      const d = { rc, cc, letters, star };
      const s = this.solve(d); if (s[0] === ans) return d;
    }
    return null;
  },
  solve(d) { const sol = solveGrid(d.rc, d.cc); if (!sol) return []; const f = sol.flat(); return [d.letters.filter((c, i) => f[i] && d.star[i]).join('')]; },
  hints: () => ['数字が大きい行や列から手をつける。塗る場所がほぼ決まる。', 'まず確実に塗れる所から塗っていき、表を完成させる。', '塗ったマスのうち、字に下線のあるマスの字を、上の段から、左から右へ読む。'],
  view: (d, h) => `<table class="nono"><tr><td></td>${d.cc.map(c => `<th>${c.join('<br>')}</th>`).join('')}</tr>${d.rc.map((c, r) => `<tr><th>${c.join(' ')}</th>${[...Array(S).keys()].map(k => `<td data-toy="nono_cell" data-p="0" style="cursor:pointer" class="${d.star[r * S + k] ? 'u' : ''}">${h.esc(d.letters[r * S + k])}</td>`).join('')}</tr>`).join('')}</table><p class="small">数字は続けて塗るマスの数。下線の字を、上の段から左から右へ読む。</p>`
};
