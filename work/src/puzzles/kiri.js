// 切った紙：紙切れの左右のふちの形が合うようにつなぐと、1本の帯になる。つないだ順に字を読む
import { okLen } from './_util.js';
import { TOYS } from '../ui/toy.js';
const EDGE = ['◖', '◗', '▲', '▼', '◆', '●', '■', '★'];
// 紙切れを押すと、左のふちが、つないだ列の右のふちと合うときだけ列の後ろに入る（合わなければ何も起きない）。画面の上だけの動き
TOYS.kiri_pick = el => {
  const box = el.closest('.kiri'), chain = box && box.querySelector('.kchain'); if (!chain || el.hidden) return;
  const last = chain.lastElementChild; const l = el.dataset.l;
  const fits = last ? (last.dataset.r === l && l !== '｜') : (l === '｜');
  if (!fits) return;
  const c = el.cloneNode(true); c.className = 'kc'; c.dataset.toy = 'kiri_unpick'; c.hidden = false;
  chain.appendChild(c); el.hidden = true;
};
// つないだ列の紙切れを押すと、その紙切れから後ろを外して、もとの置き場にもどす
TOYS.kiri_unpick = el => {
  const box = el.closest('.kiri'), chain = el.parentElement; if (!box || !chain) return;
  const items = [...chain.children], i = items.indexOf(el);
  items.slice(i).forEach(c => { const p = box.querySelector(`.kp[data-k="${c.dataset.k}"]`); if (p) p.hidden = false; c.remove(); });
};
export default {
  id: 'kiri', name: '切った紙', tier: 'small', ok: okLen(3, 5),
  gen(ans, R, { K }) { const A = K.chars(ans), e = R.shuffle(EDGE).slice(0, A.length + 1); return { pieces: R.shuffle(A.map((c, i) => ({ l: i === 0 ? '｜' : e[i], c, r: i === A.length - 1 ? '｜' : e[i + 1] }))) }; },
  solve(d) { let cur = d.pieces.find(p => p.l === '｜'); const out = []; const used = new Set(); while (cur && !used.has(cur)) { used.add(cur); out.push(cur.c); if (cur.r === '｜') break; const r = cur.r; cur = d.pieces.find(p => p.l === r); } return out.length === d.pieces.length ? [out.join('')] : []; },
  hints: () => ['紙切れの左右のふちに、形のしるしがある。', '右のふちと同じしるしが左のふちにある紙切れを、右につなぐ。まっすぐのふちが端。', 'つないだ順に、左から読む。'],
  view: (d, h) => `<style>.kiri .kp,.kiri .kc{display:flex;align-items:center;min-height:44px;border:1.5px solid var(--ink);border-radius:4px;background:var(--box);color:var(--ink);font:inherit;cursor:pointer;padding:0}.kiri .kp i,.kiri .kc i{font-style:normal;color:var(--acc2);padding:0 3px;font-size:14px}.kiri .kp b,.kiri .kc b{font-size:20px;padding:4px 6px;font-family:"Zen Old Mincho",serif;font-weight:400}.kiri .kp[hidden]{display:none}</style><div class="kiri"><div class="pieces">${d.pieces.map((p, k) => `<button type="button" class="kp" data-toy="kiri_pick" data-k="${k}" data-l="${p.l}" data-r="${p.r}"><i>${p.l}</i><b>${h.esc(p.c)}</b><i>${p.r}</i></button>`).join('')}</div><p class="small">つないだ列（紙切れを押すと、ふちが合うときだけ後ろに入る。列の紙切れを押すと、そこから外す）</p><div class="pieces kchain"></div><p class="rule">ふちのしるしを合わせて1本の帯につなぎ、つないだ順に字を左から読む</p></div>`
};
