// サイコロ：赤と青のサイコロの目を、表のたて・よこにあてはめる
import { TOYS } from '../ui/toy.js';
// マスを押すと印がつく（紙の代わり。正誤は出さない）
TOYS.dice_mark = el => { el.classList.toggle('mk'); };
const F = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
// サイコロの絵（assets/art/puzzle/die1〜6）。赤い目＝表の上から、青い目＝左から。下の色の帯で見分ける
const die = (n, col) => `<span aria-label="${n}の目" style="display:inline-block;line-height:0;border-radius:8px;border-bottom:5px solid ${col};box-shadow:0 2px 3px rgba(0,0,0,.35)"><img src="assets/art/puzzle/die${n}.webp" alt="" width="40" height="40" style="display:block;width:40px;height:40px"></span>`;
export default {
  id: 'dice', name: 'サイコロ', tier: 'small',
  ok: (w, { K }) => new Set(K.chars(w)).size <= 36,
  gen(ans, R, { K }) {
    const a = K.chars(ans), set = [...new Set(a)];
    const grid = R.shuffle(set.concat(R.shuffle(K.G.filter(c => !set.includes(c))).slice(0, 36 - set.length)));
    return { grid, rolls: a.map(c => { const k = grid.indexOf(c); return [Math.floor(k / 6), k % 6]; }) };
  },
  solve: d => [d.rolls.map(([r, c]) => d.grid[r * 6 + c]).join('')],
  hints: () => ['表は6×6、サイコロの目も1〜6。', '赤い目の数は「上から何番目」、青い目の数は「左から何番目」。', '組ごとに表の字を拾い、順に読む。'],
  view: (d, h) => `<style>.dice-box .kgrid button{min-width:44px;min-height:44px;aspect-ratio:auto;padding:0;font:18px "Zen Old Mincho",serif;color:var(--ink);background:var(--box);border:1px solid var(--line);border-radius:6px;cursor:pointer}.dice-box .kgrid button.mk{box-shadow:inset 0 0 0 3px var(--gold,#d4ac0d)}</style><div class="dice-box"><div class="minis">${d.rolls.map(([r, c]) => `<span class="dicepair" style="display:inline-flex;gap:6px;padding:4px 6px;background:rgba(120,90,40,.12);border-radius:8px">${die(r + 1, '#c8402f')}${die(c + 1, '#2f62b0')}</span>`).join('')}</div>${h.share(0) ? `<div class="kgrid" style="--w:6">${d.grid.map(c => `<button type="button" data-toy="dice_mark">${h.esc(c)}</button>`).join('')}</div>` : h.other()}<p class="rule">赤の目は表の上から、青の目は左から何番目かを表す。組ごとに字を拾い、順に読む（マスを押すと印がつく）</p></div>`
};
