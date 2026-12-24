import { TOYS } from '../ui/toy.js';
// 和の縦横（No146）：白いマスに1〜9を入れる。同じ並びでは数が重ならず、合計は左と上の数字。★のマスの数を、凡例で字にして読む
import { okLen } from './extra_a_util.js';
const rowsOf = (n, s, given) => { const out = []; const rec = (a, used, sum) => { if (a.length === n) { if (sum === s) out.push(a.slice()); return; } for (let v = 1; v <= 9; v++) { if (used & 1 << v) continue; if (given && given[a.length] && given[a.length] !== v) continue; if (sum + v > s) break; a.push(v); rec(a, used | 1 << v, sum + v); a.pop(); } }; rec([], 0, 0); return out; };
// 3×3の白マス。rs＝行の和、cs＝列の和、given＝{index:数}
function solveAll(rs, cs, given) {
  const found = [];
  const rec = (r, g) => {
    if (found.length > 1) return;
    if (r === 3) { if ([0, 1, 2].every(c => new Set([g[0][c], g[1][c], g[2][c]]).size === 3 && g[0][c] + g[1][c] + g[2][c] === cs[c])) found.push(g.map(x => x.slice())); return; }
    for (const row of rowsOf(3, rs[r], [0, 1, 2].map(c => given[r * 3 + c] || 0))) { g.push(row); let ok = true; for (let c = 0; c < 3 && ok; c++) { const col = g.map(x => x[c]); if (new Set(col).size !== col.length) ok = false; } if (ok) rec(r + 1, g); g.pop(); }
  };
  rec(0, []); return found;
}
TOYS.kakuro_num = el => { const v = (+el.dataset.n + 1) % 10; el.dataset.n = v; el.querySelector('.kk-v').textContent = v ? String(v) : ''; };
export default {
  id: 'kakuro', name: '和の縦横', tier: 'small', ok: okLen(3, 5),
  gen(ans, R, { K }) {
    const A = K.chars(ans);
    for (let t = 0; t < 200; t++) {
      const base = [1, 2, 3, 4, 5, 6, 7, 8, 9], g = [R.shuffle(base).slice(0, 3)];
      for (let r = 1; r < 3; r++) { let row = null; for (let u = 0; u < 30 && !row; u++) { const x = R.shuffle(base).slice(0, 3); if ([0, 1, 2].every(c => g.every(q => q[c] !== x[c]))) row = x; } if (!row) break; g.push(row); }
      if (g.length < 3) continue;
      const rs = g.map(r => r[0] + r[1] + r[2]), cs = [0, 1, 2].map(c => g[0][c] + g[1][c] + g[2][c]), numOf = i => g[Math.floor(i / 3)][i % 3];
      // ★のマス：字のちがい方と、数のちがい方をそろえる。読む順（左上から）に字がならぶように選ぶ
      const distinct = [...new Set(A)], vals = R.shuffle([...new Set(g.flat())]); if (vals.length < distinct.length) continue;
      const map = new Map(distinct.map((c, i) => [c, vals[i]])), pos = []; let ok = true;
      for (const c of A) { const prev = pos.length ? pos[pos.length - 1] : -1, c2 = [...Array(9).keys()].filter(i => i > prev && numOf(i) === map.get(c)); if (!c2.length) { ok = false; break; } pos.push(R.pick(c2)); }
      if (!ok) continue;
      const ch = new Map(); pos.forEach((i, k) => ch.set(numOf(i), A[k]));
      let given = {}; const order = R.shuffle([...Array(9).keys()]);
      let k = 0; while (solveAll(rs, cs, given).length !== 1 && k < 9) { given[order[k]] = numOf(order[k]); k++; }
      if (solveAll(rs, cs, given).length !== 1) continue;
      const filler = R.shuffle(K.G.filter(c => !A.includes(c))), key = [...Array(10).keys()].map(v => (v === 0 ? null : ch.has(v) ? ch.get(v) : filler.pop()));
      return { rs, cs, given, stars: pos, key: key.slice(1) };
    }
    return null;
  },
  solve(d) {
    const s = solveAll(d.rs, d.cs, d.given); if (s.length !== 1) return [];
    // ★は、上の段から、左から右へ読む
    const out = d.stars.map(i => d.key[s[0][Math.floor(i / 3)][i % 3] - 1]); return out.every(Boolean) ? [out.join('')] : [];
  },
  hints: () => ['上と左の数字は、その並びの合計。同じ並びの中では、同じ数を2回使えない（1〜9）。', '最初から入っている数と、合計が決まりやすい並び（合計が小さい・大きい）から埋める。', '★のマスの数を、下の対応表で字にして、上の段から、左から右へ読む。'],
  view(d, h) {
    const cs = 44;
    const cell = (inner, st = '') => `<span style="display:flex;align-items:center;justify-content:center;width:${cs}px;height:${cs}px;box-sizing:border-box;border:1px solid var(--ink);${st}">${inner}</span>`;
    const clue = (down, across) => cell(`<span style="position:relative;display:block;width:100%;height:100%;background:linear-gradient(to top right,transparent calc(50% - .6px),var(--ink) 50%,transparent calc(50% + .6px)),var(--soft)"><b style="position:absolute;right:4px;top:1px;font-size:13px">${across || ''}</b><b style="position:absolute;left:4px;bottom:1px;font-size:13px">${down || ''}</b></span>`, 'padding:0');
    const rows = [clue(0, 0) + d.cs.map(x => clue(x, 0)).join('')];
    for (let r = 0; r < 3; r++) rows.push(clue(0, d.rs[r]) + [0, 1, 2].map(c => {
      const i = r * 3 + c, st = d.stars.includes(i), g = d.given[i];
      const star = st ? '<span style="position:absolute;top:0;left:3px;font-size:11px;color:var(--acc2)">★</span>' : '';
      if (g) return cell(`${star}<span style="font-size:22px">${g}</span>`, `position:relative;background:${st ? '#fff3c4;color:#22262e' : 'var(--box)'}`);
      return `<button type="button" data-toy="kakuro_num" data-n="0" aria-label="マス${i + 1}に数を入れる（押すたびに変わる）" style="display:flex;align-items:center;justify-content:center;width:${cs}px;height:${cs}px;box-sizing:border-box;border:1px solid var(--ink);position:relative;padding:0;margin:0;cursor:pointer;font:inherit;color:inherit;background:${st ? '#fff3c4' : 'var(--box)'}">${star}<span class="kk-v" style="font-size:22px;font-style:italic;color:#2a5f9e"></span></button>`;
    }).join(''));
    return `<div class="cap" style="font-size:13px;color:var(--ink)">白マスに1〜9を入れる（同じ並びに同じ数は入らない）。上と左の数字は、その並びの合計。★のマスの数を下の表で字にし、上の段から順に読む。</div><div style="display:grid;grid-template-columns:repeat(4,${cs}px);justify-content:center;margin:4px 0">${rows.join('')}</div>
    <p class="rule" style="margin:4px 0">白マスを押すと、数が1→2…9→空に順に変わる（紙の代わりの仮置き。答え欄には入れない）</p>
    <div style="display:flex;flex-wrap:wrap;gap:2px 8px;justify-content:center;background:var(--soft);border-radius:8px;padding:4px 6px;font-size:16px">${d.key.map((c, i) => `<span><b>${i + 1}</b>＝${h.esc(c)}</span>`).join('')}</div>`;
  }
};
