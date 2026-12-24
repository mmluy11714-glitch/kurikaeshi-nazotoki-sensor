import { TOYS } from '../ui/toy.js';
import { okLen } from './_util.js';
// ランプ消し（担当h）：ランプを押すと、押したランプと上下左右のランプが、ついた↔消えたが切りかわる。
// 全部消すのに押すランプの字を、盤の左上から順に読む。押す順番は関係ない。
// 答えが1つに決まるよう、盤の大きさは「押し方と明かりの組み合わせが1対1」になるものだけ使う。
const POOL = c => c.slice(0, 45);
const GRIDS = [[3, 3], [4, 3], [3, 4]];
const NB = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]];
const first = (ans, n) => `答えは「${[...ans][0]}」で始まる${n}文字。`;

// 押すと切りかわる範囲（マスごとのビット）
function masks(W, H) {
  return [...Array(W * H)].map((_, i) => {
    const r = Math.floor(i / W), c = i % W; let m = 0;
    for (const [dr, dc] of NB) { const nr = r + dr, nc = c + dc; if (nr >= 0 && nc >= 0 && nr < H && nc < W) m |= 1 << (nr * W + nc); }
    return m;
  });
}
// 押し方（全部の組み合わせ）が、明かりの組み合わせすべてに1対1で対応するか
const bijMemo = {};
function bijective(W, H) {
  const key = W + 'x' + H; if (key in bijMemo) return bijMemo[key];
  const n = W * H, ms = masks(W, H), seen = new Set();
  for (let s = 0; s < 1 << n; s++) { let x = 0; for (let i = 0; i < n; i++) if (s >> i & 1) x ^= ms[i]; seen.add(x); }
  return (bijMemo[key] = seen.size === 1 << n);
}
// 数え上げで解の一意性を確かめ、押したランプの字を左上から順に読む
function solveLights(W, H, on, ch) {
  const n = W * H, ms = masks(W, H); let x = 0;
  on.forEach((v, i) => { if (v) x |= 1 << i; });
  const sols = [];
  for (let s = 0; s < 1 << n; s++) { let e = 0; for (let i = 0; i < n; i++) if (s >> i & 1) e ^= ms[i]; if (e === x) sols.push(s); }
  if (sols.length !== 1) return [];
  return [[...Array(n).keys()].filter(i => sols[0] >> i & 1).map(i => ch[i]).join('')];
}

const lights = {
  id: 'lights', name: 'ランプ消し', tier: 'small', lv: 2, ok: okLen(2, 4),
  // 逆に作る：押すランプ（答えの字の数だけ）を決め、その押し方から明かりの初期配置を作る
  gen(ans, R, { K }) {
    const a = K.chars(ans), L = a.length;
    const grids = GRIDS.filter(([W, H]) => bijective(W, H));
    const [W, H] = R.pick(grids); const n = W * H;
    if (L > n - 3) return null;
    const ms = masks(W, H);
    const S = R.shuffle([...Array(n).keys()]).slice(0, L).sort((x, y) => x - y);
    const ch = Array(n).fill('');
    S.forEach((p, j) => { ch[p] = a[j]; });
    const dec = R.shuffle(POOL(K.G).filter(c => !a.includes(c)));
    for (let i = 0; i < n; i++) if (!ch[i]) ch[i] = dec[i];
    if (ch.join('').includes(ans)) return null; // 盤の字を左上から並べると答えそのものになるものは作らない
    let x = 0; S.forEach(p => { x ^= ms[p]; });
    if (!x) return null;
    const on = [...Array(n)].map((_, i) => (x >> i) & 1);
    return { W, H, on, ch };
  },
  solve: d => solveLights(d.W, d.H, d.on, d.ch),
  hints: (d, ans) => ['ランプを押すと、押したランプと上下左右のランプが、ついた↔消えたが切りかわる。', '全部消すのに押すランプの組み合わせを、ためしながら探す。押す順番は関係ない。', first(ans, [...ans].length)],
  view: (d, h) => `<style>.lp-b{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-width:56px;min-height:56px;padding:4px 2px;border:1.5px solid var(--ink);border-radius:8px;background:var(--box);cursor:pointer;color:inherit;font:inherit}.lp-b i{display:block;width:22px;height:22px;border-radius:50%;background:#777;border:1px solid var(--ink)}.lp-b[data-on="1"] i{background:#ffd54a;box-shadow:0 0 8px #ffd54a}.lp-b strong{font-size:18px;line-height:1.2}</style>`
    + `<div data-lamps data-w="${d.W}" data-h="${d.H}" style="margin:8px auto">`
    + `<div style="display:grid;grid-template-columns:repeat(${d.W},56px);gap:6px;justify-content:center">`
    + d.ch.map((c, i) => `<button type="button" class="lp-b" data-toy="lights_press" data-lp="${i}" data-init="${d.on[i]}" data-on="${d.on[i]}" aria-label="ランプを押す"><i></i><strong>${h.esc(c)}</strong></button>`).join('')
    + `</div>`
    + `<p style="text-align:center;margin:4px 0"><button type="button" data-toy="lights_reset" style="min-width:88px;min-height:44px;border:1.5px solid var(--ink);border-radius:8px;background:var(--box);cursor:pointer;color:inherit;font:inherit">もどす</button></p></div>`
    + `<p class="rule">ランプを押すと、押したランプと上下左右のランプが切りかわる（ついた↔消えた）。全部のランプを消すのに押すランプの字を、盤の左上から順に読む。押す順番は関係ない</p>`
};

// ランプを押す：押したランプと上下左右の状態を切りかえる（保存しない・正誤は出さない）
TOYS.lights_press = el => {
  const box = el.closest('[data-lamps]'); if (!box) return;
  const W = +box.dataset.w, H = +box.dataset.h, i = +el.dataset.lp, r = Math.floor(i / W), c = i % W;
  for (const [dr, dc] of NB) {
    const nr = r + dr, nc = c + dc; if (nr < 0 || nc < 0 || nr >= H || nc >= W) continue;
    const t = box.querySelector(`[data-lp="${nr * W + nc}"]`);
    if (t) t.dataset.on = t.dataset.on === '1' ? '0' : '1';
  }
};
// もどす：最初の明かりにもどす
TOYS.lights_reset = el => {
  const box = el.closest('[data-lamps]'); if (!box) return;
  box.querySelectorAll('[data-lp]').forEach(t => { t.dataset.on = t.dataset.init; });
};

export default lights;
