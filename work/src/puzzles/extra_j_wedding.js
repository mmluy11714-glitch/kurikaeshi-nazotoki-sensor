import { TOYS } from '../ui/toy.js';
import { itemEl } from '../ui/items.js';
import { okLen } from './_util.js';
import { PIC } from './extra_i_ehon.js';
// 結婚式の謎（Q3・Q5）から。
// ① 絵の言葉を消す：行ごとの絵の名前が、その行の中に混ざっている。見つけて消す。残った字を上から順に読む。
// ② 葉のゆくえ：赤い花から、葉の向いている方へ、いちばん近い花まで進む。止まるまでの字を読む。
TOYS.eke_cell = el => el.classList.toggle('x');
TOYS.hap_node = el => el.classList.toggle('vis');

const W = 5;
const occ = (row, nm) => { const r = [...row], n = [...nm], out = []; for (let i = 0; i + n.length <= r.length; i++) if (n.every((c, k) => r[i + k] === c)) out.push(i); return out; };
const first = (ans, n) => `答えは「${[...ans][0]}」で始まる${n}文字。`;
export const ekesu = {
  id: 'ekesu', name: '絵の言葉を消す', tier: 'small', lv: 2,
  ok: okLen(2, 5),
  gen(ans, R, { K }) {
    const A = K.chars(ans), m = A.length;
    for (let t = 0; t < 120; t++) {
      const h = R.pick([3, 4]); if (h * 3 < m) continue;
      const lo = Array(h).fill(0); let left = m, bad = false;
      while (left > 0) { const i = R.int(0, h - 1); if (lo[i] < 3) { lo[i]++; left--; } }
      const used = new Set(), rows = [], pics = []; let p = 0;
      for (let r = 0; r < h && !bad; r++) {
        const len = W - lo[r], pool = PIC.filter(([, nm]) => [...nm].length === len && !used.has(nm)); if (!pool.length) { bad = true; break; }
        const [ref, nm] = R.pick(pool); used.add(nm);
        const o = R.int(0, lo[r]), pre = A.slice(p, p + o), post = A.slice(p + o, p + lo[r]); p += lo[r];
        rows.push([...pre, ...nm, ...post]); pics.push({ ref, nm });
      }
      if (bad) continue;
      const d = { rows, pics };
      const s = ekesu.solve(d, { K }); if (s.length === 1 && s[0] === ans) return d;
    }
    return null;
  },
  solve(d) {
    let out = '';
    for (let r = 0; r < d.rows.length; r++) {
      const row = d.rows[r].join(''), nm = d.pics[r].nm, os = occ(row, nm); if (os.length !== 1) return [];
      out += [...row].filter((c, i) => i < os[0] || i >= os[0] + [...nm].length).join('');
    }
    return [out];
  },
  hints: (d, ans) => [
    '行ごとに、絵が何かを言葉にする。',
    'その言葉を、同じ行の中から見つけて消す。残った字を、上の行から順に読む。',
    first(ans, [...ans].length)
  ],
  view: (d, h) => `<p class="small">花壇の札が、字のならびに混ざってしまった。</p>
    <div class="ekg">${d.rows.map((row, r) => `<div class="ekr"><span class="ekp">${itemEl(d.pics[r].ref)}</span>${row.map(c => `<button type="button" class="ekc" data-toy="eke_cell">${h.esc(c)}</button>`).join('')}</div>`).join('')}</div>
    <p class="rule">行の絵の名前を、その行の中から探して消す（押すと印がつく）。残った字を、上の行から順に読む。</p>`
};

// ② 葉のゆくえ
const DIRS = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]]; // 0=上 から時計回り
const GW = 5, GH = 5;
const nextNode = (g, r, c, d) => { let y = r + DIRS[d][1], x = c + DIRS[d][0]; while (y >= 0 && y < GH && x >= 0 && x < GW) { if (g[y][x]) return [y, x]; y += DIRS[d][1]; x += DIRS[d][0]; } return null; };
export const happa = {
  id: 'happa', name: '葉のゆくえ', tier: 'small', lv: 2,
  ok: okLen(3, 5),
  gen(ans, R, { K }) {
    const A = K.chars(ans), m = A.length, G = K.G.slice(0, 45);
    for (let t = 0; t < 300; t++) {
      const g = [...Array(GH)].map(() => Array(GW).fill(null)), block = new Set();
      let r = R.int(0, GH - 1), c = R.int(0, GW - 1); const start = [r, c], path = [[r, c]]; g[r][c] = { ch: A[0], d: 0 };
      let ok = true;
      for (let i = 1; i < m && ok; i++) {
        const opts = [];
        for (let d = 0; d < 8; d++) for (let k = 1; k <= 4; k++) { const y = r + DIRS[d][1] * k, x = c + DIRS[d][0] * k; if (y < 0 || y >= GH || x < 0 || x >= GW) break; if (g[y][x] || block.has(y + ',' + x)) break; opts.push([d, k, y, x]); }
        if (!opts.length) { ok = false; break; }
        const [d, k, y, x] = R.pick(opts);
        for (let j = 1; j < k; j++) block.add((r + DIRS[d][1] * j) + ',' + (c + DIRS[d][0] * j));
        g[r][c].d = d; g[y][x] = { ch: A[i], d: 0 }; r = y; c = x; path.push([y, x]);
      }
      if (!ok) continue;
      // 目くらましの花
      const free = []; for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) if (!g[y][x] && !block.has(y + ',' + x)) free.push([y, x]);
      R.shuffle(free).slice(0, R.int(4, 7)).forEach(([y, x]) => { g[y][x] = { ch: R.pick(G), d: R.int(0, 7) }; });
      // 最後の花は、どこにも届かない向きにする
      const [ey, ex] = path[m - 1], dead = [0, 1, 2, 3, 4, 5, 6, 7].filter(d => !nextNode(g, ey, ex, d));
      if (!dead.length) continue; g[ey][ex].d = R.pick(dead);
      const d = { g, start };
      const s = happa.solve(d); if (s.length === 1 && s[0] === ans) return d;
    }
    return null;
  },
  solve(d) {
    let [r, c] = d.start, out = '', seen = new Set();
    while (true) { const k = r + ',' + c; if (seen.has(k)) return []; seen.add(k); const n = d.g[r][c]; out += n.ch; const nx = nextNode(d.g, r, c, n.d); if (!nx) break; [r, c] = nx; }
    return [out];
  },
  hints: (d, ans) => [
    '赤い花から始める。葉の向いている方を見る。',
    'その方向で、いちばん近い花まで進む。そこでまた葉の向きを見る。葉がどこも指さなくなったら終わり。',
    first(ans, [...ans].length)
  ],
  view: (d, h) => `<p class="small">花の妖精が通った道。葉が、次の花を指している。</p>
    <div class="hpg">${d.g.map((row, y) => row.map((n, x) => n
      ? `<button type="button" class="hpn${y === d.start[0] && x === d.start[1] ? ' st' : ''}" data-toy="hap_node"><b>${h.esc(n.ch)}</b><i class="lf" style="transform:rotate(${n.d * 45}deg)"></i></button>`
      : '<span class="hpe"></span>').join('')).join('')}</div>
    <p class="rule">赤い花から、葉の向いている方へ、いちばん近い花まで進む。葉がどこも指さなくなるまで進み、通った花の字を順に読む。</p>`
};
export default [ekesu, happa];
