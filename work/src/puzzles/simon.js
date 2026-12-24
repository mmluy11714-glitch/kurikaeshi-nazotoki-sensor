// 光の順番：マスが順に光る。光った順に字を読む（「もう一度」で何度でも見られる）
import { okLen } from './_util.js';
import { TOYS } from '../ui/toy.js';
export default {
  id: 'simon', name: '光の順番', tier: 'small', ok: okLen(3, 5),
  gen(ans, R, { K }) { const A = K.chars(ans); const pad = Array(9).fill(null).map(() => R.pick(K.G)); const cells = R.shuffle([...Array(9).keys()]); const order = []; A.forEach((c, i) => { const k = cells.find(x => pad[x] === c && !order.includes(x)) ?? cells[i]; pad[k] = c; order.push(k); }); const d = { pad, order }; return this.solve(d)[0] === ans ? d : null; },
  solve: d => [d.order.map(k => d.pad[k]).join('')],
  hints: () => ['「光らせる」を押すと、マスが1つずつ光り、マスごとに違う高さの音が鳴る。', '光った順番を覚えよう。何度でも見られる。', '光った順に字を読む。'],
  view: (d, h) => `<p class="small" style="font-size:13px;margin:2px 0 4px">「光らせる」で光ったマスの順に、字を読む。マスを押すと、下の欄に押した順で字が書きとめられる（光った順を書きとめる紙）。</p><div data-toybox><div class="kgrid simon" style="--w:3" data-order="${d.order.join(',')}">${d.pad.map((c, k) => `<span data-toy="simon_tap" data-c="${h.esc(c)}" role="button" tabindex="0" aria-label="このマスの字を書きとめる" style="display:flex;align-items:center;justify-content:center;min-height:44px;cursor:pointer">${h.esc(c)}</span>`).join('')}</div><button data-simon>光らせる</button>`
    + `<div class="sm-log" style="min-height:44px;margin:6px 0;padding:6px 8px;border:1.5px dashed var(--line,#888);border-radius:8px;font-size:18px;letter-spacing:.15em;word-break:break-all"></div><button type="button" data-toy="simon_clear" style="min-width:88px;min-height:44px;border:1.5px solid var(--ink);border-radius:8px;background:var(--box);font:inherit;cursor:pointer;color:inherit">書きとめを消す</button></div>`
};
// マスを押すと、その字を下の欄に書きとめる（押した順）。書きとめは紙の代わり。判定には使わない
TOYS.simon_tap = el => { const box = el.closest('[data-toybox]'), log = box && box.querySelector('.sm-log'); if (log) log.textContent += el.dataset.c; };
TOYS.simon_clear = el => { const box = el.closest('[data-toybox]'), log = box && box.querySelector('.sm-log'); if (log) log.textContent = ''; };
