// No206 色の濃さの順に並べ替えて読む（数値でも見られる）
import { wrap } from './extra_d_util.js';
import { TOYS } from '../ui/toy.js';
// 札を押すと下の段へ、押した順に並ぶ。下の札をもう一度押すと、元の位置へ戻る（紙の代わり）
TOYS.shade_sort_move = el => {
  const box = el.closest('[data-shade-box]'); if (!box) return;
  const src = box.querySelector('[data-shade-src]'), dst = box.querySelector('[data-shade-dst]');
  if (el.parentNode === dst) { const i = +el.dataset.i; const after = [...src.children].find(x => +x.dataset.i > i); src.insertBefore(el, after || null); }
  else dst.appendChild(el);
};
TOYS.shade_sort_num = el => {
  const box = el.closest('[data-shade-box]'); if (!box) return;
  const on = el.dataset.on !== '1'; el.dataset.on = on ? '1' : '';
  box.querySelectorAll('.xdn').forEach(e => { e.style.display = on ? 'block' : 'none'; });
};
export default {
  id: 'shade_sort', name: '濃さの順', tier: 'small',
  ok: (w, { K }) => K.chars(w).length >= 3 && K.chars(w).length <= 5,
  gen(ans, R, { K }) {
    const A = K.chars(ans), n = A.length, hue = R.pick([210, 150, 20, 280]);
    const lv = R.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, n);
    let order; do { order = R.shuffle([...Array(n).keys()]); } while (order.every((v, i) => v === i));
    // 濃い順に答えの字
    const rank = lv.map((v, i) => i).sort((a, b) => lv[b] - lv[a]); // rank[k]=k番目に濃い札
    const items = A.map((c, k) => ({ c, v: lv[rank[k]] }));
    return { hue, items: order.map(i => items[i]) };
  },
  solve: d => [d.items.slice().sort((a, b) => b.v - a.v).map(x => x.c).join('')],
  hints: () => ['札は色の濃さがそれぞれ違う。並べ替えると言葉になる。', '一番濃い札から、だんだん薄い札へと読む。（色が見分けにくいときは「数字で見る」）', '濃い順に文字を並べる。'],
  view: (d, h) => wrap(`<div data-shade-box>
    <div class="row" data-shade-src style="gap:6px">${d.items.map((x, i) => `<button type="button" class="t" data-toy="shade_sort_move" data-i="${i}" style="width:54px;height:60px;min-height:44px;flex-direction:column;display:inline-flex;gap:2px;align-items:center;justify-content:center;background:hsl(${d.hue},60%,${95 - x.v * 9}%);color:${x.v > 5 ? '#fff' : '#111'};cursor:pointer;padding:0;font-family:'Zen Old Mincho',serif;font-size:20px">${h.esc(x.c)}<small class="xdn" style="display:none;font-size:10px;font-family:sans-serif">濃さ${x.v}</small></button>`).join('')}</div>
    <div class="cap">札を押すと、下の段へ押した順に並ぶ（下の札を押すと戻る）。</div>
    <div class="row" data-shade-dst style="gap:6px;min-height:64px;border:1.5px dashed var(--line,#888);border-radius:8px;padding:3px;align-items:center"></div>
    <div class="row"><button class="btn" data-toy="shade_sort_num">🔢 数字で見る</button></div>
    <p class="lbl">いちばん濃い札から、うすい札へ。</p></div>`)
};
