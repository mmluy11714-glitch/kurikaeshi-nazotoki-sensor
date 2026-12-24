import { TOYS } from '../ui/toy.js';
// スイッチ：押すと、そのマスと上下左右の明かりが入れ替わる。押したあとに灯っている字を、左上から順に読む
const S = 3;
const press = (on, k) => { const r = Math.floor(k / S), c = k % S; const o = on.slice(); [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dr, dc]) => { const rr = r + dr, cc = c + dc; if (rr >= 0 && rr < S && cc >= 0 && cc < S) o[rr * S + cc] = !o[rr * S + cc]; }); return o; };
// 字のマスを押すと、そのマスと上下左右の明かりを入れ替える（画面の上だけの動き。答えの判定には使わない）
TOYS.switch_press = el => {
  const box = el.closest('.sw.big'); if (!box) return;
  const k = +el.dataset.k, r = Math.floor(k / S), c = k % S;
  [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dr, dc]) => { const rr = r + dr, cc = c + dc; if (rr < 0 || rr >= S || cc < 0 || cc >= S) return; const b = box.querySelector(`[data-k="${rr * S + cc}"]`); if (!b) return; const on = b.classList.toggle('on'); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
};
export default {
  id: 'switch', name: 'スイッチ', tier: 'small',
  ok: (w, { K }) => K.chars(w).length >= 3 && K.chars(w).length <= 5,
  gen(ans, R, { K }) {
    const A = K.chars(ans);
    for (let t = 0; t < 40; t++) {
      const pos = R.shuffle([...Array(S * S).keys()]).slice(0, A.length).sort((a, b) => a - b);
      const letters = Array(S * S).fill(null).map(() => R.pick(K.G));
      pos.forEach((p, i) => { letters[p] = A[i]; });
      const fin = Array(S * S).fill(false); pos.forEach(p => { fin[p] = true; });
      const presses = R.shuffle([...Array(S * S).keys()]).slice(0, R.int(1, 2));
      let init = fin.slice(); presses.slice().reverse().forEach(k => { init = press(init, k); });
      if (init.every(x => !x) || init.join() === fin.join()) continue;
      const ex = R.int(0, S * S - 1);
      const d = { letters, init, presses, ex };
      const s = this.solve(d);
      if (s.length === 1 && s[0] === ans) return d;
    }
    return null;
  },
  solve(d) { let on = d.init.slice(); d.presses.forEach(k => { on = press(on, k); }); return [d.letters.filter((c, i) => on[i]).join('')]; },
  hints: d => ['下の見本は、1か所押すと明かりがどう変わるかを示している。', '押したマスと、その上下左右の明かりが入れ替わる（点く⇔消える）。番号の順に押してみよう。', `押し終わったら、灯っているマスの字を左上から右へ、上の段から読む。押す場所は${d.presses.length}か所。`],
  view: (d, h) => {
    const grid = (on, mark) => `<div class="sw" style="--w:${S}">${on.map((x, i) => `<span class="${x ? 'on' : ''}">${mark ? mark(i) : ''}</span>`).join('')}</div>`;
    const exAfter = press(Array(S * S).fill(false), d.ex);
    return `<style>.swb i{position:absolute;right:2px;top:0;font-style:normal;font-size:11px;color:var(--acc2);font-family:sans-serif}</style><div class="sw big" style="--w:${S}">${d.letters.map((c, i) => `<button type="button" class="swb${d.init[i] ? ' on' : ''}" data-toy="switch_press" data-k="${i}" aria-pressed="${d.init[i] ? 'true' : 'false'}"><img class="lo" src="assets/art/puzzle/lamp_off.webp" alt=""><img class="ln" src="assets/art/puzzle/lamp_on.webp" alt=""><b>${h.esc(c)}</b>${d.presses.includes(i) ? `<i>${d.presses.indexOf(i) + 1}</i>` : ''}</button>`).join('')}</div>
      ${h.share(0) ? `<div class="swex">${grid(Array(S * S).fill(false), i => (i === d.ex ? '◎' : ''))}<span>→</span>${grid(exAfter)}</div>` : h.other()}<p class="rule">字のマスは押して動かせる（押すと、そのマスと上下左右の明かりが入れ替わる）。見本は◎を押したときの変わり方。番号の順に押したあと、灯っている字を左上から読む</p>`;
  }
};
