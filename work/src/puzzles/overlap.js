// 重ね合わせ：2つの言葉の、終わりと始まりが重なっている。重なった字を順に読む
import { okLen } from './_util.js';
export default {
  id: 'overlap', name: '重ね合わせ', tier: 'small', ok: okLen(3, 5),
  gen(ans, R, { K, dict }) {
    // つないだ並びに答えがそのまま入ったら、言葉を選び直す
    for (let t = 0; t < 8; t++) {
      const rows = [];
      for (const c of K.chars(ans)) {
        const A = R.pick(dict.list.filter(e => K.chars(e.kana).slice(-1)[0] === c && e.len >= 3)), B = R.pick(dict.list.filter(e => K.chars(e.kana)[0] === c && e.len >= 3 && (!A || e.kana !== A.kana)));
        if (!A || !B) return null; const a = K.chars(A.kana), b = K.chars(B.kana);
        rows.push({ merged: a.concat(b.slice(1)).join(''), la: a.length, lb: b.length });
      }
      if (!rows.some(r => r.merged.includes(ans))) return { rows };
    }
    return null;
  },
  solve: (d, { K }) => [d.rows.map(r => K.chars(r.merged)[r.la - 1]).join('')],
  hints: () => ['1つの並びで、前の言葉と後の言葉の切れ目を探してみる。', '前の言葉の最後の字が、後の言葉の最初の字を兼ねている。言葉の長さは下の数字。', '重なっている字を、上から順に読む。'],
  view: (d, h) => `<p class="small" style="font-size:13px;margin:2px 0 4px">どの並びも、2つの言葉が1字だけ重なってつながっている。重なった字を、上から順に読む。</p><div class="pairs">${d.rows.map(r => `<div>${h.esc(r.merged)}　<small>（${r.la}字＋${r.lb}字）</small></div>`).join('')}</div>`
};
