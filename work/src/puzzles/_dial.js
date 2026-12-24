// 回す盤：外の輪（動かない）の上に、内の輪をスライダーで回す。内の字は、外の字より「回した数」だけ後ろの字が向かい合う
export const GOJ46 = 'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん';
export function dialHtml(esc) {
  const ring = (R, cls) => [...GOJ46].map((c, i) => `<i class="${cls}" style="transform:rotate(${(i * 360 / 46).toFixed(3)}deg) translateY(-${R}px)">${esc(c)}</i>`).join('');
  return `<div class="dialbox"><div class="dial" data-dialroot style="--rot:0deg">
    <img class="d0" src="assets/art/parts/part_ring_outer.webp" alt="" onerror="this.remove()"><div class="dout">${ring(138, 'o')}</div>
    <div class="dinner"><img class="d1" src="assets/art/parts/part_ring_center.webp" alt="" onerror="this.remove()">${ring(80, 'n')}</div>
    <img class="dpt" src="assets/art/parts/part_pointer.webp" alt="" onerror="this.remove()"></div>
    <label class="dctl">回す数 <input type="range" min="0" max="45" value="0" data-dial aria-label="内の輪を回す数"> <b data-dialn>0</b></label></div>`;
}
