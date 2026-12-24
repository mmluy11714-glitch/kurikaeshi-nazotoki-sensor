// なぞった線の形が字になる（No183）：線の形→字の表で読む。3×3の点をタップして実際になぞり、出る字を確かめることもできる
import { wrap, SHAPES, shapeSvg } from './extra_c_lib.js';
const NAMES = Object.keys(SHAPES);
export default {
  id: 'nazoru', name: 'なぞる形', tier: 'small',
  ok: (w, { K }) => K.chars(w).length >= 2 && K.chars(w).length <= 5 && new Set(K.chars(w)).size <= 6,
  gen(ans, R, { K }) {
    const A = K.chars(ans), set = [...new Set(A)], decoys = R.shuffle(K.G.filter(c => !set.includes(c))).slice(0, R.int(1, 2));
    const nm = R.shuffle(NAMES), all = set.concat(decoys), key = all.map((c, i) => [nm[i], c]), m = new Map(key.map(([n, c]) => [c, n]));
    return { seq: A.map(c => m.get(c)), key: R.shuffle(key) };
  },
  solve(d) { const m = new Map(d.key.map(([n, c]) => [n, c])); const r = d.seq.map(n => m.get(n)); return r.every(Boolean) && new Set(d.key.map(k => k[0])).size === d.key.length ? [r.join('')] : []; },
  hints: () => ['上にならぶのは線の形（緑の点が始まり）。下の表は「形→字」。', '形を1つずつ表と照らす。右の点の盤をなぞると、表にある形なら字が出る。', '同じ形でも、向きを反対にたどって描いた線は同じ字になる。'],
  view: (d, h) => { const key = {}; d.key.forEach(([n, c]) => { const s = SHAPES[n]; key[s.join('')] = c; });
    return wrap('nazoru', `<div class="row" style="flex-wrap:nowrap;align-items:flex-start;gap:8px"><div style="flex:1;min-width:0">
      <div class="cap">線の形（順に）</div><div class="row" style="gap:2px;flex-wrap:nowrap">${d.seq.map(n => `<span style="border:1px solid var(--line);border-radius:6px;background:var(--box);line-height:0">${shapeSvg(SHAPES[n], 34)}</span>`).join('')}</div>
      <div class="cap">形→字の表</div><div class="row" style="gap:2px">${d.key.map(([n, c]) => `<span class="chip" style="min-width:38px;padding:0 1px;line-height:1">${shapeSvg(SHAPES[n], 30)}<b>${h.esc(c)}</b></span>`).join('')}</div></div>
      <div><svg width="132" height="132" viewBox="0 0 132 132" style="border:1.5px solid var(--ink);border-radius:8px;background:var(--box);display:block">${[...Array(9).keys()].map(i => `<circle cx="${22 + 44 * (i % 3)}" cy="${22 + 44 * Math.floor(i / 3)}" r="4" fill="#888"/>`).join('')}<polyline class="trace" points="" fill="none" stroke="#c0392b" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>${[...Array(9).keys()].map(i => `<rect x="${44 * (i % 3)}" y="${44 * Math.floor(i / 3)}" width="44" height="44" fill="#000" fill-opacity="0" onclick="XC.dot(this,${i})" style="cursor:pointer"/>`).join('')}</svg>
      <div class="row" style="gap:3px"><button onclick="XC.undo(this)" style="font-size:12px">もどす</button><button onclick="XC.clear(this)" style="font-size:12px">けす</button></div><div class="disp" style="font-size:13px">なぞってみよう</div></div></div>`, `data-key="${h.esc(JSON.stringify(key))}"`); }
};
