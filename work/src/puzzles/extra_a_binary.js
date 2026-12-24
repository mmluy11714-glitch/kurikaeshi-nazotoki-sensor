// 2進数のランプ（No130）：点灯したランプの重みを足して数にし、五十音の番号で文字にする
import { okLen } from './extra_a_util.js';
const W = [32, 16, 8, 4, 2, 1];
export default {
  id: 'binary', name: '2進数のランプ', tier: 'small', ok: okLen(2, 5),
  gen: (ans, R, { K }) => ({ nums: K.chars(ans).map(c => K.gi(c) + 1), G: K.G.join('') }),
  solve: d => { const s = d.nums.map(n => [...d.G][n - 1]); return s.every(Boolean) ? [s.join('')] : []; },
  hints: d => ['ランプには数が決まっている。光っているランプの数を足す。', '足した数を、五十音の何番目か（あ=1、い=2…ん=46）で文字にする。', `最初の数の合計は ${d.nums[0]}。`],
  view: (d, h) => {
    const row = (n, i) => h.share(i) ? `<div style="display:flex;align-items:center;gap:3px;margin:2px 0"><span class="small" style="width:22px">${'①②③④⑤'[i]}</span>${W.map(w => `<span style="display:inline-flex;align-items:center;justify-content:center;width:34px;height:30px;border-radius:50%;font-size:18px;${n & w ? 'background:var(--acc);color:#fff' : 'border:1px solid var(--line);color:var(--sub)'}" aria-label="${n & w ? '点灯' : '消灯'}">${n & w ? '●' : '○'}</span>`).join('')}</div>` : `<div class="small">${'①②③④⑤'[i]}（ほかの人の画面）</div>`;
    const G = [...d.G];
    return `<div style="display:flex;gap:3px;margin-left:25px;font-size:13px;color:var(--sub)">${W.map(w => `<span style="width:34px;text-align:center">${w}</span>`).join('')}</div>${d.nums.map(row).join('')}
      <p class="rule" style="margin:6px 0 0;line-height:1.5;font-size:13px">光っているランプの重さを足して数にし、五十音の番号の字を、順に読む。<br>五十音を順に数える：${G.slice(0, 23).join('')}<br>${G.slice(23).join('')}（あ=1 … ん=46）</p>`;
  }
};
