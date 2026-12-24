// 押している長さ（No182）：棒の長さ（1目盛り=1秒）が数。長押しの秒数ゲージと見比べて数を読み、表で字にする。タップで1秒ずつ増やす代わりの操作つき
import { wrap, numKey } from './extra_c_lib.js';
export default {
  id: 'nagaoshi', name: '押している長さ', tier: 'small',
  ok: (w, { K }) => K.chars(w).length >= 2 && K.chars(w).length <= 5 && new Set(K.chars(w)).size <= 6,
  gen(ans, R, { K }) { const nk = numKey(K.chars(ans), R, K, 1, 6); return nk ? { nums: nk.nums, key: nk.tbl } : null; },
  solve(d) { const m = new Map(d.key.map(([n, c]) => [n, c])); const s = d.nums.map(n => m.get(n)); return s.every(Boolean) ? [s.join('')] : []; },
  hints: () => ['上の棒は区切りが入っていて、1区切りが1秒。', '棒の区切りを数えると、何秒かが分かる。下のボタンを押し続けても確かめられる。', '数えた秒数を、表で字にする。'],
  view: (d, h) => wrap('nagaoshi', `<div style="display:flex;flex-direction:column;gap:3px;margin:2px 0">${d.nums.map((n, i) => `<div class="row" style="flex-wrap:nowrap;gap:6px"><span class="cap" style="width:14px;margin:0">${i + 1}</span><div class="bar" style="width:${n * 16}px;background:repeating-linear-gradient(90deg,#5d6d7e 0 14px,#fff 14px 16px)"></div></div>`).join('')}</div>
    <div class="row" style="gap:3px;margin:3px 0">${d.key.map(([n, c]) => `<span class="chip"><small>${n}秒</small><b>${h.esc(c)}</b></span>`).join('')}</div>
    <div class="row" style="flex-wrap:nowrap;gap:8px"><button class="pri" style="min-width:108px;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none" oncontextmenu="return false" onpointerdown="XC.hs(this)" onpointerup="XC.he(this)" onpointerleave="XC.he(this)" onpointercancel="XC.he(this)" onkeydown="if(!event.repeat&&(event.key===' '||event.key==='Enter')){event.preventDefault();XC.hs(this)}" onkeyup="if(event.key===' '||event.key==='Enter')XC.he(this)">押し続ける</button><div><div class="gauge"><i></i></div><span class="hv" style="font-size:16px;font-weight:700">0秒</span></div><button onclick="XC.hReset(this)" style="font-size:12px">リセット</button></div><div class="cap">長押しで秒数が増える。ちょんと押すと＋1秒。</div>`)
};
