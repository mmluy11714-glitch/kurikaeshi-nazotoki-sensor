// 数字の置き換え：同じ数字は同じ字。分かっている言葉から、数字の答えを読む
import { okLen } from './_util.js';
export default {
  id: 'nankuro', name: '数字の置き換え', tier: 'small', ok: okLen(3, 5),
  gen(ans, R, { K, dict }) {
    const A = K.chars(ans); const need = new Set(A); const known = [];
    for (const e of R.shuffle(dict.list.filter(e => e.kana !== ans && e.len >= 3 && e.len <= 4))) { if (!need.size || known.length >= 4) break; if (K.chars(e.kana).some(c => need.has(c))) { known.push(e.kana); K.chars(e.kana).forEach(c => need.delete(c)); } }
    if (need.size) return null;
    const letters = [...new Set(known.concat(ans).flatMap(w => K.chars(w)))]; const num = {}; R.shuffle(letters).forEach((c, i) => { num[c] = i + 1; });
    return { known: known.map(w => [K.chars(w).map(c => num[c]), w]), q: A.map(c => num[c]) };
  },
  solve(d) { const m = {}; d.known.forEach(([ns, w]) => [...w].forEach((c, i) => { m[ns[i]] = c; })); return d.q.every(n => m[n]) ? [d.q.map(n => m[n]).join('')] : []; },
  hints: () => ['同じ数字には、いつも同じ字が入る。', '上の言葉から、数字と字の対応表を作ろう。', '対応表で、下の数字を字にする。'],
  view: (d, h) => `<div class="pairs">${d.known.map(([ns, w], i) => h.share(i) ? `<div>${ns.join('・')} ＝ ${h.esc(w)}</div>` : '<div class="small">（ほかの人の画面）</div>').join('')}<div><b>${d.q.join('・')}</b> ＝ ？</div></div>`
};
