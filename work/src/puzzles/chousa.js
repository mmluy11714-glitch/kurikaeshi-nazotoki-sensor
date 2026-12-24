// 調べる回数：伏せた札を調べるのは、決まった回数まで。どの札を開ければよいかを先に絞り、開いた字を番号の順に読む
import { okLen } from './_util.js';
const RULES = { odd: ['奇数の番号', n => n % 2 === 1], even: ['偶数の番号', n => n % 2 === 0], m3: ['3の倍数の番号', n => n % 3 === 0] };
export default {
  id: 'chousa', name: '調べる回数', tier: 'small', ok: okLen(3, 5),
  gen(ans, R, { K }) { const A = K.chars(ans); for (const key of R.shuffle(Object.keys(RULES))) { for (let N = A.length; N <= 12; N++) { const pos = [...Array(N).keys()].map(i => i + 1).filter(RULES[key][1]); if (pos.length !== A.length) continue; const cards = Array(N).fill(null).map(() => R.pick(K.G)); pos.forEach((p, i) => { cards[p - 1] = A[i]; }); return { cards, key, limit: A.length }; } } return null; },
  solve: d => [d.cards.filter((c, i) => RULES[d.key][1](i + 1)).join('')],
  hints: d => [`調べてよいのは${d.limit}回まで。むやみに開けないこと。`, `開けるのは「${RULES[d.key][0]}」の札だけでいい。`, '開いた字を番号の小さい順に読む。'],
  view: (d, h) => `<p class="q">調べられるのは${d.limit}回まで。答えの札は「${RULES[d.key][0]}」</p><div class="kgrid scr" style="--w:4">${d.cards.map((c, i) => `<details><summary>${i + 1}</summary><span>${h.esc(c)}</span></details>`).join('')}</div>`
};
