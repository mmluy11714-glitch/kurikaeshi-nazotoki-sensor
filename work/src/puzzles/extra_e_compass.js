// 羅針盤の方角読み：8方角に字が並ぶ盤で、方角の言葉の順に字を読む（客船・地図・温室の見取り図など）
import { okLen, wrap, rule, decoy } from './extra_e_util.js';
const DN = ['北', '北東', '東', '南東', '南', '南西', '西', '北西'];
export default {
  id: 'e_compass', name: '羅針盤の方角', tier: 'small', lv: 1, ok: okLen(2, 4),
  gen(ans, R, { K }) {
    const A = K.chars(ans), ring = Array(8).fill(''), at = new Map();
    const free = R.shuffle([0, 1, 2, 3, 4, 5, 6, 7]);
    for (const c of A) if (!at.has(c)) { const p = free.pop(); at.set(c, p); ring[p] = c; }
    const used = new Set(A);
    for (let i = 0; i < 8; i++) if (!ring[i]) { let c; do { c = decoy(R, K); } while (used.has(c)); used.add(c); ring[i] = c; }
    return { ring, dirs: A.map(c => at.get(c)) };
  },
  solve(d) { const o = d.dirs.map(i => d.ring[i]); return o.every(Boolean) ? [o.join('')] : []; },
  hints: (d, ans) => ['盤の外側に方角が書いてある。方角の言葉の順に、盤の字を読む。', '「北東」は、北と東の間の字。', `最初の方角「${DN[d.dirs[0]]}」の字は「${[...ans][0]}」。`],
  view: (d, h) => {
    const cx = 100, cy = 92, pos = i => { const a = (i * 45 - 90) * Math.PI / 180; return [cx + Math.cos(a) * 52, cy + Math.sin(a) * 52, cx + Math.cos(a) * 82, cy + Math.sin(a) * 78]; };
    const svg = `<svg viewBox="0 0 200 184" width="200" height="184" style="display:block;margin:0 auto" role="img" aria-label="方角の盤"><circle cx="${cx}" cy="${cy}" r="68" fill="none" stroke="currentColor" stroke-opacity=".35"/><text x="${cx}" y="${cy}" font-size="22" text-anchor="middle" dominant-baseline="central">🧭</text>` +
      d.ring.map((c, i) => { const [x, y, lx, ly] = pos(i); return `<circle cx="${x}" cy="${y}" r="14" fill="var(--box,#fff)" stroke="currentColor" stroke-opacity=".6"/><text x="${x}" y="${y}" font-size="17" text-anchor="middle" dominant-baseline="central" style="font-family:'Zen Old Mincho',serif" fill="currentColor">${h.esc(c)}</text><text x="${lx}" y="${ly}" font-size="${i % 2 ? 9 : 12}" text-anchor="middle" dominant-baseline="central" fill="currentColor" fill-opacity=".7">${DN[i]}</text>`; }).join('') + '</svg>';
    return wrap(svg + rule(`方角の順：${d.dirs.map(i => `<b>${DN[i]}</b>`).join(' → ')}`));
  }
};
