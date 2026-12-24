// 「やめる」を選ぶのが正解（No191）：進む・戻るを選んでも何も起きないが、「やめる」を選ぶと先の問いが出る（手作り・前フリつき）
import { wrap } from './extra_c_lib.js';
const SP = [
  { id: 'yameru1', ans: 'へいわ', q: '二匹の猫が、にらみ合っている。どうする？', b: [['にらむ', 'にらみ続けた。夜になっても、動かない。（この謎は、続けても進まないようだ）'], ['ほえる', 'ほえると、相手もほえ返した。ますます悪くなる。'], ['やめる', 'にらむのをやめた。猫たちは、並んで日なたに座った。——争いのない、おだやかな状態を何という？（ひらがな3文字）']], h: ['選べるのは3つ。続けても何も変わらない。', '行動を足すのではなく、減らす選択肢がある。', '争いがなくなった状態の名前。'] },
  { id: 'yameru2', ans: 'すいみん', q: '夜ふけ。時計は0時をまわった。どうする？', b: [['本を読む', '次の章へ。次の次の章へ。——まだ眠くない。（この謎は、続けても進まないようだ）'], ['ゲームをする', 'あと1回だけ、のつもりが、もう1時だ。'], ['やめる', '起きているのをやめて、明かりを消した。——こうして、夜に取る休みの時間を何という？（ひらがな4文字）']], h: ['選べるのは3つ。続けるほど夜がふける。', '続ける以外の選択肢がある。', '夜に体と頭を休める時間。'] },
  { id: 'yameru3', ans: 'ゆうき', q: '看板に「この先、行き止まり」とある。どうする？', b: [['進む', 'しばらく歩いたが、本当に行き止まりだった。'], ['走る', '走っても、道は伸びない。（この謎は、続けても進まないようだ）'], ['やめる', 'ここで進むのをやめて、引き返すと決めた。「やめる」と言えた、その心の強さを何という？（ひらがな3文字）']], h: ['選べるのは3つ。2つは先に進む選択肢。', '進まない選択肢を選ぶ。', 'やめると決めるには、これが要る。'] }
];
const usable = w => SP.filter(s => s.ans === w);
export default {
  id: 'yameru', name: 'やめる選択', tier: 'small',
  ok: w => usable(w).length > 0,
  gen(ans, R) { const c = usable(ans); return c.length ? { id: R.pick(c).id } : null; },
  solve: d => { const s = SP.find(x => x.id === d.id); return s ? [s.ans] : []; },
  hints: d => SP.find(x => x.id === d.id).h,
  view: (d, h) => { const s = SP.find(x => x.id === d.id); return wrap('yameru', `<div style="margin:2px 0 6px">${h.esc(s.q)}</div><div class="row" style="gap:6px">${s.b.map(([l, m]) => `<button class="pri" data-m="${h.esc(m)}" onclick="this.closest('.xc').querySelector('.o').textContent=this.dataset.m">${h.esc(l)}</button>`).join('')}</div>
    <p class="o" style="min-height:3.6em;margin:8px 0 2px;font-size:14px;font-family:'Zen Old Mincho',serif">どうする？ ひとつ選ぼう。</p><div class="cells" style="display:flex;gap:4px">${[...s.ans].map(() => '<span class="cell"></span>').join('')}</div>`); }
};
