// 絵の名前の1文字を変える：絵 「x」→「y」
import { namesOf, nameSolve } from './hiroi_moji.js';
export default {
  id: 'emoji_math', name: '絵の1文字替え', tier: 'small', knowledge: false,
  ok: (w, { K }) => K.chars(w).length >= 2 && K.chars(w).length <= 5,
  gen(ans, R, { K, dict }) {
    const a = K.chars(ans);
    const opts = namesOf(dict).filter(n => n.len === a.length && n.yomi !== ans && [...n.yomi].filter((c, i) => c !== a[i]).length === 1);
    for (const n of R.shuffle(opts)) {
      const i = [...n.yomi].findIndex((c, k) => c !== a[k]);
      const from = [...n.yomi][i];
      if ([...n.yomi].filter(c => c === from).length !== 1) continue; // 替える字は1か所だけ
      return { emoji: n.emoji, len: n.len, from, to: a[i] };
    }
    return null;
  },
  solve(d, { dict }) { const ys = nameSolve(dict, d.emoji, d.len); return ys.length === 1 ? [ys[0].replace(d.from, d.to)] : []; },
  hints: (d, ans, { dict }) => ['絵の名前を、マスの数のひらがなで読もう。', '名前の中の左の字を、右の字に取り替える。', `絵は「${nameSolve(dict, d.emoji, d.len)[0]}」。`],
  view: (d, h) => `<p class="small" style="font-size:13px;margin:2px 0 4px">絵の名前の1字を、下の例のように取り替えた言葉が答え。</p><div class="emorow"><span class="big-emoji">${d.emoji}</span><span class="cells">${[...Array(d.len).keys()].map(() => '<span class="cell"></span>').join('')}</span></div>
    ${h.share(0) ? `<div class="memo">「${h.esc(d.from)}」→「${h.esc(d.to)}」</div>` : h.other()}`
};
