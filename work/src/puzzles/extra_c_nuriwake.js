// 地図の塗り分け（No170）：となりあう（たて・よこ）マスは別の色。赤●のマスの字を、上の段から左へ順に読む。タップで色が変わる
import { wrap } from './extra_c_lib.js';
import { TOYS } from '../ui/toy.js';
// タップで 白→赤→青→黄→白（紙の代わり。最初から色のあるマスは変えられない）
TOYS.nuriwake_col = el => { if (el.dataset.lock) return; const n = (+el.dataset.c + 1) % 4; el.dataset.c = n; el.className = 'cl cc' + n; el.querySelector('i').textContent = ['', '●', '▲', '■'][n]; };
const N = 9, nb = i => [i % 3 > 0 ? i - 1 : -1, i % 3 < 2 ? i + 1 : -1, i >= 3 ? i - 3 : -1, i < 6 ? i + 3 : -1].filter(x => x >= 0);
// 開いているマスを埋める全ての塗り方から、赤のマスの字の並びを集める（1通りに決まれば答え）
function reads(d) {
  const out = new Set(), col = Array(N).fill(0);
  const rec = i => {
    if (i === N) { out.add([...Array(N).keys()].filter(k => col[k] === 1).map(k => d.chars[k]).join('')); return; }
    for (const c of d.pre[i] ? [d.pre[i]] : [1, 2, 3]) {
      if (nb(i).some(j => j < i && col[j] === c)) continue;
      col[i] = c; rec(i + 1);
    }
    col[i] = 0;
  };
  rec(0); return out;
}
export default {
  id: 'nuriwake', name: '塗り分け', tier: 'small',
  ok: (w, { K }) => K.chars(w).length >= 2 && K.chars(w).length <= 5,
  gen(ans, R, { K }) {
    const A = K.chars(ans), L = A.length;
    for (let t = 0; t < 60; t++) {
      const col = Array(N).fill(0);
      const rec = i => { if (i === N) return true; for (const c of R.shuffle([1, 2, 3])) { if (nb(i).some(j => j < i && col[j] === c)) continue; col[i] = c; if (rec(i + 1)) return true; } col[i] = 0; return false; };
      if (!rec(0) || col.filter(c => c === 1).length !== L) continue;
      let ai = 0; const chars = col.map(c => (c === 1 ? A[ai++] : R.pick(K.G)));
      const d = { chars, pre: {} };
      for (const i of R.shuffle([...Array(N).keys()])) { if (reads(d).size === 1) break; d.pre[i] = col[i]; }
      if (reads(d).size === 1 && Object.keys(d.pre).length <= 6) return d;
    }
    return null;
  },
  solve(d) { const s = reads(d); return s.size === 1 ? [...s] : []; },
  hints: () => ['マスは3色（赤●・青▲・黄■）。となりあうマスは同じ色にできない。', '最初から色のついたマス（太い枠）から、となりを順に決めていく。', '赤●のマスが決まれば、その字を上の段から左へ読む。'],
  view: (d, h) => wrap('nuri', `<div style="display:flex;flex-direction:column;align-items:center;gap:8px"><div style="display:grid;grid-template-columns:repeat(3,44px);gap:3px">${d.chars.map((c, i) => { const p = d.pre[i] || 0; return `<button type="button" class="cl cc${p}" data-c="${p}" ${p ? 'data-lock="1"' : ''} data-toy="nuriwake_col" aria-label="色を変える"><i>${['', '●', '▲', '■'][p]}</i>${h.esc(c)}</button>`; }).join('')}</div>
    <div class="cap" style="font-size:13px;color:var(--ink);text-align:left;max-width:320px">となりあう（たて・よこ）マスは別の色にする。色は3つ（●・▲・■）。<br>タップで色が変わる。<br>赤●のマスの字を、上の段から左へ順に読む。</div></div>`)
};
