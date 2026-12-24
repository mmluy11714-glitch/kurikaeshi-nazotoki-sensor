// 光の反射：左から入った光が鏡で曲がる。光が当たった鏡の字を、当たった順に読む
import { cs, gridHtml, note } from './extra_b_util.js';
const S = 5, N = 25;
function trace(d) {
  let r = d.row, c = -1, dr = 0, dc = 1; const hits = [], seen = new Set();
  for (let step = 0; step < 100; step++) {
    r += dr; c += dc; if (r < 0 || r >= S || c < 0 || c >= S) return { hits, exit: [r, c] };
    const m = d.m[r * S + c];
    if (m) { const i = r * S + c; if (seen.has(i)) return { hits, bad: true }; seen.add(i); hits.push(i); [dr, dc] = m === '/' ? [-dc, -dr] : [dc, dr]; }
  }
  return { hits, bad: true };
}
export default {
  id: 'mirror', name: '光の反射', tier: 'small',
  ok: (w, { K }) => K.chars(w).length >= 3 && K.chars(w).length <= 5,
  gen(ans, R, { K }) {
    const A = K.chars(ans);
    for (let t = 0; t < 300; t++) {
      const m = Array(N).fill(null).map(() => R() < 0.4 ? R.pick(['/', '\\']) : null);
      const d = { row: R.int(0, S - 1), m, letters: Array(N).fill(null).map(() => R.pick(K.G)) };
      const tr = trace(d); if (tr.bad || tr.hits.length !== A.length) continue;
      tr.hits.forEach((p, i) => { d.letters[p] = A[i]; });
      const s = this.solve(d); if (s.length === 1 && s[0] === ans) return d;
    }
    return null;
  },
  solve(d) { const t = trace(d); return t.bad ? [] : [t.hits.map(i => d.letters[i]).join('')]; },
  hints: () => ['光は左の矢印から右へ進み、鏡に当たると斜めに曲がる。／は上へ、＼は下へ曲がる（右向きのとき）。', '光が進む向きに合わせて、鏡のたびに曲がる向きを決める。光は鏡のないマスをまっすぐ通る。', '光が当たった鏡の字を、当たった順に読む。'],
  view: (d, h) => `${note('光は左から入る。鏡には字がついている。光が当たった鏡の字を、当たった順に読む')}<div style="display:flex;justify-content:center;align-items:flex-start"><div style="margin-top:${d.row * 44 + 4}px;height:44px;line-height:44px;width:22px;"><img src="assets/art/puzzle/torch.webp" alt="" style="width:26px;display:block;margin-top:9px"></div>${gridHtml(S, 44, d.letters.map((c, i) => { const m = d.m[i]; return `<div style="${cs(44, `background-color:#232d4a;color:#fff;` + (m ? `background-image:linear-gradient(${m === '/' ? 'to top left' : 'to top right'},transparent 41%,#9fb4c8 41%,#f4fbff 48%,#d6e8f5 52%,#7f94a8 59%,transparent 59%);` : ''))}">${m ? `<span style="position:relative;background:#fff3c4;color:#3a2a00;border-radius:4px;padding:0 3px;font-size:14px;opacity:.95">${h.esc(c)}</span>` : ''}</div>`; }))}</div>`
};
