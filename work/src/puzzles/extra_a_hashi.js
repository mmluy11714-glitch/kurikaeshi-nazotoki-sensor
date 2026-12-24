// 橋かけ（No145）：島の数字の本数だけ橋をかける。2本かけた橋の下にあるマスの字を、左上から順に読む
import { okLen, svgOpen, txt } from './extra_a_util.js';
const S = 5;
// 島どうしのつなぎ方（となり合う島のペア）
function edgesOf(isl) {
  const at = new Map(isl.map((p, i) => [p[0] * S + p[1], i])), E = [];
  isl.forEach(([r, c], i) => {
    for (const [a, b] of [[0, 1], [1, 0]]) { let x = r + a, y = c + b; const cells = []; while (x >= 0 && x < S && y >= 0 && y < S) { const j = at.get(x * S + y); if (j !== undefined) { E.push({ a: i, b: j, cells }); break; } cells.push(x * S + y); x += a; y += b; } }
  });
  return E;
}
const crosses = (e, f) => e.cells.some(c => f.cells.includes(c));
// 答えの数を数える（2まで）。num[i]＝島iの数、E＝つなぎ方
function solveAll(isl, num, E) {
  const n = isl.length, cnt = Array(E.length).fill(0), rem = num.slice(), left = Array(n).fill(0); E.forEach(e => { left[e.a]++; left[e.b]++; });
  const found = [];
  const conn = () => { const p = [...Array(n).keys()]; const f = x => (p[x] === x ? x : (p[x] = f(p[x]))); E.forEach((e, i) => { if (cnt[i]) p[f(e.a)] = f(e.b); }); return new Set(p.map((_, i) => f(i))).size === 1; };
  const rec = i => {
    if (found.length > 1) return;
    if (i === E.length) { if (rem.every(x => x === 0) && conn()) found.push(cnt.slice()); return; }
    const e = E[i]; left[e.a]--; left[e.b]--;
    for (let k = 0; k <= 2; k++) {
      if (k > rem[e.a] || k > rem[e.b]) break;
      if (k && E.some((f, j) => j < i && cnt[j] && crosses(e, f))) break;
      const ra = rem[e.a] - k, rb = rem[e.b] - k;
      if (ra > 2 * left[e.a] || rb > 2 * left[e.b]) continue;
      cnt[i] = k; rem[e.a] = ra; rem[e.b] = rb; rec(i + 1); rem[e.a] += k; rem[e.b] += k; cnt[i] = 0;
    }
    left[e.a]++; left[e.b]++;
  };
  rec(0); return found;
}
import { TOYS } from '../ui/toy.js';
export default {
  id: 'hashi', name: '橋かけ', tier: 'small', ok: okLen(3, 5),
  gen(ans, R, { K }) {
    const A = K.chars(ans);
    for (let t = 0; t < 4000; t++) {
      const cells = R.shuffle([...Array(S * S).keys()]).slice(0, R.int(5, 8)), isl = cells.map(c => [Math.floor(c / S), c % S]);
      if (isl.some((p, i) => isl.some((q, j) => j > i && Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) === 1))) continue;
      const E = edgesOf(isl), cnt = E.map(() => (R.int(0, 9) < 3 ? 0 : R.int(0, 9) < 4 ? 2 : 1));
      if (E.some((e, i) => cnt[i] && E.some((f, j) => j < i && cnt[j] && crosses(e, f)))) continue;
      const num = Array(isl.length).fill(0); E.forEach((e, i) => { num[e.a] += cnt[i]; num[e.b] += cnt[i]; });
      if (num.some(x => x < 1 || x > 8)) continue;
      const dbl = [...new Set(E.flatMap((e, i) => (cnt[i] === 2 ? e.cells : [])))].sort((a, b) => a - b);
      if (dbl.length !== A.length) continue;
      const sv = solveAll(isl, num, E); if (sv.length !== 1 || sv[0].join() !== cnt.join()) continue;
      const letters = [...Array(S * S)].map(() => R.pick(K.G)); dbl.forEach((c, i) => { letters[c] = A[i]; });
      return { isl, num, letters };
    }
    return null;
  },
  solve(d) {
    const E = edgesOf(d.isl), s = solveAll(d.isl, d.num, E); if (s.length !== 1) return [];
    const dbl = [...new Set(E.flatMap((e, i) => (s[0][i] === 2 ? e.cells : [])))].sort((a, b) => a - b); return [dbl.map(c => d.letters[c]).join('')];
  },
  hints: () => ['島は、まっすぐ（たて・よこ）に橋でつなぐ。島から出る橋は、数字の本数ぶん。橋は2本まで並べてよく、ほかの橋と交差しない。全部の島が1つにつながる。', '島が1つしかつなげない所や、数字が大きい島から決める。', '橋が2本になった所の下にあるマスの字を、左上から順に読む。'],
  view(d) {
    const cs = 42, W = S * cs + 8, at = ([r, c]) => [4 + c * cs + cs / 2, 4 + r * cs + cs / 2];
    let s = '<p class="small" style="margin:0 0 4px;text-align:center">島を橋でつなぐ（数字は橋の本数）。線をタップすると、1本→2本→なし、と変わる。橋が2本になった所の下の字を、左上から順に読む。</p>' + svgOpen(W, W);
    d.letters.forEach((c, i) => { const r = Math.floor(i / S), k = i % S; if (d.isl.some(p => p[0] === r && p[1] === k)) return; const x = 4 + k * cs, y = 4 + r * cs; s += `<rect x="${x}" y="${y}" width="${cs}" height="${cs}" fill="none" stroke="var(--line)" stroke-width="1"/>` + txt(x + cs - 10, y + cs - 10, c, 13, 'var(--sub)'); });
    edgesOf(d.isl).forEach(e => {
      const [x1, y1] = at(d.isl[e.a]), [x2, y2] = at(d.isl[e.b]), hz = y1 === y2;
      const lo = hz ? Math.min(x1, x2) + 17 : Math.min(y1, y2) + 17, hi = hz ? Math.max(x1, x2) - 17 : Math.max(y1, y2) - 17;
      const P = v => (hz ? [v, y1] : [x1, v]), [ax, ay] = P(lo), [bx, by] = P(hi), [ox, oy] = hz ? [0, 4] : [4, 0];
      const seg = (dx, dy, w, extra = '') => `<line x1="${ax + dx}" y1="${ay + dy}" x2="${bx + dx}" y2="${by + dy}" stroke-width="${w}" stroke-linecap="round" ${extra}/>`;
      const hit = hz ? `<rect x="${ax}" y="${ay - 16}" width="${bx - ax}" height="32" fill="transparent"/>` : `<rect x="${ax - 16}" y="${ay}" width="32" height="${by - ay}" fill="transparent"/>`;
      s += `<g data-toy="hashi_bridge" data-n="0" role="button" tabindex="0" aria-label="橋 0本" style="cursor:pointer">${hit}`
        + seg(0, 0, 1.5, 'class="hb-base" stroke="var(--line)" stroke-dasharray="4 3"')
        + `<g class="hb-1" visibility="hidden" stroke="var(--ink)">${seg(0, 0, 3)}</g>`
        + `<g class="hb-2" visibility="hidden" stroke="var(--ink)">${seg(ox, oy, 2.5)}${seg(-ox, -oy, 2.5)}</g></g>`;
    });
    d.isl.forEach((p, i) => { const [cx, cy] = at(p); s += `<circle cx="${cx}" cy="${cy}" r="17" fill="var(--box)" stroke="var(--ink)" stroke-width="2"/>` + txt(cx, cy + 1, d.num[i], 20, 'currentColor', 'font-weight="700"'); });
    return s + '</svg>';
  }
};
// 線（橋の候補）を押すと 0本→1本→2本→0本 と変わる。答えには使わない
TOYS.hashi_bridge = el => {
  const n = ((+el.dataset.n || 0) + 1) % 3; el.dataset.n = n;
  el.querySelector('.hb-base').setAttribute('visibility', n ? 'hidden' : 'visible');
  el.querySelector('.hb-1').setAttribute('visibility', n === 1 ? 'visible' : 'hidden');
  el.querySelector('.hb-2').setAttribute('visibility', n === 2 ? 'visible' : 'hidden');
  el.setAttribute('aria-label', `橋 ${n}本`);
};
