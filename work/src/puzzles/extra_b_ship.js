import { TOYS } from '../ui/toy.js';
// 船の配置：行と列の数から船の位置を決め、下線の字のうち船のマスの字を読む
import { cs, UL, gridHtml, note, placeStars, readStars, nb8 } from './extra_b_util.js';
const S = 5, FLEET = [3, 2, 2, 1, 1];
const places = len => { const r = []; for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { if (x + len <= S) r.push([...Array(len).keys()].map(k => y * S + x + k)); if (len > 1 && y + len <= S) r.push([...Array(len).keys()].map(k => (y + k) * S + x)); } return r; };
const PL = FLEET.map(places);
function solveShips(rc, cc, given, limit = 2) {
  const res = []; const occ = Array(S * S).fill(false); const rs = Array(S).fill(0), cs_ = Array(S).fill(0);
  const near = i => nb8.some(([dr, dc]) => { const r = Math.floor(i / S) + dr, c = i % S + dc; return r >= 0 && r < S && c >= 0 && c < S && occ[r * S + c]; });
  (function go(k, from) {
    if (res.length >= limit) return;
    if (k === FLEET.length) { if (rs.every((v, i) => v === rc[i]) && cs_.every((v, i) => v === cc[i]) && given.every(([i, v]) => occ[i] === v)) res.push(occ.slice()); return; }
    PL[k].forEach((p, pi) => {
      if (k > 0 && FLEET[k] === FLEET[k - 1] && pi <= from) return;
      if (p.some(i => occ[i] || near(i))) return;
      if (p.some(i => given.some(([g, v]) => g === i && !v))) return;
      p.forEach(i => { occ[i] = true; rs[Math.floor(i / S)]++; cs_[i % S]++; });
      if (rs.every((v, i) => v <= rc[i]) && cs_.every((v, i) => v <= cc[i])) go(k + 1, k + 1 < FLEET.length && FLEET[k + 1] === FLEET[k] ? pi : -1);
      p.forEach(i => { occ[i] = false; rs[Math.floor(i / S)]--; cs_[i % S]--; });
    });
  })(0, -1);
  return res;
}
const SH_MARK = ['', '■', '〜'];
TOYS.ship_cell = el => { const s = (+el.dataset.s + 1) % 3; el.dataset.s = s; el.querySelector('.sh-m').textContent = SH_MARK[s]; };
export default {
  id: 'ship', name: '船の配置', tier: 'small',
  ok: (w, { K }) => K.chars(w).length >= 3 && K.chars(w).length <= 5,
  gen(ans, R, { K }) {
    for (let t = 0; t < 60; t++) {
      const occ = Array(S * S).fill(false); let ok = true;
      for (let k = 0; k < FLEET.length && ok; k++) {
        const c = R.shuffle(PL[k]).find(p => p.every(i => !occ[i] && !nb8.some(([dr, dc]) => { const r = Math.floor(i / S) + dr, cc = i % S + dc; return r >= 0 && r < S && cc >= 0 && cc < S && occ[r * S + cc]; })));
        if (!c) ok = false; else c.forEach(i => { occ[i] = true; });
      }
      if (!ok) continue;
      const rc = [...Array(S).keys()].map(r => occ.slice(r * S, r * S + S).filter(Boolean).length), cc = [...Array(S).keys()].map(c => [...Array(S).keys()].filter(r => occ[r * S + c]).length);
      const given = []; let sols = solveShips(rc, cc, given);
      const idx = R.shuffle([...Array(S * S).keys()]);
      for (let g = 0; g < 4 && sols.length > 1; g++) { given.push([idx[g], occ[idx[g]]]); sols = solveShips(rc, cc, given); }
      if (sols.length !== 1) continue;
      const ships = occ.map((v, i) => v ? i : -1).filter(i => i >= 0), water = occ.map((v, i) => !v && !given.some(([g]) => g === i) ? i : -1).filter(i => i >= 0);
      const A = K.chars(ans); if (ships.filter(i => !given.some(([g]) => g === i)).length < A.length) continue;
      const pl = placeStars(R, K, ans, S * S, ships.filter(i => !given.some(([g]) => g === i)), R.shuffle(water).slice(0, R.int(2, 4)));
      if (!pl) continue;
      const d = { rc, cc, given, letters: pl.letters, star: pl.star };
      const s = this.solve(d); if (s.length === 1 && s[0] === ans) return d;
    }
    return null;
  },
  solve(d) { const s = solveShips(d.rc, d.cc, d.given); if (s.length !== 1) return []; const o = s[0]; return [readStars(d, [...Array(S * S).keys()].filter(i => o[i]))]; },
  hints: () => ['船は縦か横にまっすぐ。船どうしはななめでも接しない。まわりの数字は、そのよこ・たての並びにある船のマスの数。', '数が0のよこ・たて、数が大きいよこ・たてから決める。長い船3マスは置く場所が限られる。', '船のマスと決まった所のうち、字に下線があるものを、上の段から、左から右へ読む（水のマスの下線は読まない）。'],
  view: (d, h) => `<div class="sh-wrap"><style>.sh-wrap .sh-c[data-s="1"]{background:#bcd9d4 !important}.sh-wrap .sh-c[data-s="2"]{background:#eef4f5 !important}</style>${note('船：3マス×1・2マス×2・1マス×2 ／ ■は船 〜は水（わかっているマス）')}${note('マスを押すと、■（船）→〜（水）→空、の順に印がつく（紙の代わり）')}<p class="rule">下線のついた字のうち、船のマスの字を、上の段から左から右へ読む</p><div style="display:flex;justify-content:center"><div><div style="display:grid;grid-template-columns:repeat(${S},40px);margin-left:0">${d.cc.map(n => `<div style="text-align:center;font-size:13px">${n}</div>`).join('')}</div>${gridHtml(S, 40, d.letters.map((c, i) => {
    const g = d.given.find(x => x[0] === i), inner = `<span style="${d.star[i] ? UL : ''}">${g && !g[1] ? '〜' : h.esc(c)}</span>`;
    if (g) return `<div style="${cs(40, g[1] ? 'background:#8aa;color:#fff;' : 'background:#dde;opacity:.7;')}">${inner}</div>`;
    return `<button type="button" class="sh-c" data-toy="ship_cell" data-s="0" aria-label="マス${i + 1}：船か水の印（押すたびに変わる）" style="${cs(40, 'padding:0;margin:0;cursor:pointer;font:inherit;color:inherit;')}">${inner}<b class="sh-m" style="position:absolute;right:2px;top:0;font-size:11px;color:#2c6e66"></b></button>`;
  }))}<div style="display:flex;flex-direction:column;margin-top:15px">${d.rc.map(n => `<div style="height:40px;line-height:40px;padding-left:6px;font-size:13px">${n}</div>`).join('')}</div></div></div></div>`
};
