// No203 2枚の絵がずれている：バー（スクロール）で動かして、一瞬だけ重なる位置で読む
import { wrap } from './extra_d_util.js';
const L = (t, bg, extra) => `<div class="xdl" style="position:absolute;left:0;top:0;width:100%;text-align:center;font-size:56px;font-weight:700;font-family:'Zen Old Mincho',serif;line-height:96px;white-space:nowrap;color:transparent;-webkit-background-clip:text;background-clip:text;background-image:repeating-linear-gradient(90deg,${bg});${extra}">${t}</div>`;
export default {
  id: 'parallax', name: 'ずれた2枚', tier: 'small',
  ok: (w, { K }) => K.chars(w).length >= 2 && K.chars(w).length <= 5,
  gen(ans, R) { const off = R.pick([-1, 1]) * R.int(18, 30); return { text: ans, off }; },
  solve: d => [d.text],
  hints: () => ['縞になった字が2枚重なっている。1枚が動かせる。', '下のバーをゆっくり動かす。ほんの一瞬、2枚がぴったり重なる。', '重なったとき、字が読める。バーは中央付近、小さく動かすと見つかる。'],
  view: (d, h) => wrap(`<div aria-hidden="true" style="user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;position:relative;height:96px;overflow:hidden;border:1px solid var(--line,#ccc);border-radius:8px;background:#fff;color:#000">
      ${L(h.esc(d.text), '#000 0 4px,transparent 4px 8px', '')}
      ${L(h.esc(d.text), 'transparent 0 4px,#000 4px 8px', `transform:translateX(${d.off}px)`)}</div>
    <p class="lbl">2枚の字がずれて重なっている。ずらして重なると読める字を答える。</p><p class="lbl">2枚の字がずれて重なっている。ずらして重なると読める字を答える。</p><div class="lbl" style="margin-top:6px">ずらす（スクロールのかわり）</div>
    <input type="range" min="-40" max="40" step="1" value="${d.off}" oninput="this.parentNode.querySelectorAll('.xdl')[1].style.transform='translateX('+this.value+'px)'">`)
};
