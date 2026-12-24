// ビルの見え方：端から見えるビルの数から高さを決め、上から順に各行の一番高いビルの字を読む
import { cs, gridHtml, note } from './extra_b_util.js';
import { TOYS } from '../ui/toy.js';
// マスを押すと高さの仮置きが 空→1→2→3→4→空 と変わる（紙の代わり。正誤は出さない）
TOYS.sky_cell = el => { const v = ((+el.dataset.h || 0) + 1) % 5; el.dataset.h = v; el.querySelector('.sk-h').textContent = v || ''; };
const N = 4;
let LAT = null;
const perms = a => a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p]));
const lat = () => { if (LAT) return LAT; const P = perms([1, 2, 3, 4]); LAT = []; for (const a of P) for (const b of P) { if (b.some((v, i) => v === a[i])) continue; for (const c of P) { if (c.some((v, i) => v === a[i] || v === b[i])) continue; for (const e of P) if (e.every((v, i) => v !== a[i] && v !== b[i] && v !== c[i])) LAT.push([a, b, c, e]); } } return LAT; };
const vis = l => { let m = 0, n = 0; l.forEach(v => { if (v > m) { m = v; n++; } }); return n; };
// clues: top[c], bottom[c], left[r], right[r]（null＝なし）
const fits = (g, k) => [0, 1, 2, 3].every(i => (k.top[i] == null || vis(g.map(r => r[i])) === k.top[i]) && (k.bot[i] == null || vis(g.map(r => r[i]).reverse()) === k.bot[i]) && (k.left[i] == null || vis(g[i]) === k.left[i]) && (k.right[i] == null || vis(g[i].slice().reverse()) === k.right[i]));
const sols = (k, lim = 2) => { const r = []; for (const g of lat()) if (fits(g, k)) { r.push(g); if (r.length >= lim) break; } return r; };
export default {
  id: 'sky', name: 'ビルの見え方', tier: 'small',
  ok: (w, { K }) => K.chars(w).length >= 3 && K.chars(w).length <= 4,
  gen(ans, R, { K }) {
    const A = K.chars(ans);
    for (let t = 0; t < 30; t++) {
      const g = R.pick(lat());
      const k = { top: [0, 1, 2, 3].map(c => vis(g.map(r => r[c]))), bot: [0, 1, 2, 3].map(c => vis(g.map(r => r[c]).reverse())), left: g.map(vis), right: g.map(r => vis(r.slice().reverse())) };
      const all = []; ['top', 'bot', 'left', 'right'].forEach(s => [0, 1, 2, 3].forEach(i => all.push([s, i])));
      for (const [s, i] of R.shuffle(all)) { const v = k[s][i]; k[s][i] = null; if (sols(k).length !== 1) k[s][i] = v; }
      const letters = Array(N * N).fill(null).map(() => R.pick(K.G));
      for (let r = 0; r < A.length; r++) letters[r * N + g[r].indexOf(4)] = A[r];
      const d = { k, rows: A.length, letters };
      const s = this.solve(d); if (s.length === 1 && s[0] === ans) return d;
    }
    return null;
  },
  solve(d) { const s = sols(d.k); if (s.length !== 1) return []; const g = s[0]; let o = ''; for (let r = 0; r < d.rows; r++) o += d.letters[r * N + g[r].indexOf(4)]; return [o]; },
  hints: () => ['外側の「4」と「1」から決めていく。', '「4」が見える方向の端は、そこから順に高さ1,2,3,4と並ぶ。「1」が見える端は、すぐ隣が高さ4。', '上から順に、よこ1本ごとの高さ4のビルのマスの字を読む。'],
  view: (d, h) => { const c = (v, s = '') => `<div style="width:30px;height:44px;line-height:44px;text-align:center;font-size:15px;${s}">${v == null ? '' : v}</div>`; const t = (v) => `<div style="width:44px;height:26px;text-align:center;font-size:15px">${v == null ? '' : v}</div>`;
    return `${note(`高さ1〜4。外の数字は、そこから見えるビルの数。上から${d.rows}段ぶん、それぞれ高さ4のビルの字を読む`)}<div style="display:flex;justify-content:center"><div><div style="display:flex;margin-left:30px">${d.k.top.map(t).join('')}</div><div style="display:flex"><div>${d.k.left.map(v => c(v)).join('')}</div>${gridHtml(N, 44, d.letters.map((x, i) => `<button type="button" data-toy="sky_cell" data-h="0" aria-label="このマスの高さを仮に決める" style="${cs(44, 'padding:0;margin:0;font:inherit;color:inherit;cursor:pointer;' + (Math.floor(i / N) < d.rows ? '' : 'opacity:.55;'))}">${h.esc(x)}<small class="sk-h" style="position:absolute;top:0;left:2px;font-size:10px"></small></button>`))}<div>${d.k.right.map(v => c(v)).join('')}</div></div><div style="display:flex;margin-left:30px">${d.k.bot.map(t).join('')}</div></div></div>`; }
};
