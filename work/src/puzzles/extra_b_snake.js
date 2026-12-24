import { TOYS } from '../ui/toy.js';
// へび：頭から尾まで1本の体を描く。体は自分に触れない。体のマスの下線の字を、頭から順に読む
import { cs, UL, gridHtml, note, placeStars, nb4 } from './extra_b_util.js';
const S = 5, N = 25;
const NB = [...Array(N).keys()].map(i => nb4.map(([dr, dc]) => [Math.floor(i / S) + dr, i % S + dc]).filter(([r, c]) => r >= 0 && r < S && c >= 0 && c < S).map(([r, c]) => r * S + c));
function paths(head, tail, rc, cc, must, lim = 2) {
  const res = [], path = [head], on = Array(N).fill(false); on[head] = true; const rs = Array(S).fill(0), cl = Array(S).fill(0);
  rs[Math.floor(head / S)]++; cl[head % S]++;
  (function go(x) {
    if (res.length >= lim) return;
    if (x === tail) { if (rs.every((v, i) => v === rc[i]) && cl.every((v, i) => v === cc[i]) && must.every(m => on[m])) res.push(path.slice()); return; }
    for (const y of NB[x]) {
      if (on[y]) continue;
      if (NB[y].some(z => z !== x && on[z])) continue;
      const r = Math.floor(y / S), c = y % S; if (rs[r] + 1 > rc[r] || cl[c] + 1 > cc[c]) continue;
      on[y] = true; rs[r]++; cl[c]++; path.push(y); go(y); path.pop(); on[y] = false; rs[r]--; cl[c]--;
    }
  })(head);
  return res;
}
TOYS.snake_cell = el => { const on = el.dataset.on === '1' ? '' : '1'; el.dataset.on = on; el.setAttribute('aria-pressed', on ? 'true' : 'false'); };
TOYS.snake_reset = el => { el.closest('.sk-wrap').querySelectorAll('[data-toy="snake_cell"]').forEach(c => { c.dataset.on = ''; c.setAttribute('aria-pressed', 'false'); }); };
export default {
  id: 'snake', name: 'へび', tier: 'small',
  ok: (w, { K }) => K.chars(w).length >= 3 && K.chars(w).length <= 5,
  gen(ans, R, { K }) {
    const A = K.chars(ans);
    for (let t = 0; t < 60; t++) {
      // 自分に触れない道をランダムに伸ばす
      const len = R.int(8, 13); let path = [R.int(0, N - 1)]; const on = Array(N).fill(false); on[path[0]] = true; let stuck = false;
      while (path.length < len) { const x = path[path.length - 1]; const c = NB[x].filter(y => !on[y] && !NB[y].some(z => z !== x && on[z])); if (!c.length) { stuck = true; break; } const y = R.pick(c); on[y] = true; path.push(y); }
      if (stuck) continue;
      const rc = [...Array(S).keys()].map(r => path.filter(i => Math.floor(i / S) === r).length), cc = [...Array(S).keys()].map(c => path.filter(i => i % S === c).length);
      const head = path[0], tail = path[path.length - 1]; const must = [];
      let ps = paths(head, tail, rc, cc, must);
      const inner = R.shuffle(path.slice(1, -1));
      for (let g = 0; g < 3 && ps.length > 1; g++) { must.push(inner[g]); ps = paths(head, tail, rc, cc, must); }
      if (ps.length !== 1) continue;
      const off = [...Array(N).keys()].filter(i => !on[i]);
      const body = path.slice(1, -1).filter(i => !must.includes(i)); if (body.length < A.length) continue;
      const pl = placeStars(R, K, ans, N, path, R.shuffle(off).slice(0, 3));
      // 頭・尾・指定マスにも字を置く（読む順は体の順）
      if (!pl) continue;
      const d = { head, tail, rc, cc, must, letters: pl.letters, star: pl.star };
      const s = this.solve(d); if (s.length === 1 && s[0] === ans) return d;
    }
    return null;
  },
  solve(d) { const ps = paths(d.head, d.tail, d.rc, d.cc, d.must); if (ps.length !== 1) return []; return [ps[0].filter(i => d.star[i]).map(i => d.letters[i]).join('')]; },
  hints: () => ['頭（H）から尾（T）まで1本の体。体のマスは上下左右につながり、自分の別の部分と隣り合わない。盤の上と横の数字は、そのたて・よこの並びにある体のマスの数。', '数が0の並びや、数が大きい並びから決める。●は必ず体が通るマス。', '頭から尾へ体をたどり、体が通った下線の字を順に読む（体でない下線は読まない）。'],
  view: (d, h) => `<style>.sk-wrap .sk-c{cursor:pointer;padding:0;font:inherit;color:inherit}.sk-wrap .sk-c[data-on="1"]{background:#bfe3f5 !important;box-shadow:inset 0 0 0 3px #3a7fb0}</style><div class="sk-wrap">${note('H＝頭　T＝尾　●＝体が通るマス')}${note('頭から尾まで1本の体を通す。数字は、そのたて・よこの体のマス数。下線の字を、頭からたどった順に読む')}${note('マスを押すと体の印（青い枠）がつく。もう一度押すと消える')}<div style="display:flex;justify-content:center"><div><div style="display:grid;grid-template-columns:repeat(${S},42px)">${d.cc.map(n => `<div style="text-align:center;font-size:13px">${n}</div>`).join('')}</div>${gridHtml(S, 42, d.letters.map((c, i) => `<button type="button" class="sk-c" data-toy="snake_cell" data-on="" aria-pressed="false" aria-label="マス${i + 1}を体の印にする" style="${cs(42, i === d.head || i === d.tail ? 'background:#fc8;' : d.must.includes(i) ? 'background:#cde;' : '')}"><span style="${d.star[i] ? UL : ''}">${h.esc(c)}</span><b style="position:absolute;left:2px;top:0;font-size:10px">${i === d.head ? 'H' : i === d.tail ? 'T' : d.must.includes(i) ? '●' : ''}</b></button>`))}<div style="margin-top:15px">${d.rc.map(n => `<div style="height:42px;line-height:42px;padding-left:6px;font-size:13px">${n}</div>`).join('')}</div></div></div><div style="display:flex;justify-content:center;margin-top:8px"><button type="button" data-toy="snake_reset" style="min-height:44px;min-width:130px;border:1px solid var(--line,#888);border-radius:8px;background:var(--box,transparent);color:inherit;font:inherit;cursor:pointer">印をすべて消す</button></div></div>`
};
