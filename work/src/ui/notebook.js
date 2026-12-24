// 手帳：解いた謎の見返し。ピン留めした2枚は上に並べて見比べられる
import { ORDER, cardHtml } from './board.js';
import { TOYS } from './toy.js';
import { spr } from '../puzzles/_parts.js';
import { tagsHtml, openLines, falseClue, sheetsAt } from '../cases/index.js';
import { slipsAt } from '../cases/twist.js';
TOYS.stencil_move = el => el.classList.toggle('on');
// 手帳の隅の「穴あきの札」（隠し謎HM）：押すと、解いた謎の題名の控えに重なる。穴から見える字を、上から順に読む
export function stencilHtml(A, solved) {
  const { G, esc } = A, sm = G.puzzles.filter(p => p.tier === 'small'), W = 6, got = new Set(solved.map(p => p.id));
  const cells = f => sm.map((p, i) => `<div class="stor">${[...Array(W).keys()].map(q => f(p, i, q)).join('')}</div>`).join('');
  const led = cells((p, i, q) => `<span>${got.has(p.id) ? esc([...p.title][q] || '') : ''}</span>`);
  const card = cells((p, i, q) => `<span class="${G.stencil[i] === q ? 'hole' : 'sol'}"></span>`);
  return `<div class="stwrap"><p class="small center soft">手帳の隅に、穴あきの札がはさまっている。</p>
    <div class="stbox" id="stBox" style="--rows:${sm.length}"><div class="stled">${led}</div><button type="button" class="stcard" data-toy="stencil_move" aria-label="穴あきの札">${card}</button></div></div>`;
}
export function bookHtml(A) {
  const { G, S, ST, esc } = A;
  const solved = ORDER(G).filter(p => S.solved[p.id]);
  const pins = (S.pins || []).filter(id => S.solved[id]);
  const pinned = pins.map(id => G.puzzles.find(p => p.id === id));
  const rest = solved.filter(p => !pins.includes(p.id));
  return `${pinned.length ? `<div class="compare n${pinned.length}">${pinned.map(p => `<div class="pane">${cardHtml(A, p, true)}</div>`).join('')}</div>` : ''}
    <div class="story"><div class="mk">${A.icon}</div>${ST.sub ? `<p class="small center soft">${esc(ST.sub)}</p>` : ''}${ST.prologue.map(t => `<p>${esc(t)}</p>`).join('')}</div>
    ${G.case ? `<div class="kizuki"><b>あつめた${esc(G.C.tagName)}</b>${tagsHtml(A)}${G.slips ? `<b>ひろった紙切れ</b>${slipsAt(G, S.seen || [0], esc) + sheetsAt(G, S.seen || [0]) || '<p class="small soft">まだ無い。</p>'}` : ''}${(S.falses || []).length ? `<b>偽りの結末で、気づいたこと</b>${S.falses.map(v => `<p>${esc(falseClue(G, v))}</p>`).join('')}` : ''}${S.solved.b1 ? openLines(G).map(t => `<p>${esc(t)}</p>`).join('') : ''}</div>` : ''}
    ${G.hidden && !G.case ? `<div class="kizuki"><b>気になったこと</b><ul>${[ST.foreshadow && ST.foreshadow.plant].concat(solved.filter(p => p.note).map(p => p.note)).filter(Boolean).map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>` : ''}
    ${rest.map(p => cardHtml(A, p, true)).join('')}
    ${G.H === 'HP' && G.partTable ? `<div class="ptab"><p class="small center soft">道具箱の目録。</p><div class="ptrow">${G.partTable.map(r => `<span class="ptc">${spr(r.part, 34)}<b>${esc(r.ch)}</b></span>`).join('')}</div></div>` : ''}
    ${G.H === 'HM' && G.stencil ? stencilHtml(A, solved) : ''}
    ${!solved.length ? '<p class="sec">まだ、まっ白だ。</p>' : ''}
    <div class="row center" style="margin:16px 0"><button class="pri" id="bBack">いまのページへ戻る</button></div>`;
}
