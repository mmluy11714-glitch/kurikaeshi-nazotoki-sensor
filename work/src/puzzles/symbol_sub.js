// 記号換字：記号の列と言葉の組み合わせから対応表を推理し、最後の記号列を読む
import { TOYS } from '../ui/toy.js';
// 記号を押すと、同じ記号が全部うすく光る（同じ字の記号をそろえて見る道具。字は言わない）
TOYS.symbol_same = el => {
  const on = !el.classList.contains('hl'), box = el.closest('.symbox');
  box.querySelectorAll('[data-toy="symbol_same"]').forEach(x => { if (x.dataset.s === el.dataset.s) x.classList.toggle('hl', on); });
};
function perms(a) { if (a.length <= 1) return [a]; const out = []; a.forEach((x, i) => perms(a.slice(0, i).concat(a.slice(i + 1))).forEach(p => out.push([x].concat(p)))); return out; }
export function subSolve(d) {
  const res = new Set();
  for (const p of perms([...d.words.keys()])) {
    const s2l = new Map(), l2s = new Map(); let ok = true;
    d.strs.forEach((str, i) => {
      if (!ok) return; const w = [...d.words[p[i]]];
      if (w.length !== str.length) { ok = false; return; }
      str.forEach((sym, j) => {
        if ((s2l.has(sym) && s2l.get(sym) !== w[j]) || (l2s.has(w[j]) && l2s.get(w[j]) !== sym)) ok = false;
        s2l.set(sym, w[j]); l2s.set(w[j], sym);
      });
    });
    if (!ok) continue;
    if (d.target.every(s => s2l.has(s))) res.add(d.target.map(s => s2l.get(s)).join(''));
    else res.add('(未確定)');
  }
  return [...res];
}
export default {
  id: 'symbol_sub', name: '記号換字', tier: 'small',
  ok: (w, { K }) => K.chars(w).length >= 3 && K.chars(w).length <= 5,
  gen(ans, R, { K, dict, tables }) {
    const need = new Set(K.chars(ans));
    for (let t = 0; t < 300; t++) {
      const ex = []; const cov = new Set();
      const pool = R.shuffle(dict.list.filter(e => e.len >= 2 && e.len <= 4 && e.kana !== ans));
      for (const e of pool) {
        if (ex.length >= 4) break;
        if (K.chars(e.kana).some(c => need.has(c) && !cov.has(c))) { ex.push(e.kana); K.chars(e.kana).forEach(c => cov.add(c)); }
        if ([...need].every(c => cov.has(c)) && ex.length >= 3) break;
      }
      if (![...need].every(c => cov.has(c)) || ex.length < 3) continue;
      const letters = [...new Set(ex.join('') + ans)];
      if (letters.length > tables.symbols.length) continue;
      const syms = R.shuffle(tables.symbols).slice(0, letters.length);
      const map = new Map(letters.map((c, i) => [c, syms[i]]));
      const d = { strs: R.shuffle(ex).map(w => K.chars(w).map(c => map.get(c))), words: R.shuffle(ex), target: K.chars(ans).map(c => map.get(c)) };
      const s = subSolve(d);
      if (s.length === 1 && s[0] === ans) return d;
    }
    return null;
  },
  solve: d => subSolve(d),
  hints: (d, ans) => ['左の記号の並びは、右の言葉のどれかを書き換えたもの。長さと、同じ記号のくり返しを手がかりに組み合わせよう。', '記号と文字の対応表を作り、一番下の記号の並びを読む。', `答えは「${[...ans][0]}」で始まる。`],
  view: (d, h) => `<div class="symbox"><style>.symbox .sy{min-width:44px;min-height:44px;padding:0;display:grid;place-items:center;font:22px "Zen Old Mincho",serif;color:var(--ink);background:var(--box);border:1px solid var(--line);border-radius:6px;cursor:pointer}.symbox .sy.hl{background:var(--gold,#d4ac0d);color:#fff;border-color:transparent}</style><div class="sub"><div>${d.strs.map(s => `<div class="symrow">${s.map(x => `<button type="button" class="sy" data-toy="symbol_same" data-s="${h.esc(x)}">${h.esc(x)}</button>`).join('')}</div>`).join('')}</div>
    <div class="chips col">${d.words.map((w, i) => h.share(i) ? `<span class="chip sm">${h.esc(w)}</span>` : '').join('')}${h.n > 1 ? '<span class="small">ほかの言葉は、ほかの人の画面</span>' : ''}</div></div>
    <div class="symrow target">${d.target.map(x => `<button type="button" class="sy" data-toy="symbol_same" data-s="${h.esc(x)}">${h.esc(x)}</button>`).join('')}<b>＝？</b></div><p class="rule">記号は言葉の字を1つずつ書きかえたもの。同じ記号は同じ字。記号を押すと、同じ記号が光る。最後の記号の並びを字に読みかえる</p></div>`
};
