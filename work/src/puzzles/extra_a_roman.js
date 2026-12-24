// ローマ数字（No131）：凡例を見て数にし、五十音の番号で文字にする
import { okLen } from './extra_a_util.js';
const val = { I: 1, V: 5, X: 10, L: 50 };
const fromRoman = s => { let t = 0; for (let i = 0; i < s.length; i++) { const a = val[s[i]], b = val[s[i + 1]] || 0; if (!a) return -1; t += a < b ? -a : a; } return t; };
// 1〜46 を扱う（Lは XL＝40 に使う）
const toRoman2 = n => { let s = ''; for (const [v, r] of [[40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]) while (n >= v) { s += r; n -= v; } return s; };
export default {
  id: 'roman', name: 'ローマ数字', tier: 'small', ok: okLen(2, 5),
  gen: (ans, R, { K }) => ({ rom: K.chars(ans).map(c => toRoman2(K.gi(c) + 1)), G: K.G.join('') }),
  solve: d => { const s = d.rom.map(r => { const n = fromRoman(r); return n >= 1 && n <= 46 && toRoman2(n) === r ? [...d.G][n - 1] : null; }); return s.every(Boolean) ? [s.join('')] : []; },
  hints: d => ['ローマ数字が1つずつ並んでいる。凡例で数にする。', '小さい数が大きい数の左にあるときは引く（IV=4）。数を、五十音の何番目か（あ=1…ん=46）にする。', `最初のローマ数字は ${fromRoman(d.rom[0])} のこと。`],
  view: (d, h) => {
    const G = [...d.G];
    return `<div style="display:flex;flex-wrap:wrap;gap:4px 12px;justify-content:center;margin:6px 0">${d.rom.map((r, i) => h.share(i) ? `<span style="font-size:24px;font-family:Georgia,serif;letter-spacing:.08em;min-width:56px;text-align:center">${r}</span>` : '<span class="small">（ほかの人の画面）</span>').join('')}</div>
    <div style="background:var(--soft);border-radius:8px;padding:6px 10px;font-size:14px;line-height:1.6">I=1　V=5　X=10　L=50<br>小さい数が左：引く　IV=4　IX=9　XL=40<br>XIV＝10＋(5−1)＝14</div>
    <p class="rule" style="margin:6px 0 0;line-height:1.5;font-size:13px">ローマ数字を数にして、五十音の番号の字を、順に読む。<br>${G.slice(0, 23).join('')}<br>${G.slice(23).join('')}（あ=1 … ん=46）</p>`;
  }
};
