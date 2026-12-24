// 迷路：入口から出口への道は1本だけ（閉路のない迷路）。道の上の文字を順に読む
import { TOYS } from '../ui/toy.js';
// マスを押すと、そのマスに印（薄い色）がつく。もう一度押すと消える（道をなぞる紙の代わり）
TOYS.maze_step = el => { const svg = el.closest('svg'); if (!svg) return; const m = svg.querySelector(`rect[data-m="${el.dataset.x}"]`); if (!m) return; const on = m.dataset.on !== '1'; m.dataset.on = on ? '1' : ''; m.style.fill = on ? 'var(--acc)' : 'none'; m.style.fillOpacity = on ? '.18' : ''; };
const D = [[-1, 0, 1, 4], [0, 1, 2, 8], [1, 0, 4, 1], [0, -1, 8, 2]]; // dr, dc, 自分の開き, 相手の開き
export function mazePath(d) {
  const S = d.size, prev = new Map([[0, -1]]), q = [0];
  while (q.length) {
    const x = q.shift(), r = Math.floor(x / S), c = x % S;
    for (const [dr, dc, bit] of D) {
      if (!(d.open[x] & bit)) continue;
      const nr = r + dr, nc = c + dc; if (nr < 0 || nr >= S || nc < 0 || nc >= S) continue;
      const y = nr * S + nc; if (prev.has(y)) continue; prev.set(y, x); q.push(y);
    }
  }
  const goal = S * S - 1; if (!prev.has(goal)) return null;
  const path = []; for (let x = goal; x !== -1; x = prev.get(x)) path.unshift(x);
  return path;
}
// 閉路がない（辺の数＝マス数−1）ことで道が1本だと確かめる
export function mazeIsTree(d) {
  let e = 0; for (const o of d.open) e += [1, 2, 4, 8].filter(b => o & b).length;
  return e / 2 === d.size * d.size - 1;
}
export default {
  id: 'maze', name: '迷路', tier: 'small',
  ok: (w, { K }) => K.chars(w).length >= 3 && K.chars(w).length <= 5,
  gen(ans, R, { K }) {
    const a = K.chars(ans), S = a.length >= 5 ? 6 : 5;
    for (let t = 0; t < 100; t++) {
      const open = Array(S * S).fill(0), seen = new Set([0]), st = [0];
      while (st.length) {
        const x = st[st.length - 1], r = Math.floor(x / S), c = x % S;
        const nb = R.shuffle(D).filter(([dr, dc]) => { const nr = r + dr, nc = c + dc; return nr >= 0 && nr < S && nc >= 0 && nc < S && !seen.has(nr * S + nc); });
        if (!nb.length) { st.pop(); continue; }
        const [dr, dc, b1, b2] = nb[0], y = (r + dr) * S + (c + dc);
        open[x] |= b1; open[y] |= b2; seen.add(y); st.push(y);
      }
      const d = { size: S, open, letters: Array(S * S).fill('') };
      const path = mazePath(d);
      if (!path || path.length < a.length + 3) continue;
      const P = path.length;
      a.forEach((ch, i) => { d.letters[path[Math.round((i + 1) * (P - 1) / (a.length + 1))]] = ch; });
      const onPath = new Set(path);
      for (let x = 0; x < S * S; x++) if (!onPath.has(x) && R() < 0.45) d.letters[x] = R.pick(K.G.slice(0, 45));
      if (this.solve(d)[0] !== ans) continue;
      return d;
    }
    return null;
  },
  solve(d) { if (!mazeIsTree(d)) return []; const p = mazePath(d); return p ? [p.map(x => d.letters[x]).filter(Boolean).join('')] : []; },
  hints: (d, ans) => ['入口（左上）から出口（右下）までの道は一つだけ。', '道の上にある文字だけを、入口から順に読む。', `最初の文字は「${[...ans][0]}」。`],
  view(d, h) {
    const S = d.size, u = 40, W = S * u + 8, out = [];
    for (let x = 0; x < S * S; x++) {
      const r = Math.floor(x / S), c = x % S, X = 4 + c * u, Y = 4 + r * u, o = d.open[x];
      if (!(o & 1) && !(r === 0 && c === 0)) out.push(`M${X} ${Y}h${u}`);
      if (!(o & 8)) out.push(`M${X} ${Y}v${u}`);
      if (r === S - 1 && !(c === S - 1)) out.push(`M${X} ${Y + u}h${u}`);
      if (c === S - 1 && !(r === S - 1)) out.push(`M${X + u} ${Y}v${u}`);
    }
    const cell = x => [4 + (x % S) * u, 4 + Math.floor(x / S) * u];
    const marks = [...Array(S * S).keys()].map(x => { const [X, Y] = cell(x); return `<rect data-m="${x}" x="${X}" y="${Y}" width="${u}" height="${u}" fill="none"/>`; }).join('');
    const hits = [...Array(S * S).keys()].map(x => { const [X, Y] = cell(x); return `<rect data-toy="maze_step" data-x="${x}" x="${X}" y="${Y}" width="${u}" height="${u}" fill="transparent" style="cursor:pointer"/>`; }).join('');
    const txt = d.letters.map((ch, x) => ch ? `<text x="${4 + (x % S) * u + u / 2}" y="${4 + Math.floor(x / S) * u + u / 2 + 7}" text-anchor="middle" font-size="20">${h.esc(ch)}</text>` : '').join('');
    const sk = h.board && h.board.skin, tx = sk && [3, 4, 5, 8, 10, 11].includes(sk.i) ? sk.i : 8, T = String(tx).padStart(2, '0');
    const floor = `<image href="assets/art/tex/t${T}.webp" x="4" y="4" width="${S * u}" height="${S * u}" preserveAspectRatio="xMidYMid slice"/><rect x="4" y="4" width="${S * u}" height="${S * u}" fill="#fff" opacity=".22"/>`;
    const plaq = d.letters.map((ch, x) => ch ? `<circle cx="${4 + (x % S) * u + u / 2}" cy="${4 + Math.floor(x / S) * u + u / 2}" r="14" fill="#fff8e6" stroke="#b89a5a" stroke-width="1.5"/>` : '').join('');
    const dp = out.join('');
    return `<svg class="maze" viewBox="0 -14 ${W} ${W + 28}" role="img" aria-label="迷路">${floor}${marks}<path d="${dp}" fill="none" stroke="#4a2f17" stroke-width="7" stroke-linecap="round"/><path d="${dp}" fill="none" stroke="#b98a52" stroke-width="3" stroke-linecap="round"/>${plaq}${txt}
      <text x="${4 + u / 2}" y="-2" text-anchor="middle" font-size="16">🚪</text><text x="${W - 4 - u / 2}" y="${W + 12}" text-anchor="middle" font-size="16">🏁</text>${hits}</svg>
      <p class="rule">🚪から入って、🏁へ抜ける。道の上の字を、入口から順に読む。マスを押すと印がつく（もう一度押すと消える）</p>`;
  }
};
