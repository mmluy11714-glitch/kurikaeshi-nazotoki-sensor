// 2字組の置きかえ（No135）：五十音表の上で、2字を長方形の向かい合う角と見て、のこりの2角の字にかえる
import { okLen, kanaTable } from './extra_a_util.js';
// 表の位置：行（左→右）g、段（上→下）k。tables.coordRows に合わせる
const posOf = (rows, c) => { for (let g = 0; g < rows.length; g++) { const k = [...rows[g]].indexOf(c); if (k >= 0) return [g, k]; } return null; };
const at = (rows, g, k) => { const c = rows[g] && [...rows[g]][k]; return c && c !== '・' ? c : null; };
const swapPair = (rows, a, b) => { const p = posOf(rows, a), q = posOf(rows, b); if (!p || !q || p[0] === q[0] || p[1] === q[1]) return null; const x = at(rows, q[0], p[1]), y = at(rows, p[0], q[1]); return x && y ? [x, y] : null; };
export default {
  id: 'pairsub', name: '2字組の置きかえ', tier: 'small',
  ok(w, { K, tables }) { const A = K.chars(w); if (A.length !== 4 && A.length !== 2) return false; for (let i = 0; i < A.length; i += 2) if (!swapPair(tables.coordRows, A[i], A[i + 1])) return false; return true; },
  gen(ans, R, { K, tables }) {
    const A = K.chars(ans), out = [];
    for (let i = 0; i < A.length; i += 2) { const s = swapPair(tables.coordRows, A[i], A[i + 1]); if (!s) return null; out.push(s[0], s[1]); }
    return { rows: tables.coordRows, cipher: out.join('') };
  },
  solve(d) { const A = [...d.cipher], out = []; for (let i = 0; i < A.length; i += 2) { const s = swapPair(d.rows, A[i], A[i + 1]); if (!s) return []; out.push(s[0], s[1]); } return [out.join('')]; },
  hints: () => ['暗号は2字ずつの組。表の上で、組の2字をそれぞれ探す。', '2字を長方形の向かい合う角と見る。先の字と同じ横ライン・後の字と同じ縦ラインの角が新しい先の字。後の字は残りの角。', '例：か・す → さ・く。 暗号の組を、同じ手順で置きかえる。'],
  view: (d, h) => `${kanaTable(d.rows, h, { cell: 26 })}<div style="display:flex;gap:10px;justify-content:center;font-size:24px;margin:2px 0;font-family:'Zen Old Mincho',serif">${[...d.cipher].reduce((a, c, i) => (i % 2 ? (a[a.length - 1] += c) : a.push(c), a), []).map(p => `<span style="border:1px solid var(--ink);border-radius:6px;padding:0 8px;background:var(--box)">${h.esc(p)}</span>`).join('')}</div>
  <p class="rule" style="margin:4px 0 0;font-size:13px;line-height:1.5">組の2字を長方形の向かい合う角と見て、残りの2角へ。先の字は「先の字と同じ横・後の字と同じ縦」の角。例：か・す → さ・く。暗号の組を同じ手順で置きかえ、出てきた字を順に読む</p>`
};
