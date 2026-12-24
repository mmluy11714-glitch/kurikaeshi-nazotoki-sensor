// 遊び方の説明画面そのものが謎（No187）：ふだん読み飛ばす説明文の、各行の頭の字に答えが隠れている（手作り・答えが合う言葉に当たったときだけ出る）
import { wrap } from './extra_c_lib.js';
const SP = [
  { id: 'setsumei1', ans: 'ひみつ', lines: ['ひとりでも、みんなでも遊べる。', 'みたことのある字でも、決めつけない。', 'つまったときは、ヒントを見てよい。'] },
  { id: 'setsumei2', ans: 'こたえ', lines: ['こまったときは、ヒントを見てよい。', 'たしかめたいときは、答えを入れてみる。', 'えんぴつと紙があると、考えやすい。'] },
  { id: 'setsumei3', ans: 'ゆうき', lines: ['ゆっくり読んで、あわてない。', 'うまくいかなくても、気にしない。', 'きがついたら、答えを入れてみる。'] },
  { id: 'setsumei4', ans: 'あした', lines: ['あせらず、一つずつ進める。', 'しらべたいときは、手帳を開く。', 'たまには、休んでもよい。'] }
];
const usable = w => SP.filter(s => s.ans === w);
export default {
  id: 'setsumei', name: '遊び方の説明', tier: 'small',
  ok: w => usable(w).length > 0,
  gen(ans, R) { const c = usable(ans); return c.length ? { id: R.pick(c).id } : null; },
  solve: d => { const s = SP.find(x => x.id === d.id); return s ? [[...s.lines.map(l => [...l][0])].join('')] : []; },
  hints: () => ['遊び方の説明文だ。ふだんは読み飛ばすけれど、答えはここにある。', '1つずつの文の、はじめの字を見る。', '各文の最初の字を、上から順に読む。'],
  view: (d, h) => { const s = SP.find(x => x.id === d.id); return wrap('setsumei', `<div style="border:1.5px solid var(--ink);border-radius:8px;padding:8px 12px;background:var(--box)"><b>【この手帳の遊び方】</b><ul style="margin:6px 0 0;padding-left:1.2em;line-height:1.9;font-family:'Zen Old Mincho',serif">${s.lines.map(l => `<li>${h.esc(l)}</li>`).join('')}</ul></div>
    <div class="cap" style="margin-top:4px">ふだんは読み飛ばす説明。この謎の答えは、ここに隠れている。</div><div class="cap">答えの字は、この説明文の書き方の中に、順番どおりかくれている。</div><div class="cells" style="display:flex;gap:4px">${[...s.ans].map(() => '<span class="cell"></span>').join('')}</div>`); }
};
