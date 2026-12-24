// 物をどかす：タップして物をどかすと、下に札がある。✕の札は使わず、番号の順に字を読む
const OBJ = ['🪑', '📦', '🧺', '🌂', '👟', '🪴', '📚', '🎒', '🧸', '🥾'];
import { TOYS } from '../ui/toy.js';
export default {
  id: 'move', name: '物をどかす', tier: 'small',
  ok: (w, { K }) => K.chars(w).length >= 3 && K.chars(w).length <= 5,
  gen(ans, R, { K }) {
    const A = K.chars(ans); const n = A.length + R.int(2, 3); const objs = R.shuffle(OBJ).slice(0, n);
    const pos = R.shuffle([...Array(n).keys()]); const under = Array(n).fill(null);
    A.forEach((c, i) => { under[pos[i]] = { n: i + 1, c }; });
    for (let i = A.length; i < n; i++) under[pos[i]] = R() < 0.5 ? { n: 0, c: R.pick(K.G) } : null;
    const d = { objs, under }; const s = this.solve(d); return s.length === 1 && s[0] === ans ? d : null;
  },
  solve(d) { return [d.under.filter(u => u && u.n > 0).sort((a, b) => a.n - b.n).map(u => u.c).join('')]; },
  hints: () => ['どの物の下にも何かあるかもしれない。物をタップしてどかしてみる。', '下には「番号つきの字」のほか、✕のついた字や何もない場所がある。', '✕の字は使わず、番号の小さい順に字を並べる。'],
  view: (d, h) => `<div class="mv-wrap"><div style="font-size:12px;opacity:.8;text-align:center;margin:2px 0">物をタップすると持ち上がり、下にあった字が見える（もう一度タップで戻る）。字は番号の順に読む（✕の字は使わない）</div><div style="display:flex;flex-wrap:wrap;justify-content:center;gap:8px 6px;align-items:flex-start">${d.objs.map((o, i) => { const u = d.under[i]; const lab = u ? (u.n ? `<b>${u.n}</b> ${h.esc(u.c)}` : `✕ ${h.esc(u.c)}`) : 'なし'; return `<div style="width:72px;text-align:center"><button type="button" data-toy="move_lift" aria-pressed="false" aria-label="物を持ち上げる" style="min-width:64px;min-height:56px;width:64px;font-size:30px;line-height:1;border:1px solid var(--line,#888);border-radius:8px;background:var(--box,#fff);cursor:pointer;transition:transform .15s,opacity .15s">${o}</button><div class="mv-u" style="font-size:15px;min-height:26px;padding-top:3px;visibility:hidden">${lab}</div></div>`; }).join('')}</div></div>`
};
// 物をタップすると持ち上がって、下の字が見える。もう一度で戻る
TOYS.move_lift = el => {
  const on = el.getAttribute('aria-pressed') !== 'true';
  el.setAttribute('aria-pressed', on ? 'true' : 'false');
  el.style.transform = on ? 'translateY(-8px) rotate(-8deg)' : '';
  el.style.opacity = on ? '.6' : '';
  el.parentElement.querySelector('.mv-u').style.visibility = on ? 'visible' : 'hidden';
};
