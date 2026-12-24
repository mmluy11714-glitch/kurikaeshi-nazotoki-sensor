// ジグザグ書き（並べ替え暗号 No134）：文字を段にジグザグに書いて、段ごとに読み出してある
import { okLen } from './extra_a_util.js';
const pat = (n, rails) => { const p = []; let r = 0, dr = 1; for (let i = 0; i < n; i++) { p.push(r); if (rails === 1) continue; if (r === 0) dr = 1; else if (r === rails - 1) dr = -1; r += dr; } return p; };
const NM = ['上の段', '中の段', '下の段'];
export default {
  id: 'rail', name: 'ジグザグ書き', tier: 'small', ok: okLen(4, 5),
  gen(ans, R, { K }) {
    const A = K.chars(ans), rails = R.pick([2, 3]), p = pat(A.length, rails);
    return { rails, len: A.length, rows: [...Array(rails).keys()].map(r => A.filter((c, i) => p[i] === r).join('')) };
  },
  solve(d) {
    const p = pat(d.len, d.rails), pos = Array(d.rails).fill(0), out = [];
    for (let i = 0; i < d.len; i++) { const c = [...d.rows[p[i]]][pos[p[i]]++]; if (!c) return []; out.push(c); }
    return pos.every((x, r) => x === [...d.rows[r]].length) ? [out.join('')] : [];
  },
  hints: d => [`文字は ${d.rails}段に、ななめに行き来しながら1字ずつ置いてある。`, `例を見る。1字めは上の段、2字めは${d.rails === 2 ? '下の段、3字めはまた上の段' : '中の段、3字めは下の段、4字めは中の段にもどる'}…とジグザグに書く。`, '段の左から順に取り出しながら、ジグザグの順に読む。'],
  view(d, h) {
    const ex = d.rails === 2 ? ['１２３４５', ['１３５', '２４']] : ['１２３４５６', ['１５', '２４６', '３']];
    return `<div style="margin:4px 0">${d.rows.map((r, i) => `<div style="display:flex;align-items:center;gap:8px;margin:3px 0"><span class="small" style="width:56px">${NM[d.rails === 2 && i === 1 ? 2 : i]}</span><span style="font-size:24px;letter-spacing:.12em;border-bottom:1px solid var(--line);min-width:120px">${h.esc(r)}</span></div>`).join('')}</div>
    <p class="small" style="margin:2px 0">全部で ${d.len} 字。ジグザグ（↘↗）に書いた文字を、段ごとに左から読み出したもの。</p>
    <div style="background:var(--soft);border-radius:8px;padding:6px 10px;font-size:14px;line-height:1.6">例：「${ex[0]}」を${d.rails}段に書くと<br>${ex[1].map((r, i) => `${NM[d.rails === 2 && i === 1 ? 2 : i]}＝${r}`).join('　')}</div>`;
  }
};
