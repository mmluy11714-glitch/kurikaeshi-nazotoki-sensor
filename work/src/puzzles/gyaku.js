// 逆向き：言葉に3つの操作をした結果が書いてある。最後の操作から逆にたどって、元の言葉を出す
import { okLen } from './_util.js';
const OP = { rot: { f: a => a.slice(1).concat(a[0]), inv: a => [a[a.length - 1]].concat(a.slice(0, -1)), t: '先頭の字を最後へ' }, rev: { f: a => a.slice().reverse(), inv: a => a.slice().reverse(), t: '最後の字から順に並べ直す' }, sw: { f: a => { const b = a.slice(); [b[0], b[1]] = [b[1], b[0]]; return b; }, inv: a => { const b = a.slice(); [b[0], b[1]] = [b[1], b[0]]; return b; }, t: '1字目と2字目を入れ替える' } };
export default {
  id: 'gyaku', name: '逆向き', tier: 'small', ok: okLen(3, 5),
  gen(ans, R, { K }) { const ops = [...Array(3)].map(() => R.pick(Object.keys(OP))); let a = K.chars(ans); ops.forEach(o => { a = OP[o].f(a); }); if (a.join('') === ans) return null; return { ops, end: a.join('') }; },
  solve: (d, { K }) => { let a = K.chars(d.end); d.ops.slice().reverse().forEach(o => { a = OP[o].inv(a); }); return [a.join('')]; },
  hints: () => ['書いてあるのは、操作を全部終えたあとの言葉。', '最後の操作から順に、逆の操作をして戻す。', '3つ戻し終えた言葉が答え。'],
  view: (d, h) => `<ol class="conds">${d.ops.map(o => `<li>${OP[o].t}</li>`).join('')}</ol><p>終わりの言葉：<b>${h.esc(d.end)}</b>　もとの言葉は？</p>`
};
