// 一枚絵の探索（字数で拾う）：絵の中の物に付いた字のうち、名前が決まった字数の物だけを、上の段から左から右の順に読む
import { okLen, pool, place, ro, scene, wrap, rule, len, decoy } from './extra_e_util.js';
export default {
  id: 'e_sc_len', name: '字数で拾う', tier: 'small', lv: 1, ok: okLen(2, 4),
  gen(ans, R, ctx) {
    const { K } = ctx, A = K.chars(ans), P = pool(ctx);
    const Ls = [2, 3, 4].filter(L => P.filter(p => len(p.n) === L).length >= A.length && P.filter(p => len(p.n) !== L).length >= 8);
    if (!Ls.length) return null;
    const L = R.pick(Ls);
    const tg = R.shuffle(P.filter(p => len(p.n) === L)).slice(0, A.length);
    const dc = R.shuffle(P.filter(p => len(p.n) !== L)).slice(0, R.int(5, 7));
    const items = place(R, [...tg, ...dc].map(p => ({ e: p.e, n: p.n, c: '' })), 3, 6);
    items.filter(i => len(i.n) === L).sort(ro).forEach((i, k) => { i.c = A[k]; });
    items.forEach(i => { if (!i.c) i.c = decoy(R, K); });
    return { L, items };
  },
  solve(d) {
    const t = d.items.filter(i => len(i.n) === d.L).sort(ro);
    return t.length ? [t.map(i => i.c).join('')] : [];
  },
  hints: (d, ans) => ['絵の中の物には、字が1つずつ付いている。全部は使わない。上の文の条件に合う物だけ拾う。', '物の名前をひらがなで考えて、文字数を数える。', `拾う順は、上の段から、左から右。最初の字は「${[...ans][0]}」。`],
  view: (d, h) => wrap(rule(`名前が<b>${d.L}文字</b>の物の字だけを、上の段から、左から右の順に読む`) + scene(d.items, h))
};
