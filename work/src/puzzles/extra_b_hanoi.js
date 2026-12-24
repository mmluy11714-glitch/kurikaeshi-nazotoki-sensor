// 塔の移し替え：円盤を最少手数で別の棒へ移す。目的の棒に円盤が最初に乗る順に、円盤の字を読む
import { cs } from './extra_b_util.js';
const PEG = ['左', '中', '右'];
// 状態：各円盤（0＝いちばん小さい）がどの棒にあるか。最少手数の道すじを数え、1通りなら手順を返す
function optimal(n, from, to) {
  const enc = s => s.join(''); const start = Array(n).fill(from), goal = Array(n).fill(to);
  const dist = new Map([[enc(start), 0]]), cnt = new Map([[enc(start), 1]]), par = new Map(); let q = [start];
  while (q.length && !dist.has(enc(goal))) {
    const nq = [];
    for (const s of q) for (let a = 0; a < 3; a++) { const da = s.findIndex(p => p === a); if (da < 0) continue; for (let b = 0; b < 3; b++) { if (a === b) continue; const db = s.findIndex(p => p === b); if (db >= 0 && db < da) continue; const t = s.slice(); t[da] = b; const k = enc(t), ks = enc(s);
      if (!dist.has(k)) { dist.set(k, dist.get(ks) + 1); cnt.set(k, 0); nq.push(t); par.set(k, [ks, da, b]); }
      if (dist.get(k) === dist.get(ks) + 1) cnt.set(k, cnt.get(k) + (dist.get(k) === 1 ? 1 : cnt.get(ks))); } }
    q = nq;
  }
  const g = enc(goal); if (!dist.has(g) || cnt.get(g) !== 1) return null;
  const moves = []; for (let k = g; par.has(k); k = par.get(k)[0]) moves.unshift(par.get(k).slice(1));
  return moves;
}
import { TOYS } from '../ui/toy.js';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const DISC_CSS = i => `width:${34 + i * 15}px;height:24px;box-sizing:border-box;flex:none;background:hsl(${i * 60 + 20},65%,80%);color:#222;font-weight:700;border-radius:6px;border:1px solid var(--line,#888);display:flex;align-items:center;justify-content:center;font-family:'Zen Old Mincho',serif;font-size:14px;`;
// 棒の中身（list は下から上の順。0＝いちばん小さい円盤）
function pegDiscs(list, letters) { return list.map(i => `<div style="${DISC_CSS(i)}">${esc(letters[i])}</div>`).join(''); }
const pegCss = (n, on) => `width:100px;min-height:44px;height:${n * 26 + 14}px;box-sizing:border-box;padding:0 0 3px;display:flex;flex-direction:column-reverse;align-items:center;gap:2px;background:${on ? 'rgba(232,160,32,.25)' : 'transparent'};border:0;border-bottom:3px solid var(--line,#888);color:inherit;font:inherit;cursor:pointer;margin:0;`;
// 棒と手数を、状態（data-*）から描き直す
function hanoiRedraw(w) {
  const pegs = JSON.parse(w.dataset.pegs), letters = JSON.parse(w.dataset.letters), sel = +w.dataset.sel;
  w.querySelectorAll('[data-toy="hanoi_peg"]').forEach(b => { const p = +b.dataset.peg; b.style.background = p === sel ? 'rgba(232,160,32,.25)' : 'transparent'; b.innerHTML = pegDiscs(pegs[p], letters); });
  w.querySelector('.hanoi-moves').textContent = '手数 ' + w.dataset.moves;
}
const hanoiMsg = (w, t) => { w.querySelector('.hanoi-msg').textContent = t; };
// 棒をタップ：まず取る棒、次に置く棒。小さい円盤の上には大きい円盤を置けない
TOYS.hanoi_peg = el => {
  const w = el.closest('.hanoi-wrap'), pegs = JSON.parse(w.dataset.pegs), p = +el.dataset.peg, sel = +w.dataset.sel;
  if (sel < 0) {
    if (!pegs[p].length) { hanoiMsg(w, 'この棒には円盤がない'); return; }
    w.dataset.sel = p; hanoiMsg(w, '置く棒をタップ');
  } else if (sel === p) { w.dataset.sel = -1; hanoiMsg(w, ''); }
  else {
    const disc = pegs[sel][pegs[sel].length - 1], top = pegs[p][pegs[p].length - 1];
    if (top !== undefined && top < disc) { hanoiMsg(w, '小さい円盤の上には、大きい円盤を置けない'); return; }
    const hist = JSON.parse(w.dataset.hist || '[]'); hist.push(w.dataset.pegs); w.dataset.hist = JSON.stringify(hist);
    pegs[p].push(disc); pegs[sel].pop();
    w.dataset.pegs = JSON.stringify(pegs); w.dataset.moves = +w.dataset.moves + 1; w.dataset.sel = -1; hanoiMsg(w, '');
  }
  hanoiRedraw(w);
};
TOYS.hanoi_reset = el => {
  const w = el.closest('.hanoi-wrap'); w.dataset.pegs = w.dataset.init; w.dataset.moves = 0; w.dataset.sel = -1; w.dataset.hist = '[]';
  hanoiMsg(w, ''); hanoiRedraw(w);
};
// ひとつ戻す：直前の手を取り消す（手数も1つ戻る）
TOYS.hanoi_undo = el => {
  const w = el.closest('.hanoi-wrap'), hist = JSON.parse(w.dataset.hist || '[]');
  w.dataset.sel = -1;
  if (!hist.length) { hanoiMsg(w, 'これ以上は戻せない'); hanoiRedraw(w); return; }
  w.dataset.pegs = hist.pop(); w.dataset.hist = JSON.stringify(hist); w.dataset.moves = Math.max(0, +w.dataset.moves - 1);
  hanoiMsg(w, ''); hanoiRedraw(w);
};
export default {
  id: 'hanoi', name: '塔の移し替え', tier: 'small',
  ok: (w, { K }) => { const c = K.chars(w); return c.length >= 3 && c.length <= 5 && new Set(c).size === c.length; },
  gen(ans, R, { K }) {
    const n = K.chars(ans).length; const from = R.int(0, 2); let to = R.int(0, 2); if (to === from) to = (to + 1) % 3;
    // 目的の棒に最初に乗る順 ＝ 円盤の字を並べる順。円盤の字は、その順になるよう割り当てる
    const mv = optimal(n, from, to); if (!mv) return null;
    const order = []; mv.forEach(([disc, peg]) => { if (peg === to && !order.includes(disc)) order.push(disc); });
    if (order.length !== n) return null;
    const A = K.chars(ans); const letters = Array(n); order.forEach((disc, i) => { letters[disc] = A[i]; });
    const d = { n, from, to, letters }; const s = this.solve(d); return s.length === 1 && s[0] === ans ? d : null;
  },
  solve(d) { const mv = optimal(d.n, d.from, d.to); if (!mv) return []; const order = []; mv.forEach(([disc, peg]) => { if (peg === d.to && !order.includes(disc)) order.push(disc); }); return order.length === d.n ? [order.map(i => d.letters[i]).join('')] : []; },
  hints: () => ['大きい円盤の上には小さい円盤しか置けず、一度に動かせるのは1枚だけ。', '最少の手数で移すやり方は1通りだけ。小さい円盤は、動く先の棒が決まったリズムで動く。', '目的の棒に、円盤が初めて乗る順に、円盤の字を並べる。'],
  view: (d, h) => {
    const pegs0 = [[], [], []]; pegs0[d.from] = [...Array(d.n).keys()].reverse();
    const init = esc(JSON.stringify(pegs0));
    return `<div class="hanoi-wrap" data-pegs="${init}" data-init="${init}" data-letters="${esc(JSON.stringify(d.letters))}" data-sel="-1" data-moves="0" data-hist="[]">
    <div style="font-size:12px;text-align:center;margin:4px 0">全部を${PEG[d.from]}の棒から${PEG[d.to]}の棒へ、最少の手数で移す。棒を2回タップ（取る棒→置く棒）。小さい円盤の上にしか置けない。${PEG[d.to]}の棒に初めて乗る順に、円盤の字を読む</div>
    <div style="display:flex;justify-content:center;gap:14px;align-items:flex-end">${[0, 1, 2].map(p => `<button type="button" data-toy="hanoi_peg" data-peg="${p}" aria-label="${PEG[p]}の棒" style="${pegCss(d.n, false)}">${pegDiscs(pegs0[p], d.letters)}</button>`).join('')}</div>
    <div style="display:flex;justify-content:center;gap:14px;font-size:12px">${PEG.map((x, i) => `<span style="width:100px;text-align:center">${x}${i === d.to ? '（目的）' : ''}</span>`).join('')}</div>
    <div style="display:flex;justify-content:center;align-items:center;gap:10px;margin-top:6px"><span class="hanoi-moves" style="font-size:12px">手数 0</span><button type="button" data-toy="hanoi_undo" style="min-height:44px;min-width:110px;border:1px solid var(--line,#888);border-radius:8px;background:var(--box,transparent);color:inherit;font:inherit;cursor:pointer">ひとつ戻す</button><button type="button" data-toy="hanoi_reset" style="min-height:44px;min-width:110px;border:1px solid var(--line,#888);border-radius:8px;background:var(--box,transparent);color:inherit;font:inherit;cursor:pointer">はじめから</button></div>
    <div class="hanoi-msg" style="font-size:12px;min-height:16px;text-align:center"></div>
    </div>`;
  }
};
