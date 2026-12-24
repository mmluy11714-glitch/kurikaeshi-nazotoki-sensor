// No204 縞模様を重ねてずらすと字が浮かぶ（モアレ）：両端末とも、バーで縞をずらす
import { wrap } from './extra_d_util.js';
export default {
  id: 'moire', name: 'モアレ', tier: 'small',
  ok: (w, { K }) => K.chars(w).length >= 2 && K.chars(w).length <= 5,
  gen: ans => ({ text: ans }),
  solve: d => [d.text],
  hints: () => ['一面ただの縞に見える。上に重ねた縞をずらすと、何かが見える。', '下のバーを動かす。縞の合う位置で字が浮かぶ。', '浮かんだ字を、左から順に読む。白黒が逆になる位置もある。'],
  view: (d, h) => wrap(`<div aria-hidden="true" style="user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;position:relative;height:100px;overflow:hidden;border:1px solid var(--line,#ccc);border-radius:8px;background:repeating-linear-gradient(90deg,#fff 0 4px,#000 4px 8px)">
      <div style="position:absolute;inset:0;text-align:center;font-size:62px;font-weight:900;line-height:100px;white-space:nowrap;font-family:'Zen Kaku Gothic New',sans-serif;color:transparent;-webkit-background-clip:text;background-clip:text;background-image:repeating-linear-gradient(90deg,#000 0 4px,#fff 4px 8px)">${h.esc(d.text)}</div>
      <div class="xdm" style="position:absolute;inset:0;background:repeating-linear-gradient(90deg,#fff 0 4px,transparent 4px 8px);background-position:2px 0"></div></div>
    <div class="lbl" style="margin-top:6px">縞をずらすと浮かぶ字を、左から読む</div>
    <input type="range" min="0" max="8" step="1" value="2" oninput="this.parentNode.querySelector('.xdm').style.backgroundPosition=this.value+'px 0'">`)
};
