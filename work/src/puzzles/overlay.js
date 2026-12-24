import { TOYS } from '../ui/toy.js';
// 透かし：字の板と、穴のあいた板。穴の板を重ねると、穴から見える字が答え（左上から右へ読む）
const S = 4;
TOYS.overlay_toggle = el => { const w = el.closest('.ov-box'), on = w.dataset.ov !== '1'; w.dataset.ov = on ? '1' : ''; el.textContent = on ? 'はずす' : '板を重ねる'; el.setAttribute('aria-pressed', on ? 'true' : 'false'); };
export default {
  id: 'overlay', name: '透かし', tier: 'small',
  ok: (w, { K }) => K.chars(w).length >= 3 && K.chars(w).length <= 5,
  gen(ans, R, { K }) {
    const A = K.chars(ans);
    const pos = R.shuffle([...Array(S * S).keys()]).slice(0, A.length).sort((a, b) => a - b);
    const grid = Array(S * S).fill(null).map(() => R.pick(K.G)); pos.forEach((p, i) => { grid[p] = A[i]; });
    const hole = Array(S * S).fill(false); pos.forEach(p => { hole[p] = true; });
    return { grid, hole };
  },
  solve: d => [d.grid.filter((c, i) => d.hole[i]).join('')],
  hints: () => ['2枚の板は同じ大きさだ。', '穴のあいた板を、字の板にぴったり重ねたつもりで、穴の位置の字を拾う。', '穴から見える字を、左上から右へ、上の段から読む。'],
  view: (d, h) => { const both = (h.share(0) || h.n === 1) && (h.share(1) || h.n === 1); return `<style>.ov-box .ov-m{display:none;position:absolute;left:0;top:0;width:100%;height:100%;margin:0;pointer-events:none}.ov-box[data-ov="1"] .ov-m{display:grid}</style><p class="small" style="font-size:13px;margin:2px 0 4px">穴のあいた板を字の板に重ねたとき、穴から見える字を、左上から右へ読む。</p><div class="ov-box" data-ov="">`
    + `<div class="diffs" style="align-items:start">` + `<div style="position:relative">${h.share(0) || h.n === 1 ? `<div class="kgrid" style="--w:${S};margin:0">${d.grid.map(c => `<span>${h.esc(c)}</span>`).join('')}</div>` : '<div class="small">（字の板は、ほかの人の画面）</div>'}${both ? `<div class="kgrid ov-m" style="--w:${S}">${d.hole.map(x => x ? '<span style="background:transparent;border-color:transparent"></span>' : '<span class="solid"></span>').join('')}</div>` : ''}</div>`
    + `${h.share(1) || h.n === 1 ? `<div class="kgrid holes" style="--w:${S};margin:0">${d.hole.map(x => `<span class="${x ? 'hole' : 'solid'}"></span>`).join('')}</div>` : '<div class="small">（穴の板は、ほかの人の画面）</div>'}</div>`
    + `${both ? `<div style="text-align:center"><button type="button" data-toy="overlay_toggle" aria-pressed="false" style="min-height:44px;min-width:130px;border:1px solid var(--line,#888);border-radius:8px;background:var(--box,transparent);color:inherit;font:inherit;cursor:pointer">板を重ねる</button></div>` : ''}</div>`; }
};
