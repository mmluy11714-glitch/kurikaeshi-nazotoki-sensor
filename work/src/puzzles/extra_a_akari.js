import { TOYS } from '../ui/toy.js';
// 明かり置き（No147）：白いマスに明かりを置いて、全部の白マスを照らす。明かりは縦横にまっすぐ光り、黒マスで止まる。明かりのマスの字を左上から読む
import { okLen, svgOpen, txt } from './extra_a_util.js';
const S = 5;
// black＝黒マスのindex配列、nums＝{index:数}。解を数える（2まで）。見つけた解の明かりの位置の配列を返す
function solveAll(black, nums, rnd) {
  const isB = new Set(black), whites = [...Array(S * S).keys()].filter(i => !isB.has(i)), idx = new Map(whites.map((c, k) => [c, k]));
  const seg = c => { const out = [c], r = Math.floor(c / S), k = c % S; for (const [a, b] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { let x = r + a, y = k + b; while (x >= 0 && x < S && y >= 0 && y < S && !isB.has(x * S + y)) { out.push(x * S + y); x += a; y += b; } } return out; };
  const see = new Map(whites.map(c => [c, seg(c)]));
  const lastOf = c => Math.max(...see.get(c).map(x => idx.get(x))); // この白マスを照らせる最後の位置
  const nbOf = new Map(Object.keys(nums).map(b => { const r = Math.floor(b / S), k = b % S; return [+b, [[0, 1], [0, -1], [1, 0], [-1, 0]].map(([a, d]) => [r + a, k + d]).filter(([x, y]) => x >= 0 && x < S && y >= 0 && y < S).map(([x, y]) => x * S + y).filter(i => !isB.has(i))]; }));
  const found = [], light = new Set(), lit = new Map();
  const order = rnd ? rnd(whites) : whites; // 並びはそのまま idx に使う
  const pos = new Map(order.map((c, k) => [c, k])), lastP = c => Math.max(...see.get(c).map(x => pos.get(x)));
  const checkAt = new Map(); order.forEach(c => { const k = lastP(c); (checkAt.get(k) || checkAt.set(k, []).get(k)).push({ t: 'lit', c }); });
  for (const [b, ns] of nbOf) { const k = Math.max(-1, ...ns.map(x => pos.get(x))); (checkAt.get(k) || checkAt.set(k, []).get(k)).push({ t: 'num', b }); }
  const okAt = k => (checkAt.get(k) || []).every(x => x.t === 'lit' ? lit.get(x.c) > 0 : nbOf.get(x.b).filter(y => light.has(y)).length === nums[x.b]);
  const rec = k => {
    if (found.length > 1) return;
    if (k === order.length) { found.push([...light].sort((a, b) => a - b)); return; }
    const c = order[k];
    for (const v of [1, 0]) {
      if (v) { if (lit.get(c) > 0 && see.get(c).some(x => light.has(x))) continue; if (see.get(c).some(x => light.has(x))) continue; light.add(c); see.get(c).forEach(x => lit.set(x, (lit.get(x) || 0) + 1)); }
      if (okAt(k)) rec(k + 1);
      if (v) { light.delete(c); see.get(c).forEach(x => lit.set(x, lit.get(x) - 1)); }
    }
  };
  rec(0); return found;
}
const akRedraw = w => {
  const S = +w.dataset.s, black = new Set(JSON.parse(w.dataset.black)), lamps = new Set([...w.querySelectorAll('[data-toy="akari_cell"][data-on="1"]')].map(g => +g.dataset.i)), lit = new Set(lamps);
  lamps.forEach(L => { const r = Math.floor(L / S), k = L % S; [[0, 1], [0, -1], [1, 0], [-1, 0]].forEach(([a, b]) => { let x = r + a, y = k + b; while (x >= 0 && x < S && y >= 0 && y < S && !black.has(x * S + y)) { lit.add(x * S + y); x += a; y += b; } }); });
  w.querySelectorAll('[data-toy="akari_cell"]').forEach(g => { const i = +g.dataset.i, on = lamps.has(i); g.querySelector('.ak-r').style.fill = on ? '#ffe98a' : lit.has(i) ? '#fff6cc' : ''; g.querySelector('.ak-l').style.display = on ? '' : 'none'; });
};
TOYS.akari_cell = el => { el.dataset.on = el.dataset.on === '1' ? '' : '1'; akRedraw(el.closest('.ak-wrap')); };
export default {
  id: 'akari', name: '明かり置き', tier: 'small', ok: okLen(3, 5),
  gen(ans, R, { K }) {
    const A = K.chars(ans);
    for (let t = 0; t < 600; t++) {
      const black = R.shuffle([...Array(S * S).keys()]).slice(0, R.int(4, 7)).sort((a, b) => a - b), isB = new Set(black);
      const all = {}; black.forEach(b => { all[b] = 0; });
      // 数字つきの黒マスの数は、解を見つけてから決める。まず数なしで解をひとつ探す
      const first = solveAll(black, {}, w => R.shuffle(w)); if (!first.length) continue;
      const sol = first[0]; if (sol.length !== A.length) continue;
      const sset = new Set(sol); const nums = {};
      black.forEach(b => { const r = Math.floor(b / S), k = b % S; nums[b] = [[0, 1], [0, -1], [1, 0], [-1, 0]].filter(([a, d]) => { const x = r + a, y = k + d; return x >= 0 && x < S && y >= 0 && y < S && sset.has(x * S + y); }).length; });
      if (solveAll(black, nums).length !== 1) continue;
      let cur = { ...nums }; for (const b of R.shuffle(black)) { const t2 = { ...cur }; delete t2[b]; if (solveAll(black, t2).length === 1) cur = t2; }
      const letters = [...Array(S * S)].map(() => R.pick(K.G)); sol.forEach((c, i) => { letters[c] = A[i]; });
      return { black, nums: cur, letters };
    }
    return null;
  },
  solve(d) { const s = solveAll(d.black, d.nums); return s.length === 1 ? [s[0].map(c => d.letters[c]).join('')] : []; },
  hints: () => ['黒マスの数字が大きいところから、明かりを置くマスを決めていく。', '黒マスの数字は、そのマスの上下左右にある明かりの数。0なら、まわりに明かりを置けない。', '明かりを置いたマスの字を、左上から右へ、上の段から順に読む。'],
  view(d) {
    const cs = 42, W = S * cs + 8; let s = svgOpen(W, W); const B = new Set(d.black);
    d.letters.forEach((c, i) => { const r = Math.floor(i / S), k = i % S, x = 4 + k * cs, y = 4 + r * cs; if (B.has(i)) s += `<rect x="${x}" y="${y}" width="${cs}" height="${cs}" fill="#22262e" stroke="var(--ink)"/>` + (d.nums[i] !== undefined ? txt(x + cs / 2, y + cs / 2 + 1, d.nums[i], 22, '#fff', 'font-weight="700"') : ''); else s += `<g data-toy="akari_cell" data-i="${i}" data-on="" style="cursor:pointer" aria-label="マス${i + 1}に明かりを置く・消す"><rect class="ak-r" x="${x}" y="${y}" width="${cs}" height="${cs}" fill="var(--box)" stroke="var(--ink)" stroke-width="1"/>` + txt(x + cs / 2, y + cs / 2 + 1, c, 20) + `<circle class="ak-l" cx="${x + cs - 9}" cy="${y + 9}" r="6" fill="#f5b400" stroke="#7a5a00" style="display:none"/></g>`; });
    return `<div class="ak-wrap" data-s="${S}" data-black='${JSON.stringify(d.black)}'><div class="cap" style="font-size:13px;color:var(--ink)">白いマスを押すと明かりが置かれる（もう一度押すと消える）。明かりの光があたるマスは色がつく。白マスに明かりを置いて、全部の白マスを照らす。明かりは縦横にまっすぐ光り、黒マスで止まる。明かり同士は照らしあわない。黒マスの数字は、そのまわりの明かりの数。明かりを置いたマスの字を、上の段から順に読む。</div>` + s + '</svg></div>';
  }
};
