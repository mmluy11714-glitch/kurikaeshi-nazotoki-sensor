// 散らばった字を集める錠：画面にばらまかれた記号つきの字を、凡例の記号の順に読む
import { cs } from './extra_b_util.js';
import { TOYS } from '../ui/toy.js';
// 字を押すと印がつく（拾った字を覚える紙の代わり。正誤は出さない）
TOYS.scatter_mark = el => { el.classList.toggle('mk'); };
const SY = ['★', '●', '■', '▲', '◆', '♥', '♣', '☂', '✿', '♪'];
export default {
  id: 'scatter', name: '散らばった字', tier: 'small',
  ok: (w, { K }) => K.chars(w).length >= 3 && K.chars(w).length <= 5,
  gen(ans, R, { K }) {
    const A = K.chars(ans); const syms = R.shuffle(SY); const legend = syms.slice(0, A.length), other = syms.slice(A.length);
    const items = A.map((c, i) => ({ s: legend[i], c })); const nd = R.int(3, Math.min(5, other.length));
    for (let i = 0; i < nd; i++) items.push({ s: other[i], c: R.pick(K.G) });
    const slots = R.shuffle([...Array(18).keys()]).slice(0, items.length);
    const placed = R.shuffle(items).map((it, i) => ({ ...it, x: (slots[i] % 6) * 52 + R.int(0, 6), y: Math.floor(slots[i] / 6) * 50 + R.int(0, 4) }));
    const d = { legend, items: placed };
    const s = this.solve(d); return s.length === 1 && s[0] === ans ? d : null;
  },
  solve(d) { const r = d.legend.map(s => d.items.filter(i => i.s === s)); return r.every(x => x.length === 1) ? [r.map(x => x[0].c).join('')] : []; },
  hints: () => ['ばらまかれた字には、それぞれ記号がついている。', '上の凡例にある記号がついた字だけを使う。凡例にない記号の字は読まない。', '凡例の記号の順に、ついている字を1つずつ拾って並べる。'],
  view: (d, h) => `<style>.scm{font:inherit;color:var(--ink);cursor:pointer;border-radius:8px}.scm.mk{outline:2px solid var(--gold,#d4ac0d);outline-offset:1px}</style><div style="text-align:center;margin:4px 0;font-size:16px">${d.legend.join(' → ')}</div><p class="rule">凡例の記号の順に、その記号の字を読む（凡例にない記号の字は使わない）。字を押すと印がつく（紙の代わり）</p><div style="position:relative;width:318px;height:156px;margin:0 auto;border:1px dashed var(--line,#888)">${d.items.map(i => `<button type="button" class="scm" data-toy="scatter_mark" style="${cs(44, `position:absolute;left:${i.x}px;top:${i.y}px;border:0;background:transparent;flex-direction:column;font-size:17px;line-height:1.1;`)}"><small style="font-size:12px">${i.s}</small><b>${h.esc(i.c)}</b></button>`).join('')}</div>`
};
