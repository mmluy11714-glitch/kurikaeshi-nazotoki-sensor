// 鳴き声（知識を使う謎）：生き物の鳴き声の最初の字を読む
const NK = { '🐶': 'わんわん', '🐮': 'もうもう', '🐑': 'めえめえ', '🦉': 'ほうほう', '🐭': 'ちゅうちゅう', '🐸': 'けろけろ', '🐱': 'にやあ', '🐴': 'ひひいん', '🦗': 'りいんりいん', '🐔': 'こけこつこう' };
export default {
  id: 'nakigoe', name: '鳴き声', tier: 'small', knowledge: true,
  ok: (w, { K }) => K.chars(w).length <= 5 && K.chars(w).every(c => Object.values(NK).some(v => v[0] === c)),
  gen: (ans, R, { K }) => ({ em: K.chars(ans).map(c => R.pick(Object.keys(NK).filter(e => NK[e][0] === c))) }),
  solve: d => [d.em.map(e => NK[e][0]).join('')],
  hints: () => ['生き物の鳴き声を思い出そう（犬なら「わんわん」）。', '鳴き声の最初の字だけを使う。', '左から順に読む。'],
  view: (d, h) => `<div class="emorow">${d.em.map(e => `<span class="big-emoji">${e}</span>`).join('')}</div><p class="rule">鳴き声の最初の字を、左から読む</p>`
};
