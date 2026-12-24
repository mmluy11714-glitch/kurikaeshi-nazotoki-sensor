// 札の番号読み：行（英字）と番号の札で、ロッカー・座席・客室・ゴンドラの字を読む
import { okLen, wrap, rule, decoy } from './extra_e_util.js';
import { TOYS } from '../ui/toy.js';
const LAB = ['ロッカー', '座席', '客室', 'ゴンドラ', '展示ケース'];
const RW = 'ABCD';
export default {
  id: 'e_locker', name: '札の番号読み', tier: 'small', lv: 1, ok: okLen(2, 4),
  gen(ans, R, { K }) {
    const A = K.chars(ans), cells = Array(24).fill(''), at = new Map();
    const free = R.shuffle([...Array(24).keys()]);
    for (const c of A) if (!at.has(c)) { const p = free.pop(); at.set(c, p); cells[p] = c; }
    for (let i = 0; i < 24; i++) if (!cells[i]) cells[i] = decoy(R, K);
    return { label: R.pick(LAB), cells, tickets: A.map(c => [Math.floor(at.get(c) / 6), at.get(c) % 6]) };
  },
  solve(d) { const o = d.tickets.map(([r, c]) => d.cells[r * 6 + c]); return o.every(Boolean) ? [o.join('')] : []; },
  hints: (d, ans) => ['札の英字は縦の並び（上から A・B・C・D）、数字は横の位置。', '英字（上から数える段）と、数字（左から数える位置）が交わるマスの字を読む。', `最初の札の字は「${[...ans][0]}」。`],
  view: (d, h) => {
    const td = 'width:42px;height:34px;border:1px solid var(--line,#999);box-sizing:border-box;text-align:center;font-size:19px;padding:0;background:var(--box,#fff);';
    // 札を押すと、その行（英字）と列（数字）とマスが色づく。どの札も押せる（紙の代わり）
    let s = `<style>.lk-hl{background:#fde9a8!important}</style><table style="border-collapse:collapse;margin:3px auto;font-family:'Zen Old Mincho',serif"><tr><td></td>${[1, 2, 3, 4, 5, 6].map((n, c) => `<td data-ch="${c}" style="width:42px;height:18px;text-align:center;font-size:12px;color:var(--sub,#666)">${n}</td>`).join('')}</tr>`;
    for (let r = 0; r < 4; r++) s += `<tr><td data-rh="${r}" style="width:22px;text-align:center;font-size:13px;color:var(--sub,#666)">${RW[r]}</td>${d.cells.slice(r * 6, r * 6 + 6).map((c, k) => `<td data-r="${r}" data-c="${k}" style="${td}">${h.esc(c)}</td>`).join('')}</tr>`;
    const btn = ([r, c]) => `<button type="button" data-toy="locker_find" data-r="${r}" data-c="${c}" aria-label="${RW[r]}の${c + 1}を色づける" style="min-width:64px;min-height:44px;padding:0 8px;border:1.5px solid var(--ink);border-radius:8px;background:var(--box);font:inherit;font-size:16px;cursor:pointer;color:inherit">🎫 <b>${RW[r]}-${c + 1}</b></button>`;
    return wrap(`<div data-toybox><div style="text-align:center;font-size:12px;color:var(--sub,#666)">${h.esc(d.label)}の並び</div>${s}</table>` +
      `<div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin:4px 0">${d.tickets.map(btn).join('')}</div></div>` + rule('札の順に、マスの字を読む。札を押すと、その行と列が色づく'));
  }
};
// 札を押すと、その行・列・マスを色づける（押すたびに、前の色は消える）。判定には使わない
TOYS.locker_find = el => {
  const box = el.closest('[data-toybox]'); if (!box) return;
  box.querySelectorAll('.lk-hl').forEach(x => x.classList.remove('lk-hl'));
  const r = el.dataset.r, c = el.dataset.c;
  [box.querySelector(`[data-rh="${r}"]`), box.querySelector(`[data-ch="${c}"]`), box.querySelector(`td[data-r="${r}"][data-c="${c}"]`)].forEach(x => x && x.classList.add('lk-hl'));
};
