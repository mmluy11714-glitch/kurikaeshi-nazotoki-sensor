// はい／いいえ：絵を見て質問に答えながら進み、たどり着いた字を読む（1文字ごとに1枚）
import { okLen } from './_util.js';
const EM = ['🍎', '⭐', '🐟', '🌸', '🎈', '🍙'];
export default {
  id: 'flow', name: 'はい・いいえ', tier: 'small', ok: okLen(3, 4),
  gen(ans, R, { K }) {
    return { rows: K.chars(ans).map(c => {
      const a = R.pick(EM), b = R.pick(EM.filter(x => x !== a)), na = R.int(1, 5), nb = R.int(1, 5);
      const q1 = { e: a, n: R.int(1, 5) }, q2 = { e: b, n: R.int(1, 5) };
      const y1 = na >= q1.n, y2 = nb >= q2.n; const leaves = R.shuffle(K.G).slice(0, 4); leaves[(y1 ? 0 : 2) + (y2 ? 0 : 1)] = c;
      return { pic: [a, na, b, nb], q1, q2, leaves };
    }) };
  },
  solve: d => [d.rows.map(r => { const y1 = r.pic[1] >= r.q1.n, y2 = r.pic[3] >= r.q2.n; return r.leaves[(y1 ? 0 : 2) + (y2 ? 0 : 1)]; }).join('')],
  hints: () => ['どの枚も、上の絵を見て2つの質問に答える。', '1つめが「はい」なら左の組、「いいえ」なら右の組。2つめで組の中の字が決まる。', '1枚ずつ字を出し、上から順に読む。'],
  view: (d, h) => '<p class="small">各枚の2つの質問に答え、答えの組の字を、上の枚から順に読む。</p>' + d.rows.map((r, i) => h.share(i) ? `<div class="flowc"><div class="pic">${r.pic[0].repeat(r.pic[1])}　${r.pic[2].repeat(r.pic[3])}</div>
    <p>Q1 ${r.q1.e}は${r.q1.n}つ以上？　Q2 ${r.q2.e}は${r.q2.n}つ以上？</p>
    <div class="leaves"><span>はい・はい<b>${h.esc(r.leaves[0])}</b></span><span>はい・いいえ<b>${h.esc(r.leaves[1])}</b></span><span>いいえ・はい<b>${h.esc(r.leaves[2])}</b></span><span>いいえ・いいえ<b>${h.esc(r.leaves[3])}</b></span></div></div>` : '<p class="small">（ほかの人の画面）</p>').join('')
};
