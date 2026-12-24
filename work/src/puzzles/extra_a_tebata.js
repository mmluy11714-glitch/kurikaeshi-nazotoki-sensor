// 手旗信号（No129）：腕の向きの図を、凡例と照らして読む。図と文字の対応は凡例に全部出す
import { okLen, SOFT, FONT } from './extra_a_util.js';
const DIRS = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]]; // 上から時計回り
const fig = (p, s = 40) => {
  const [a, b] = p, cx = 20, cy = 21;
  const arm = i => { const [dx, dy] = DIRS[i], n = Math.hypot(dx, dy), x = cx + dx / n * 15, y = cy + dy / n * 15; return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><rect x="${(x - 3).toFixed(1)}" y="${(y - 3).toFixed(1)}" width="6" height="6" fill="var(--acc)" stroke="currentColor" stroke-width="1"/>`; };
  return `<svg viewBox="0 0 40 40" width="${s}" height="${s}" aria-hidden="true"><circle cx="${cx}" cy="${cy - 5}" r="3.5" fill="none" stroke="currentColor" stroke-width="1.5"/><line x1="${cx}" y1="${cy - 1}" x2="${cx}" y2="${cy + 12}" stroke="currentColor" stroke-width="2"/>${arm(a)}${arm(b)}</svg>`;
};
const PAIRS = []; for (let a = 0; a < 8; a++) for (let b = a + 1; b < 8; b++) PAIRS.push([a, b]);
export default {
  id: 'tebata', name: '手旗信号', tier: 'small', ok: okLen(2, 5),
  gen(ans, R, { K }) {
    const letters = [...new Set(K.chars(ans))];
    const decoys = R.shuffle(K.G.filter(c => !letters.includes(c))).slice(0, R.int(3, 5));
    const all = R.shuffle(letters.concat(decoys)); const pairs = R.shuffle(PAIRS);
    const key = all.map((c, i) => [c, pairs[i]]);
    const m = new Map(key); return { codes: K.chars(ans).map(c => m.get(c)), key };
  },
  solve(d) {
    const m = new Map(); for (const [c, p] of d.key) { const k = p.join('-'); if (m.has(k)) return []; m.set(k, c); }
    const s = d.codes.map(p => m.get([...p].sort((x, y) => x - y).join('-'))); return s.every(Boolean) ? [s.join('')] : [];
  },
  hints: (d, ans) => ['旗を持った腕の向きが、1文字ずつ並んでいる。', '下の対応表の中から、同じ腕の形（2本の向き。左右の入れかわりは気にしない）を探して文字にする。', `最初の文字は「${[...ans][0]}」。`],
  view: (d, h) => `<p class="small" style="font-size:13px;margin:2px 0 4px">旗の腕の向きを下の表で字にして、左から順に読む。</p><div style="display:flex;gap:2px;justify-content:center;margin:4px 0">${d.codes.map(p => `<span style="${SOFT}padding:2px">${fig(p, 46)}</span>`).join('')}</div>
    <div style="display:flex;flex-wrap:wrap;gap:4px;justify-content:center;${SOFT}padding:6px 4px">${d.key.map(([c, p], i) => h.share(i) ? `<span style="display:inline-flex;flex-direction:column;align-items:center;width:44px">${fig(p, 34)}<b style="${FONT}font-size:16px;line-height:1.1">${h.esc(c)}</b></span>` : '').join('')}${h.n > 1 ? '<span class="small">ほかの図は、ほかの人の画面</span>' : ''}</div>`
};
