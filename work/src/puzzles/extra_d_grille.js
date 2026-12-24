// No211 穴あきの型紙を文字盤に重ねて拾う（グリル）。2人のときは盤面と型紙を分ける
import { wrap } from './extra_d_util.js';
import { TOYS } from '../ui/toy.js';
// 型紙を重ねる／はずす：穴以外の字をうすくして、穴から見える字だけを残す（見え方だけ変える）
TOYS.grille_overlay = el => {
  const root = el.closest('.xd'), on = el.dataset.o !== '1'; el.dataset.o = on ? '1' : '0';
  root.querySelectorAll('.xdc').forEach(e => { e.style.opacity = (on && e.dataset.h !== '1') ? '.12' : '1'; });
};
const W = 5, H = 4;
export default {
  id: 'grille', name: '型紙を重ねる', tier: 'small',
  ok: (w, { K }) => K.chars(w).length >= 2 && K.chars(w).length <= 5,
  gen(ans, R, { K }) {
    const A = K.chars(ans), holes = R.shuffle([...Array(W * H).keys()]).slice(0, A.length).sort((a, b) => a - b);
    const letters = [...Array(W * H).keys()].map(() => R.pick(K.G)); holes.forEach((p, i) => { letters[p] = A[i]; });
    return { letters, holes };
  },
  solve: d => [d.holes.slice().sort((a, b) => a - b).map(i => d.letters[i]).join('')],
  hints: () => ['文字盤の上に、穴の開いた型紙を重ねるつもりで見る。', '型紙の穴の位置にある文字だけが残る。', '残った文字を、上の段から順に、左から右へ読む。'],
  view: (d, h) => {
    const board = h.share(0) ? `<div class="xdg" style="display:grid;grid-template-columns:repeat(${W},38px);gap:3px">${d.letters.map((c, i) => `<span class="t xdc" data-h="${d.holes.includes(i) ? 1 : 0}" style="width:38px;height:38px;font-size:18px">${h.esc(c)}</span>`).join('')}</div>` : h.other();
    const mask = h.share(1) ? `<div style="display:grid;grid-template-columns:repeat(${W},16px);gap:2px;padding:3px;background:#555;border-radius:4px">${[...Array(W * H).keys()].map(i => `<span style="width:16px;height:16px;background:${d.holes.includes(i) ? '#fff' : '#888'}"></span>`).join('')}</div>` : '';
    const can = h.share(0) && h.share(1);
    return wrap(`<div class="row" style="gap:14px;flex-wrap:nowrap;align-items:flex-start"><div>${board}</div><div><div class="lbl">型紙（白＝穴）</div>${mask}</div></div>
      <p class="lbl">型紙の穴から見える字を、上の段から順に読む</p>${can ? `<div class="row"><button type="button" class="btn" data-toy="grille_overlay" data-o="0">📄 型紙を重ねる／はずす</button></div>` : ''}`);
  }
};
