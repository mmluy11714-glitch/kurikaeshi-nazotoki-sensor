import { TOYS } from '../ui/toy.js';
import { pickItems, itemEl, kindOf } from '../ui/items.js';
// ボトルの向き（結婚式の謎の「シャンパンのボトルを元の位置に戻し」から）：横になったボトルのラベルの字は、立てると向きが変わる。
// 色の台の並びどおりにボトルを戻して、字を読む。ボトルを押すと立てる（字の向きが戻る）。紙を回して確かめてもよい
const COL = [['みどり', '#3c8a4c'], ['あか', '#c8403c'], ['きいろ', '#d9a521'], ['むらさき', '#7a4cb0'], ['あお', '#3f7bc4']];
const kata = c => String.fromCharCode(c.charCodeAt(0) + 0x60);
TOYS.bottle_stand = el => { const on = el.classList.toggle('up'), r = `rotate(${on ? 0 : el.dataset.a}deg)`, w = el.querySelector('.itw'); if (w) w.style.transform = r; else el.querySelector('.lab').style.transform = r; };
export const bottle = {
  id: 'bottle', name: 'ボトルの向き', tier: 'small', lv: 2,
  ok: (w, { K }) => { const c = K.chars(w); return c.length >= 3 && c.length <= 5 && c.every(x => K.G.indexOf(x) >= 0 && K.G.indexOf(x) < 45); },
  gen(ans, R, { K }) {
    const A = K.chars(ans), cols = R.shuffle(COL.slice()).slice(0, A.length);
    const order = R.shuffle(A.map((_, i) => i));
    if (order.every((o, i) => o === i)) return null;
    const bottles = order.map(i => ({ c: cols[i][0], hex: cols[i][1], ch: A[i], a: R.pick([90, 180, 270]) }));
    return { tray: cols.map(c => c[0]), trayHex: cols.map(c => c[1]), bottles };
  },
  solve: d => [d.tray.map(c => d.bottles.find(b => b.c === c).ch).join('')],
  hints: (d, ans) => [
    'ボトルの色と、台の色を見比べる。',
    'ボトルを立てると、ラベルの字の向きが変わる。押してみるか、紙を回して読む。',
    `答えは「${[...ans][0]}」で始まる${[...ans].length}文字。`
  ],
  view: (d, h) => `<div class="btray">${d.tray.map((c, i) => `<span class="slot" style="background:${d.trayHex[i]}">${h.esc(c)}</span>`).join('')}</div>
    <div class="bbox">${(() => { const its = pickItems(h.stage, d.bottles.map(b => b.ch).join(''), d.bottles.length);
      return d.bottles.map((b, k) => its
        ? `<button type="button" class="bot bit" style="margin-top:${[10, 0, 16, 4, 12][k % 5]}px;margin-left:${[0, 4, -4, 6, -2][k % 5]}px" data-toy="bottle_stand" data-a="${b.a}" aria-label="${h.esc(b.c)}の台の物を戻す"><span class="itw" style="transform:rotate(${b.a}deg)">${itemEl(its[k])}<span class="lab">${h.esc(kata(b.ch))}</span></span><i class="base" style="background:${b.hex}"></i></button>`
        : `<button type="button" class="bot" data-toy="bottle_stand" data-a="${b.a}" aria-label="${h.esc(b.c)}のボトルを立てる"><i class="neck" style="background:${b.hex}"></i><i class="body" style="background:${b.hex}"><span class="lab" style="transform:rotate(${b.a}deg)">${h.esc(kata(b.ch))}</span></i></button>`).join(''); })()}</div>
    <p class="rule">散らかった${h.esc(h.stage ? kindOf(h.stage) : 'ボトル')}を、台の色の並びどおりに片づける。物を押すと立つ。字の向きが戻る。台の左から、字を読む。</p>`
};
export default bottle;
