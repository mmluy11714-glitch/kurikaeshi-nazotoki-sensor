// 歯車の連動：動かす歯車を決まった回数まわす。ほかのギアの回る回数が少ない順に字を読む
import { cs } from './extra_b_util.js';
const LS = [24, 36, 48, 60, 72];
const divs = L => [...Array(L).keys()].map(i => i + 1).filter(t => L % t === 0 && t >= 6 && t <= 36);
const turnsOf = (d, i) => d.L / d.teeth[i];
import { TOYS } from '../ui/toy.js';
// 歯車は鎖のようにかみあうので、となりどうしは逆向き
const gearSign = (i, drive) => (Math.abs(i - drive) % 2 ? -1 : 1);
const note = t => `<div style="font-size:12px;opacity:.8;text-align:center;margin:2px 0">${t}</div>`;
const fmtN = x => String(Math.round(x * 100) / 100);
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// ★を1回まわすたびに、ぜんぶの歯車の回った数（歯の通過数÷歯数）と、印の向きを描く
function gearRedraw(w) {
  const taps = +w.dataset.taps, gs = [...w.querySelectorAll('[data-gear]')], dt = +gs[+w.dataset.drive].dataset.tooth;
  gs.forEach(g => {
    const tn = +g.dataset.tooth, cnt = (taps * dt) / tn;
    g.querySelector('.gnt').style.transform = `rotate(${(+g.dataset.sign) * cnt * 360}deg)`;
    g.querySelector('.gcn').textContent = fmtN(cnt) + '回';
  });
}
TOYS.gear_drive = el => { const w = el.closest('.gear-wrap'); w.dataset.taps = (+w.dataset.taps || 0) + 1; gearRedraw(w); };
TOYS.gear_reset = el => { const w = el.closest('.gear-wrap'); w.dataset.taps = 0; gearRedraw(w); };
export default {
  id: 'gear', name: '歯車の連動', tier: 'small',
  ok: (w, { K }) => K.chars(w).length >= 3 && K.chars(w).length <= 5,
  gen(ans, R, { K }) {
    const A = K.chars(ans);
    for (let t = 0; t < 30; t++) {
      const L = R.pick(LS), ds = divs(L); if (ds.length < A.length) continue;
      const teeth = R.shuffle(ds).slice(0, A.length);
      // 回る回数が少ない順（＝歯が多い順）に答えの字を割り当てる
      const byTurn = teeth.map((x, i) => i).sort((a, b) => teeth[b] - teeth[a]); const letters = Array(A.length);
      byTurn.forEach((gi, k) => { letters[gi] = A[k]; });
      const drive = R.int(0, A.length - 1);
      const d = { L, teeth, letters, drive, turns: L / teeth[drive] };
      const s = this.solve(d); if (s.length === 1 && s[0] === ans) return d;
    }
    return null;
  },
  solve(d) {
    const idx = d.teeth.map((x, i) => i); const tn = i => d.turns * d.teeth[d.drive] / d.teeth[i];
    const ord = idx.slice().sort((a, b) => tn(a) - tn(b)); if (ord.some((v, k) => k && tn(v) === tn(ord[k - 1]))) return [];
    return [ord.map(i => d.letters[i]).join('')];
  },
  hints: () => ['かみあう歯車は、通り過ぎた歯の数が同じ。歯が多い歯車ほどゆっくり回る。', '回った回数 ＝ 動かす歯車の歯数×回数 ÷ その歯車の歯数。', '各歯車が回る回数を求め、少ない順に字を並べる。'],
  view: (d, h) => {
    const gears = d.teeth.map((tn, i) => {
      const S = Math.min(96, Math.round(46 + tn * 1.7)), isD = i === d.drive;
      const gsvg = `<img src="assets/art/puzzle/gear.webp" alt="" style="position:absolute;inset:0;width:100%;height:100%">`;
      const body = `<span class="gnt" style="position:absolute;inset:0;border-radius:50%;">${gsvg}<i style="position:absolute;left:50%;top:7%;width:7px;height:7px;margin-left:-3.5px;border-radius:50%;background:#b3261e;box-shadow:0 0 0 1px #fff"></i></span><b style="position:relative;font-size:16px;font-family:'Zen Old Mincho',serif;color:#3a2a14;background:#fbf4df;border-radius:50%;min-width:1.5em;min-height:1.5em;display:inline-grid;place-items:center;box-shadow:0 0 0 1.5px #7a5a26">${esc(d.letters[i])}</b>`;
      const base = `position:relative;width:${S}px;height:${S}px;box-sizing:border-box;border-radius:50%;border:0;display:flex;align-items:center;justify-content:center;margin:0;padding:0;color:inherit;font:inherit;background:transparent;${isD ? 'cursor:pointer;filter:drop-shadow(0 0 4px #ffd25a);' : ''}`;
      const el = isD ? `<button type="button" data-toy="gear_drive" aria-label="★の歯車を1回まわす" style="${base}">${body}</button>` : `<div style="${base}">${body}</div>`;
      return `<div data-gear data-i="${i}" data-tooth="${tn}" data-sign="${gearSign(i, d.drive)}" style="display:flex;flex-direction:column;align-items:center;margin-left:${i ? -6 : 0}px">${el}<small class="gcn" style="font-size:11px;margin-top:2px">0回</small><small style="font-size:11px">${tn}枚${isD ? '★' : ''}</small></div>`;
    }).join('');
    return `<div class="gear-wrap" data-drive="${d.drive}" data-taps="0">${note(`左から順にかみあっている。★の歯車をタップすると1回まわり、ぜんぶの歯車が回る。★を${d.turns}回まわす。回る回数が少ない順に字を読む`)}<div style="display:flex;justify-content:center;align-items:flex-end;margin-top:14px">${gears}</div><div style="display:flex;justify-content:center;margin-top:8px"><button type="button" data-toy="gear_reset" style="min-height:44px;min-width:130px;border:1px solid var(--line,#888);border-radius:8px;background:var(--box,transparent);color:inherit;font:inherit;cursor:pointer">はじめから</button></div></div>`;
  }
};
