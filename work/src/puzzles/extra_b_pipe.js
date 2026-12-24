// 配管つなぎ：回せるタイル（直線｜と曲がり└）で、左の入口から右の出口まで水を通す。通る道の下線の字を順に読む
import { cs, UL, gridHtml, note, placeStars } from './extra_b_util.js';
const S = 4, N = 16;
const turns = ([dr, dc]) => [[-dc, dr], [dc, -dr]];
function routes(d, lim = 2) {
  const res = [];
  (function go(r, c, dr, dc, path, seen) {
    if (res.length >= lim) return;
    if (r < 0 || r >= S || c < 0 || c >= S) { if (r === d.out && c === S && dc === 1 && dr === 0) res.push(path.slice()); return; }
    const i = r * S + c; if (seen.has(i)) return; const t = d.t[i]; if (!t) return;
    seen.add(i); path.push(i);
    if (t === 'I') go(r + dr, c + dc, dr, dc, path, seen);
    else for (const [a, b] of turns([dr, dc])) go(r + a, c + b, a, b, path, seen);
    path.pop(); seen.delete(i);
  })(d.inn, 0, 0, 1, [], new Set());
  return res;
}
const GL = { I: '｜', L: '└' };
import { TOYS } from '../ui/toy.js';
// 管の口（0上・1右・2下・3左）。I は まっすぐ、L は かど。回した数 K だけ口も回る
const ARM0 = { I: [0, 2], L: [0, 1] };
const DV = [[-1, 0], [0, 1], [1, 0], [0, -1]];
const PCELL = 'position:relative;width:48px;height:48px;box-sizing:border-box;border:1px solid var(--line,#888);overflow:hidden;margin:0;padding:0;font-family:inherit;';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// 水の流れ：左の入口（inn の行）から入り、口がつながっている所を通る。T＝管の種類（null＝■）、K＝回した数
function flowCalc(T, K, inn, out) {
  const wet = new Set(); let reached = false, r = inn, c = 0, e = 3;
  for (let g = 0; g < 40; g++) {
    const i = r * S + c, t = T[i]; if (!t) break;
    const arms = ARM0[t].map(a => (a + K[i]) % 4);
    if (!arms.includes(e)) break;
    wet.add(i);
    const x = arms[0] === e ? arms[1] : arms[0], nr = r + DV[x][0], nc = c + DV[x][1];
    if (nr < 0 || nr >= S || nc < 0 || nc >= S) { reached = x === 1 && r === out; break; }
    r = nr; c = nc; e = (x + 2) % 4;
  }
  return { wet, reached };
}
const armCss = ['left:50%;top:0;width:12px;height:50%;margin-left:-6px;', 'left:50%;top:50%;width:50%;height:12px;margin-top:-6px;', 'left:50%;top:50%;width:12px;height:50%;margin-left:-6px;', 'left:0;top:50%;width:50%;height:12px;margin-top:-6px;'];
function pipeArms(t, k, wet) {
  // 銅管の絵（assets/art/puzzle/pipe_i・pipe_l）。回した数 k だけ回す。水が通ると青く染める
  const pos = t === 'I' ? 'left:30%;top:0;width:40%;height:100%' : 'left:37.5%;top:0;width:62.5%;height:64%';
  return `<img src="assets/art/puzzle/${t === 'I' ? 'pipe_i' : 'pipe_l'}.webp" alt="" style="position:absolute;${pos};transform:rotate(${k * 90}deg);transform-origin:${t === 'I' ? '50% 50%' : '20% 78%'};${wet ? 'filter:hue-rotate(185deg) saturate(1.4) brightness(1.08);' : ''}">`;
}
// 管の見た目と水の流れを、状態（data-t・data-k）から描き直す
function pipeRedraw(w) {
  const inn = +w.dataset.inn, out = +w.dataset.out, T = Array(N).fill(null), K = Array(N).fill(0);
  const tiles = [...w.querySelectorAll('[data-toy="pipe_turn"]')];
  tiles.forEach(el => { T[+el.dataset.i] = el.dataset.t; K[+el.dataset.i] = +el.dataset.k; });
  const { wet, reached } = flowCalc(T, K, inn, out);
  tiles.forEach(el => { const i = +el.dataset.i, on = wet.has(i); el.querySelector('.pp').innerHTML = pipeArms(el.dataset.t, +el.dataset.k, on); el.style.background = on ? '#d4e8f8' : '#efe6d0'; });
  w.querySelector('[data-outmark]').style.color = reached ? '#08c' : '#bbb';
}
// 管をタップすると90度回る
TOYS.pipe_turn = el => {
  el.dataset.k = (+el.dataset.k + 1) % 4;
  pipeRedraw(el.closest('.pipe-wrap'));
};
export default {
  id: 'pipe', name: '配管つなぎ', tier: 'small',
  ok: (w, { K }) => K.chars(w).length >= 3 && K.chars(w).length <= 5,
  gen(ans, R, { K }) {
    for (let t = 0; t < 400; t++) {
      const tl = Array(N).fill(null).map(() => { const x = R(); return x < 0.3 ? 'I' : x < 0.85 ? 'L' : null; });
      const d = { inn: R.int(0, S - 1), out: R.int(0, S - 1), t: tl };
      const rs = routes(d); if (rs.length !== 1 || rs[0].length < 5) continue;
      const path = rs[0]; const off = [...Array(N).keys()].filter(i => !path.includes(i) && tl[i]);
      const pl = placeStars(R, K, ans, N, path, R.shuffle(off).slice(0, 3)); if (!pl) continue;
      d.letters = pl.letters; d.star = pl.star;
      const s = this.solve(d); if (s.length === 1 && s[0] === ans) return d;
    }
    return null;
  },
  solve(d) { const rs = routes(d); if (rs.length !== 1) return []; return [rs[0].filter(i => d.star[i]).map(i => d.letters[i]).join('')]; },
  hints: () => ['｜は回すとまっすぐ（縦か横）、└は回すと上下左右どの向きの曲がりにもなる。■は水が通れない。', '入口から水の通り道を考える。｜のマスは曲がれず、└のマスは必ず曲がる。同じマスは2回通らない。', '水が通ったマスのうち、字に下線があるものを入口側から順に読む（通らないマスの下線は読まない）。'],
  view: (d, h) => {
    const { wet, reached } = flowCalc(d.t, Array(N).fill(0), d.inn, d.out);
    const tiles = d.t.map((t, i) => {
      if (!t) return `<div style="${PCELL}background:#999;color:#fff;display:flex;align-items:center;justify-content:center;font-size:14px;">■</div>`;
      const on = wet.has(i);
      return `<button type="button" data-toy="pipe_turn" data-i="${i}" data-t="${t}" data-k="0" aria-label="管を回す" style="${PCELL}cursor:pointer;background:${on ? '#d4e8f8' : '#efe6d0'};color:inherit;font:inherit;">`
        + `<span class="pp" style="position:absolute;inset:0;pointer-events:none">${pipeArms(t, 0, on)}</span>`
        + `<span style="position:absolute;right:3px;bottom:0;font-size:16px;font-weight:700;${d.star[i] ? UL : ''}">${esc(d.letters[i])}</span></button>`;
    });
    return `<div class="pipe-wrap" data-inn="${d.inn}" data-out="${d.out}">${note('▶から水を入れる。管をタップすると90度回る。水が通るマスの下線の字を、入口から順に読む（出口の▶まで水が届くと青くなる）')}<div style="display:flex;justify-content:center;align-items:flex-start;gap:4px"><div style="margin-top:${d.inn * 48 + 14}px;width:22px;font-size:20px;line-height:1;color:#08c">▶</div><div style="display:grid;grid-template-columns:repeat(${S},48px)">${tiles.join('')}</div><div data-outmark style="margin-top:${d.out * 48 + 14}px;width:22px;font-size:20px;line-height:1;color:${reached ? '#08c' : '#bbb'}">▶</div></div></div>`;
  }
};
