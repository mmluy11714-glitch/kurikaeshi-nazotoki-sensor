// ことば帳の拾い読み（No136）：行と字の番号で、ことば帳から1字ずつ拾う
import { okLen } from './extra_a_util.js';
const NUM = '①②③④⑤⑥⑦';
export default {
  id: 'pickline', name: '拾い読み', tier: 'small', ok: okLen(3, 5),
  gen(ans, R, { K, dict }) {
    const words = dict.list.map(e => e.kana).filter(w => K.ok(w) && K.chars(w).length >= 3 && K.chars(w).length <= 5 && w !== ans);
    const A = K.chars(ans), lines = [], refs = [];
    for (const c of A) {
      const cand = words.filter(w => K.chars(w).includes(c) && !lines.includes(w)); if (!cand.length) return null;
      const w = R.pick(cand); lines.push(w);
    }
    const extra = R.int(0, Math.max(0, 6 - lines.length)); const pool = R.shuffle(words.filter(w => !lines.includes(w)));
    for (let i = 0; i < extra; i++) lines.push(pool[i]);
    const order = R.shuffle(lines.map((w, i) => i)), L = order.map(i => lines[i]);
    A.forEach((c, i) => { const li = L.indexOf(lines[i]), cs = K.chars(lines[i]), ps = cs.map((x, j) => x === c ? j : -1).filter(j => j >= 0); refs.push([li, R.pick(ps)]); });
    return { lines: L, refs };
  },
  solve: d => { const s = d.refs.map(([l, p]) => { const w = d.lines[l]; return w ? [...w][p] : null; }); return s.every(Boolean) ? [s.join('')] : []; },
  hints: () => ['ことば帳の行の番号と、その行の何字めかが書いてある。', '「②行の3字め」なら、②の行を左から3つ数える。', '指定の順に拾った字を、そのままつなぐ。'],
  view: (d, h) => `<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:2px 10px;font-size:20px;margin:4px 0;font-family:'Zen Old Mincho',serif">${d.lines.map((w, i) => `<div style="background:var(--soft);border-radius:6px;padding:0 8px;line-height:32px"><span class="small" style="margin-right:6px">${NUM[i]}</span>${h.esc(w)}</div>`).join('')}</div>
  <div style="display:flex;flex-wrap:wrap;gap:4px 8px;margin-top:6px">${d.refs.map(([l, p], i) => h.share(i) ? `<span class="chip sm" style="font-size:15px">${NUM[l]}行の${p + 1}字め</span>` : '<span class="small">（ほかの人の画面）</span>').join('')}</div>`
};
