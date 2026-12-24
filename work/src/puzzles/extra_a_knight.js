// 桂馬跳び（No141）：矢印のとおりに、盤の上を桂馬（縦2横1か縦1横2）で跳んで、とまったマスの字を読む
import { okLen } from './extra_a_util.js';
import { TOYS } from '../ui/toy.js';
// 通ったマスを押すと印がつく（紙の代わり。正誤は出さない）
TOYS.knight_mark = el => { el.classList.toggle('mk'); };
const S = 5, MV = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
const arrow = ([dr, dc]) => (dr < 0 ? '↑' : '↓').repeat(Math.abs(dr)) + (dc < 0 ? '←' : '→').repeat(Math.abs(dc));
export default {
  id: 'knight', name: '桂馬跳び', tier: 'small', ok: okLen(3, 5),
  gen(ans, R, { K }) {
    const A = K.chars(ans);
    for (let t = 0; t < 60; t++) {
      const start = [R.int(0, S - 1), R.int(0, S - 1)], path = [start], moves = [], seen = new Set([start.join()]); let ok = true;
      for (let i = 1; i < A.length && ok; i++) {
        const [r, c] = path[path.length - 1], c2 = R.shuffle(MV).filter(([a, b]) => { const x = r + a, y = c + b; return x >= 0 && x < S && y >= 0 && y < S && !seen.has(x + ',' + y); });
        if (!c2.length) { ok = false; break; } const m = c2[0]; moves.push(m); path.push([r + m[0], c + m[1]]); seen.add((r + m[0]) + ',' + (c + m[1]));
      }
      if (!ok) continue;
      const board = [...Array(S * S)].map(() => R.pick(K.G)); path.forEach(([r, c], i) => { board[r * S + c] = A[i]; });
      return { board, start, moves };
    }
    return null;
  },
  solve(d) {
    let [r, c] = d.start; const out = [d.board[r * S + c]];
    for (const [a, b] of d.moves) { if (!(Math.abs(a) === 2 && Math.abs(b) === 1) && !(Math.abs(a) === 1 && Math.abs(b) === 2)) return []; r += a; c += b; if (r < 0 || r >= S || c < 0 || c >= S) return []; out.push(d.board[r * S + c]); }
    return [out.join('')];
  },
  hints: () => ['◎のマスからスタート。矢印のまとまりが、1回の跳び方を表す。', '桂馬は「縦に2マス横に1マス」か「縦に1マス横に2マス」。矢印の数だけ進む（↑↑→＝上に2、右に1）。', '◎の字から読みはじめて、跳んで着いたマスの字を順に読む。'],
  view: (d, h) => `<style>.kn-board .kc{width:44px;height:44px;display:flex;align-items:center;justify-content:center;padding:0;border:1px solid var(--line);border-radius:6px;background:var(--box);color:var(--ink);font:20px 'Zen Old Mincho',serif;cursor:pointer}.kn-board .kc.st{border:3px double var(--acc2)}.kn-board .kc.mk{background:var(--soft)}</style><div class="kn-board" style="display:grid;grid-template-columns:repeat(${S},44px);gap:2px;justify-content:center;margin:4px 0">${d.board.map((c, i) => { const st = d.start[0] * S + d.start[1] === i; return `<button type="button" class="kc${st ? ' st' : ''}" data-toy="knight_mark">${st ? '◎' : ''}${h.esc(c)}</button>`; }).join('')}</div>
  <div style="display:flex;flex-wrap:wrap;gap:4px 8px;justify-content:center">${d.moves.map((m, i) => `<span class="chip sm" style="font-size:16px">${i + 1}回め ${arrow(m)}</span>`).join('')}</div><p class="rule">◎から、1回めから順に桂馬の跳び方（縦1・横2か、縦2・横1）で跳び、着いた字を順に読む。通ったマスを押すと印がつく（紙の代わり）</p>`
};
