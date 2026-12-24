// 方向読み：盤のどこかに、横・縦・ななめ（左上→右下）で1語だけ隠れている
import { scanWords } from '../core/verifier.js';
import { TOYS } from '../ui/toy.js';
// マスを押すと印がつく（探した跡を残す紙の代わり。正誤は出さない）
TOYS.dirread_mark = el => { el.classList.toggle('mk'); };
// 読む向きは日本語の感覚どおり：横は左→右、縦は上→下、ななめは左上→右下
const NAT = [[0, 1], [1, 0], [1, 1], [1, 0], [1, 1]]; // 横が読みやすすぎないよう、縦・ななめを多めに
const NOISE = 'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわん';
export default {
  id: 'dir_read', name: '方向読み', tier: 'small',
  ok: (w, { K, dict }) => dict.has(w) && K.chars(w).length >= 3 && K.chars(w).length <= 4,
  gen(ans, R, { K, dict }) {
    const a = K.chars(ans), S = 4;
    for (let t = 0; t < 400; t++) {
      const [dr, dc] = R.pick(NAT.filter(([y, x]) => !(y === 0 && x > 0))); // 横書きのままだと一目で読めるので、たて・ななめ
      const r0 = R.int(0, S - 1), c0 = R.int(0, S - 1);
      const re = r0 + dr * (a.length - 1), ce = c0 + dc * (a.length - 1);
      if (re < 0 || re >= S || ce < 0 || ce >= S) continue;
      const g = [...Array(S)].map(() => [...Array(S)].map(() => R.pick([...NOISE])));
      a.forEach((ch, i) => { g[r0 + dr * i][c0 + dc * i] = ch; });
      const found = scanWords(g, dict, 3);
      if (found.length === 1 && found[0][0] === ans) return { grid: g, tag: dict.tag.get(ans) };
    }
    return null;
  },
  solve(d, { dict }) { return [...new Set(scanWords(d.grid, dict, 3).filter(f => dict.tag.get(f[0]) === d.tag).map(f => f[0]))]; },
  hints: (d, ans) => [`盤の中に【${d.tag}】の言葉が一つ隠れている。`, '横だけでなく、縦（上から下）やななめ（左上から右下）にも読んでみよう。', `「${[...ans][0]}」から始まる${[...ans].length}文字。`],
  view: (d, h) => `<style>.drg button{min-width:44px;min-height:44px;aspect-ratio:1;padding:0;display:grid;place-items:center;font:20px "Zen Old Mincho",serif;color:var(--ink);background:var(--box);border:1px solid var(--line);border-radius:6px;cursor:pointer}.drg button.mk{box-shadow:inset 0 0 0 3px var(--gold,#d4ac0d)}</style>${h.share(0) ? `<p class="q">【${h.esc(d.tag)}】の言葉が、盤の中に1つ隠れている。横・縦・ななめから探し、その言葉を答えよ</p>` : h.other()}<p class="small">マスを押すと印がつく（紙の代わり）</p><div class="kgrid drg" style="--w:${d.grid[0].length}">${d.grid.flat().map(c => `<button type="button" data-toy="dirread_mark">${h.esc(c)}</button>`).join('')}</div>`
};
