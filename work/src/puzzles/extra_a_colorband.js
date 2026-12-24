// 色の帯の数字（No132）：色と数字の表（抵抗の色帯と同じ）で2桁の数にし、五十音の番号で文字にする
import { okLen } from './extra_a_util.js';
const COL = [['黒', '#111'], ['茶', '#8b4513'], ['赤', '#e02020'], ['橙', '#ff8c00'], ['黄', '#f2d100'], ['緑', '#1a9a3a'], ['青', '#1f4fe0'], ['紫', '#8a2be2'], ['灰', '#888'], ['白', '#fff']];
const sw = (i, w = 26) => `<span style="display:inline-block;width:${w}px;height:${w}px;border-radius:5px;background:${COL[i][1]};border:1px solid var(--ink);vertical-align:middle"></span>`;
export default {
  id: 'colorband', name: '色の帯', tier: 'small', ok: okLen(2, 5),
  gen: (ans, R, { K }) => ({ names: COL.map(c => c[0]), codes: K.chars(ans).map(c => { const n = K.gi(c) + 1; return [Math.floor(n / 10), n % 10]; }), G: K.G.join('') }),
  solve: d => { const s = d.codes.map(([a, b]) => { const n = a * 10 + b; return n >= 1 && n <= 46 ? [...d.G][n - 1] : null; }); return s.every(Boolean) ? [s.join('')] : []; },
  hints: d => ['色の帯2本で、2けたの数になる（左が十の位）。', '下の表で色を数字にして、数を五十音の何番目か（あ=1…ん=46）にする。', `最初の帯の組は ${d.codes[0][0] * 10 + d.codes[0][1]} のこと。`],
  view: (d, h) => `<div style="display:flex;flex-wrap:wrap;gap:6px 14px;justify-content:center;margin:4px 0">${d.codes.map(([a, b], i) => h.share(i) ? `<span style="display:inline-flex;gap:2px;flex-direction:column;align-items:center"><span>${sw(a, 30)}${sw(b, 30)}</span><span class="small">${COL[a][0]}・${COL[b][0]}</span></span>` : '<span class="small">（ほかの人の画面）</span>').join('')}</div>
    <div style="display:flex;flex-wrap:wrap;gap:2px 0;background:var(--soft);border-radius:8px;padding:4px 2px;justify-content:center">${COL.map((c, i) => `<span style="width:20%;text-align:center;font-size:13px;line-height:1.35">${sw(i, 16)}<br>${c[0]}=${i}</span>`).join('')}</div>
    <p class="rule" style="margin:4px 0 0;font-size:13px">色の帯2本を2けたの数にし、五十音の番号の字を順に読む。<br>あ=1　い=2 … ん=46（五十音を順に数える）</p>`
};
