// No202 極端に引き伸ばした字を、斜めから見る（アナモルフォーズ）。スライダーで画面の傾きを変える
import { wrap } from './extra_d_util.js';
export default {
  id: 'anamorph', name: '斜めから見る字', tier: 'small',
  ok: (w, { K }) => K.chars(w).length >= 2 && K.chars(w).length <= 5,
  gen(ans, R, { K }) { const k = R.int(7, 11); return { text: ans, k }; },
  solve: d => [d.text],
  hints: () => ['字が縦にものすごく引き伸ばされている。見る角度を変えると、元に戻る。', '下のバーで画面を傾ける。ほとんど寝かせたあたりで字が読める。', '読めた字を、左から順に並べて答える。'],
  view: (d, h) => wrap(`<div aria-hidden="true" style="user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;height:100px;overflow:hidden;display:flex;align-items:center;justify-content:center;border:1px solid var(--line,#ccc);border-radius:8px;background:var(--box,#fff)">
      <div class="xda" style="font-size:52px;font-weight:700;white-space:nowrap;font-family:'Zen Old Mincho',serif;transform:rotateX(0deg) scaleY(${d.k})">${h.esc(d.text)}</div></div>
    <p class="lbl">縦に伸びた字は、ある角度から見ると正しく読める。読めた字を答える。</p><p class="lbl">縦に伸びた字は、ある角度から見ると正しく読める。読めた字を答える。</p><div class="lbl" style="margin-top:6px">↑ 画面の傾き（立てる ←→ 寝かせる）</div>
    <input type="range" min="0" max="88" step="1" value="0" oninput="this.parentNode.querySelector('.xda').style.transform='rotateX('+this.value+'deg) scaleY(${d.k})'">`)
};
