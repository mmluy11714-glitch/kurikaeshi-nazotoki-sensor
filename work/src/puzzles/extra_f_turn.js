// 回転とうら返し：枠は動かさず、赤い印のついた札だけを回したり裏返したりする。最後に印が来た枠の字を読む
import { okLen, build, svg, tx, line, board, note, cap, wrap, CW } from './extra_f_util.js';
const OPS = { r90: ['↻90°', ([r, c]) => [c, 2 - r]], l90: ['↺90°', ([r, c]) => [2 - c, r]], r180: ['↻180°', ([r, c]) => [2 - r, 2 - c]], flr: ['左右反転', ([r, c]) => [r, 2 - c]], fud: ['上下反転', ([r, c]) => [2 - r, c]] };
const run = (p, ops) => ops.reduce((q, o) => OPS[o][1](q), p);
import { TOYS } from '../ui/toy.js';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ftWrap = el => el.closest('.ft-wrap');
const ftMsg = (w, t) => { w.querySelector('.ft-msg').textContent = t; };
// 赤い印の位置（pos＝行×3＋列）を、図の中の円に描く
function ftMark(fig, pos) {
  const r = Math.floor(pos / 3), c = pos % 3, cc = fig.querySelector('circle.mk');
  cc.setAttribute('cx', 3 + c * 24 + 12); cc.setAttribute('cy', 3 + r * 24 + 12);
}
// 札をえらぶ（もう一度で外す）。えらんだ札に、ボタンの操作が効く
TOYS.f_turn_pick = el => {
  const w = ftWrap(el), sel = w.dataset.sel === el.dataset.fig ? '' : el.dataset.fig;
  w.dataset.sel = sel;
  w.querySelectorAll('[data-toy="f_turn_pick"]').forEach(b => { const on = b.dataset.fig === sel; b.style.boxShadow = on ? '0 0 0 4px #e8a020' : ''; b.style.background = on ? 'rgba(232,160,32,.22)' : 'none'; });
  ftMsg(w, sel === '' ? '' : `札${+sel + 1}をえらんだ。下のボタンで、回す・裏返す`);
};
// ボタンの操作を、えらんだ札に1回ずつ当てる（枠は動かない。印だけが動く）
TOYS.f_turn_op = el => {
  const w = ftWrap(el), sel = w.dataset.sel;
  if (sel === '') { ftMsg(w, '先に札をえらぶ'); return; }
  const fig = w.querySelector(`[data-toy="f_turn_pick"][data-fig="${sel}"]`), pos = +fig.dataset.pos;
  const [r, c] = OPS[el.dataset.op][1]([Math.floor(pos / 3), pos % 3]);
  fig.dataset.pos = r * 3 + c; ftMark(fig, r * 3 + c); ftMsg(w, `札${+sel + 1}を${OPS[el.dataset.op][0]}した。赤い丸が動いた`);
};
TOYS.f_turn_reset = el => {
  const w = ftWrap(el), sel = w.dataset.sel;
  if (sel === '') { ftMsg(w, '先に札をえらぶ'); return; }
  const fig = w.querySelector(`[data-toy="f_turn_pick"][data-fig="${sel}"]`);
  fig.dataset.pos = fig.dataset.p0; ftMark(fig, +fig.dataset.p0); ftMsg(w, '');
};
export default {
  id: 'f_turn', name: '回して裏返して', tier: 'small', lv: 2, ok: okLen(2, 4),
  gen(ans, R, { K }) {
    const figs = [];
    for (const c of K.chars(ans)) {
      let f = null;
      for (let t = 0; t < 200 && !f; t++) {
        const p0 = [R.int(0, 2), R.int(0, 2)]; if (p0[0] === 1 && p0[1] === 1) continue;
        const ops = [...Array(R.int(2, 3))].map(() => R.pick(Object.keys(OPS)));
        const q = run(p0, ops); if (q[0] === p0[0] && q[1] === p0[1]) continue;
        const cells = R.shuffle(K.G.filter(x => x !== c)).slice(0, 9); cells[q[0] * 3 + q[1]] = c;
        f = { cells, p0, ops };
      }
      if (!f) return null; figs.push(f);
    }
    return { figs };
  },
  solve: d => { const out = d.figs.map(f => { const q = run(f.p0, f.ops); return f.cells[q[0] * 3 + q[1]]; }); return out.every(Boolean) ? [out.join('')] : []; },
  hints: (d, ans) => ['枠の字は動かない。動くのは赤い印だけ。', '印の位置を、操作のたびに枠の上で書き直す。ま中の位置は回しても動かない。', `最初の図の答えは「${[...ans][0]}」。`],
  view: (d, h) => {
    const U = 24, o = 3;
    const boxes = d.figs.map((f, i) => {
      let s = '';
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) s += `<rect x="${o + c * U}" y="${o + r * U}" width="${U}" height="${U}" fill="none" stroke="currentColor" stroke-width=".9"/>` + tx(o + c * U + U / 2, o + r * U + U / 2 + 6, esc(f.cells[r * 3 + c]), 16, 'font-family="serif"');
      const p0 = f.p0[0] * 3 + f.p0[1];
      s += `<circle class="mk" cx="${o + f.p0[1] * U + U / 2}" cy="${o + f.p0[0] * U + U / 2}" r="10.5" fill="none" stroke="#d33" stroke-width="2"/>`;
      return `<button type="button" data-toy="f_turn_pick" data-fig="${i}" data-pos="${p0}" data-p0="${p0}" aria-label="札${i + 1}をえらぶ" style="display:block;width:100%;padding:0;margin:0;border:0;background:none;color:inherit;font:inherit;cursor:pointer;border-radius:6px">${svg(78, 78, s)}${cap(f.ops.map(k => OPS[k][0]).join('→'))}</button>`;
    });
    const op = k => `<button type="button" data-toy="f_turn_op" data-op="${k}" style="min-width:56px;min-height:44px;padding:0 6px;border:1px solid var(--line,#888);border-radius:8px;background:var(--box,transparent);color:inherit;font:inherit;font-size:13px;cursor:pointer">${OPS[k][0]}</button>`;
    return wrap(`<style>.ft-wrap circle.mk{transition:cx .3s,cy .3s}</style><div class="ft-wrap" data-sel="">${note('赤い丸の印がついた札をえらび、下のボタンで回す・裏返す（枠は動かない）。札の下の指示の順に動かす。最後に印が来た枠の字を、①から順に読む')}${board(boxes, CW.s)}<div style="display:flex;flex-wrap:wrap;gap:4px;justify-content:center;margin-top:4px">${Object.keys(OPS).map(op).join('')}<button type="button" data-toy="f_turn_reset" style="min-height:44px;padding:0 8px;border:1px solid var(--line,#888);border-radius:8px;background:var(--box,transparent);color:inherit;font:inherit;font-size:13px;cursor:pointer">印を戻す</button></div><div class="ft-msg" style="font-size:12px;min-height:16px;text-align:center"></div></div>`);
  }
};
