// 正直者と嘘つき（総当たりで解が1通りか確かめる）
import { TOYS } from '../ui/toy.js';
// 人物の札を押すと「未定→正直者→嘘つき」と仮置きが変わる（紙の代わり。正誤は出さない）
const LG = ['未定', '正直者', '嘘つき'], LGC = ['var(--box,#fff)', '#d4efdf', '#f5b7b1'];
TOYS.logic_mark = el => { const s = ((+el.dataset.s || 0) + 1) % 3; el.dataset.s = s; el.textContent = LG[s]; el.style.background = LGC[s]; };
const PEOPLE = [['🦊', 'キツネ'], ['🐻', 'クマ'], ['🐰', 'ウサギ'], ['🐱', 'ネコ'], ['🐶', 'イヌ'], ['🐼', 'パンダ']];
function truth(s, as) {
  if (s.k === 'is') return as[s.t] === s.v;
  if (s.k === 'same') return as[s.a] === as[s.b];
  if (s.k === 'diff') return as[s.a] !== as[s.b];
  return as.filter(x => !x).length === s.m;
}
export function logicSolutions(n, stmts) {
  const sols = [];
  for (let mask = 0; mask < (1 << n); mask++) {
    const as = []; for (let i = 0; i < n; i++) as.push(!!(mask & (1 << i)));
    if (stmts.every(s => truth(s, as) === as[s.who])) sols.push(as);
  }
  return sols;
}
function text(s, nm) {
  if (s.k === 'is') return `${nm[s.t]}は${s.v ? '正直者' : '嘘つき'}だ。`;
  if (s.k === 'same') return `${nm[s.a]}と${nm[s.b]}は、正直者か嘘つきかが同じだ。`;
  if (s.k === 'diff') return `${nm[s.a]}と${nm[s.b]}は、正直者か嘘つきかが違う。`;
  return `この中に嘘つきはちょうど${s.m}人いる。`;
}
export default {
  id: 'logic', name: '正直者と嘘つき', tier: 'small',
  ok: (w, { K }) => K.chars(w).length >= 2 && K.chars(w).length <= 4,
  gen(ans, R, { K }) {
    const a = K.chars(ans), liars = R.int(1, 2), n = a.length + liars;
    const liarSet = new Set(R.shuffle([...Array(n).keys()]).slice(0, liars));
    const as = [...Array(n).keys()].map(i => !liarSet.has(i));
    const cards = []; let p = 0;
    for (let i = 0; i < n; i++) cards.push(as[i] ? a[p++] : R.pick(K.G.slice(0, 45)));
    const people = R.shuffle(PEOPLE).slice(0, n);
    for (let tries = 0; tries < 400; tries++) {
      const stmts = [];
      for (let i = 0; i < n; i++) {
        let s = null;
        for (let g = 0; g < 50; g++) {
          const others = [...Array(n).keys()].filter(j => j !== i);
          const kind = R.pick(['is', 'is', 'same', 'diff', 'count']);
          if (kind === 'is') s = { k: 'is', t: R.pick(others), v: R() < 0.5 };
          else if (kind === 'count') s = { k: 'count', m: R.int(0, Math.min(3, n)) };
          else { const [x, y] = R.shuffle(others); if (y === undefined) { s = null; continue; } s = { k: kind, a: x, b: y }; }
          s.who = i;
          if (truth(s, as) === as[i]) break;
          s = null;
        }
        if (!s) break;
        stmts.push(s);
      }
      if (stmts.length !== n) continue;
      if (logicSolutions(n, stmts).length === 1) {
        const nm = people.map(x => x[1]);
        return { people, cards, stmts, texts: stmts.map(s => text(s, nm)), liars, honest: as };
      }
    }
    return null;
  },
  solve: d => logicSolutions(d.cards.length, d.stmts).map(as => d.cards.filter((c, i) => as[i]).join('')),
  hints: d => [
    '正直者は本当のことだけ、嘘つきは嘘だけを言う。誰か一人を正直者と決めて、食い違わないか確かめよう。',
    `嘘つきは${d.liars}人。正直者の札を上から順に読む。`,
    `正直者は ${d.people.filter((p, i) => d.honest[i]).map(p => p[1]).join('・')}。`
  ],
  view: (d, h) => `<p class="q">嘘つきがまじっている。正直者の札の字を、左から順に読む。</p>
    <p class="small" style="margin:0 0 4px">人物の下のボタンで「正直者／嘘つき」を仮に決めて、言葉が食い違わないか確かめられる。</p>
    <div class="people">${d.people.map((x, i) => `<div class="person"><div><div class="face">${x[0]}</div><div class="nm">${h.esc(x[1])}</div><button type="button" data-toy="logic_mark" data-s="0" aria-label="${h.esc(x[1])}の立場を仮に決める" style="min-width:64px;min-height:44px;margin-top:3px;border:1px solid var(--line,#888);border-radius:8px;background:var(--box,#fff);color:inherit;font-size:13px;cursor:pointer">未定</button></div><div class="say"><span class="card1">${h.esc(d.cards[i])}</span>${h.share(i) ? h.esc(d.texts[i]) : '<span class="small">（ほかの人の画面）</span>'}</div></div>`).join('')}</div>`
};
