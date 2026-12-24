// 影から立体を当てる（No174）：積み木を正面と右から見た影と、全部の個数から、積み木のあるマスを決める。あるマスの字を順に読む
import { wrap } from './extra_c_lib.js';
const consistent = d => {
  const out = new Set(), h = Array(9).fill(0);
  const rec = (i, sum) => {
    if (i === 9) { if (sum === d.total && [0, 1, 2].every(c => Math.max(h[c], h[c + 3], h[c + 6]) === d.front[c])) out.add(h.map((x, k) => (x ? d.chars[k] : '')).join('')); return; }
    const r = Math.floor(i / 3), c = i % 3;
    for (let v = 0; v <= Math.min(3, d.front[c], d.side[r]); v++) {
      if (sum + v > d.total) break;
      h[i] = v;
      if (c === 2 && Math.max(h[i - 2], h[i - 1], h[i]) !== d.side[r]) continue;
      rec(i + 1, sum + v);
    }
    h[i] = 0;
  };
  rec(0, 0); return out;
};
import { TOYS } from '../ui/toy.js';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// マスの上の積み木（高さ分の小さな四角）
const KCOL = ['#d9533f', '#e8b43a', '#4f8fc0', '#5aa66a'];
const kagePips = h => Array(h).fill(0).map((_, k) => `<span style="display:block;width:34px;height:11px;border-radius:2px;background:${KCOL[k % 4]};box-shadow:inset 0 2px 0 rgba(255,255,255,.45),inset 0 -2px 0 rgba(0,0,0,.2),0 1px 1px rgba(0,0,0,.3)"></span>`).join('');
// いまの積み木から、正面と右の影と個数を出す（問題の影とは比べない。見比べるのは遊ぶ人）
function kageRedraw(w) {
  const H = Array(9).fill(0);
  w.querySelectorAll('[data-toy="kage_cell"]').forEach(b => { H[+b.dataset.i] = +b.dataset.h; });
  const front = [0, 1, 2].map(c => Math.max(H[c], H[c + 3], H[c + 6])), side = [0, 1, 2].map(r => Math.max(H[r * 3], H[r * 3 + 1], H[r * 3 + 2]));
  w.querySelector('[data-now-f]').textContent = front.join(' ');
  w.querySelector('[data-now-s]').textContent = side.join(' ');
  w.querySelector('[data-now-t]').textContent = H.reduce((a, b) => a + b, 0);
}
// マスを押すたびに積み木が1つ増え、4つ目で空に戻る
TOYS.kage_cell = el => {
  const w = el.closest('.kage-wrap'), h = (+el.dataset.h + 1) % 4;
  el.dataset.h = h; el.querySelector('.kp').innerHTML = kagePips(h);
  kageRedraw(w);
};
export default {
  id: 'kageblock', name: '影から積み木', tier: 'small',
  ok: (w, { K }) => K.chars(w).length >= 2 && K.chars(w).length <= 5,
  gen(ans, R, { K }) {
    const A = K.chars(ans);
    for (let t = 0; t < 80; t++) {
      const occ = R.shuffle([...Array(9).keys()]).slice(0, A.length).sort((a, b) => a - b);
      const hh = Array(9).fill(0); occ.forEach(i => { hh[i] = R.int(1, 3); });
      let ai = 0; const chars = hh.map(v => (v ? A[ai++] : R.pick(K.G)));
      const d = { chars, front: [0, 1, 2].map(c => Math.max(hh[c], hh[c + 3], hh[c + 6])), side: [0, 1, 2].map(r => Math.max(hh[r * 3], hh[r * 3 + 1], hh[r * 3 + 2])), total: hh.reduce((a, b) => a + b, 0) };
      if (consistent(d).size === 1) return d;
    }
    return null;
  },
  solve(d) { const s = consistent(d); return s.size === 1 ? [...s] : []; },
  hints: () => ['積み木は3×3のマスの上に積んである。正面と右から見た影と、全部の個数が書いてある。', '正面の影は「盤のたて1本ごとの、いちばん高い段」、右の影は「盤のよこ1本ごとの、いちばん高い段」。影の高さが0のたて・よこのマスは空っぽ。', '影の高さと個数が合うように積めるマスを決め、積んであるマスの字を上の段から順に読む。'],
  view: (d, h) => {
    const wall = 'background:#efe3c3 url(assets/art/tex/t03.webp) center/cover;border:2px solid #b49a64;border-radius:6px;padding:4px';
    const dk = '#2f3340';
    const side = d.side.map(v => `<div style="height:54px;display:flex;align-items:center;gap:6px"><div style="height:22px;width:${v * 24}px;background:${dk};opacity:.85;border-radius:0 3px 3px 0"></div><b style="font-size:12px;color:#4a4333">${v}</b></div>`).join('');
    const cells = d.chars.map((c, i) => `<button type="button" class="cl" data-toy="kage_cell" data-i="${i}" data-h="0" aria-label="マス${i + 1}の積み木を増やす" style="cursor:pointer;padding:0;margin:0;color:inherit;font-family:inherit;position:relative;width:50px;height:54px;border-radius:4px;background:rgba(255,255,255,.3);border:1px solid rgba(90,60,20,.45);font-size:20px;line-height:1;padding-top:6px;box-sizing:border-box;vertical-align:top">${esc(c)}<span class="kp" style="position:absolute;left:0;right:0;bottom:3px;display:flex;flex-direction:column-reverse;align-items:center;gap:0"></span></button>`).join('');
    const front = d.front.map(f => `<div style="width:50px;display:flex;flex-direction:column;align-items:center"><div style="height:36px;display:flex;flex-direction:column;justify-content:flex-end;width:50px"><div style="height:${f * 12}px;background:${dk};opacity:.85"></div></div><b style="font-size:12px;color:#4a4333">${f}</b></div>`).join('');
    return wrap('kageb', `<div class="kage-wrap"><div style="display:flex;gap:14px;align-items:flex-start;flex-wrap:wrap">
      <div><div style="font-size:12px;color:#6b5b3a;margin-bottom:3px">🧱 木の板の上（上から見たところ）</div>
        <div style="display:grid;grid-template-columns:repeat(3,50px);gap:4px;padding:8px;border-radius:8px;background:#caa069 url(assets/art/tex/t00.webp) center/cover;border:2px solid #7a5a2e">${cells}</div>
        <div style="font-size:12px;color:#6b5b3a;margin:8px 0 3px">💡 正面から照らした影（高さ）</div>
        <div style="${wall};display:flex;gap:4px;width:max-content;padding:6px 8px 4px">${front}</div></div>
      <div><div style="font-size:12px;color:#6b5b3a;margin-bottom:3px">💡 右から照らした影</div>
        <div style="${wall};display:grid;gap:4px;padding:8px 10px;min-width:96px">${side}</div></div></div>
    <div class="cap">積み木は全部で <b>${d.total}</b> 個。積み木のあるマスの字を、上の段から順に読む。</div>
    <div class="cap">マスをタップすると積み木が1つずつ増える（4つ目で空に戻る）。いまの影：正面 <b data-now-f>0 0 0</b>　右 <b data-now-s>0 0 0</b>　個数 <b data-now-t>0</b>（全部 ${d.total}）</div></div>`);
  }
};
