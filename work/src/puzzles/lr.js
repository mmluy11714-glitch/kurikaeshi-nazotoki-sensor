// 左右の音：イヤホンで聞くと、右と左で別の音が鳴る。左だけの音を拾う
// 本物の左右の音で遊ぶ型なので、遊ぶ環境が「イヤホンあり」のときだけ出す（needs:['earphone']）。表示だけの代わりは用意しない
import { okLen } from './_util.js';
const NOTE = ['ド', 'レ', 'ミ', 'ファ', 'ソ', 'ラ', 'シ', '高いド'];
export default {
  id: 'lr', name: '左右の音', tier: 'small', needs: ['earphone'], ok: (w, ctx) => okLen(3, 4)(w, ctx) && new Set(ctx.K.chars(w)).size <= 8,
  gen(ans, R, { K }) { const A = K.chars(ans), set = [...new Set(A)]; const keys = R.shuffle(set.concat(R.shuffle(K.G.filter(c => !set.includes(c))).slice(0, 8 - set.length))); const seq = []; A.forEach(c => { seq.push([keys.indexOf(c), 'L']); if (R() < 0.8) seq.push([R.int(0, 7), 'R']); }); return { keys, seq }; },
  solve: d => [d.seq.filter(x => x[1] === 'L').map(x => d.keys[x[0]]).join('')],
  hints: () => ['イヤホンをつけて「鳴らす」を押そう。右と左で別の音が鳴る。', '左の耳だけに聞こえる音を使い、鍵盤の字にあてはめる。鍵盤を押すと、その音が両耳で鳴る。', '左の音を、鳴った順に読む。'],
  view: (d, h) => `<button data-tones="${d.seq.map(x => x[0] + x[1]).join(',')}">🎧 鳴らす</button>${h.share(0) ? `<div class="kbd">${d.keys.map((c, i) => `<span data-tones="${i}" role="button"><small>${NOTE[i]}</small>${h.esc(c)}</span>`).join('')}</div>` : h.other()}<p class="small center soft">左の耳の音だけを使う。左の耳に聞こえた音の鍵の字を、鳴った順に読む。</p>`
};
