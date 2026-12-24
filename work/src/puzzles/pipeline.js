// 2つの機械：言葉を機械Aに通してから機械Bに通した結果が書いてある。逆にたどって、元の言葉を読む（それぞれの機械には見本がある）
import { okLen } from './_util.js';
const OPS = { rev: a => a.slice().reverse(), rot: a => a.slice(1).concat(a[0]), sh1: (a, K) => a.map(c => K.shift(c, 1)), sh2: (a, K) => a.map(c => K.shift(c, 2)) };
const INV = { rev: a => a.slice().reverse(), rot: a => [a[a.length - 1]].concat(a.slice(0, -1)), sh1: (a, K) => a.map(c => K.shift(c, -1)), sh2: (a, K) => a.map(c => K.shift(c, -2)) };
const NAME = { rev: 'うしろの字から順に並べ直す', rot: '先頭を最後へ', sh1: '1つ後ろの字へ', sh2: '2つ後ろの字へ' };
export default {
  id: 'pipeline', name: '2つの機械', tier: 'small', ok: okLen(3, 5),
  gen(ans, R, { K, dict }) {
    const [a, b] = R.shuffle(Object.keys(OPS)).slice(0, 2); const run = w => OPS[b](OPS[a](K.chars(w), K), K).join('');
    const ex = R.pick(dict.list.filter(e => e.kana !== ans && e.len === K.chars(ans).length));
    const exA = R.pick(dict.list.filter(e => e.kana !== ans)), exB = R.pick(dict.list.filter(e => e.kana !== ans));
    return { a, b, out: run(ans), exA: [exA.kana, OPS[a](K.chars(exA.kana), K).join('')], exB: [exB.kana, OPS[b](K.chars(exB.kana), K).join('')], ex: [ex.kana, run(ex.kana)] };
  },
  solve: (d, { K }) => [INV[d.a](INV[d.b](K.chars(d.out), K), K).join('')],
  hints: d => ['機械Aと機械Bの見本で、それぞれの変え方を見つけよう。', `Aは「${NAME[d.a]}」、Bは「${NAME[d.b]}」。`, '結果から、Bの逆、Aの逆の順に戻す。'],
  view: (d, h) => `<div class="pairs">${h.share(0) ? `<div>機械A：${h.esc(d.exA[0])} → ${h.esc(d.exA[1])}</div>` : h.other()}${h.share(1) ? `<div>機械B：${h.esc(d.exB[0])} → ${h.esc(d.exB[1])}</div>` : h.other()}<div>？に入る言葉は何か。</div><div>？ →A→ →B→ <b>${h.esc(d.out)}</b></div></div>`
};
