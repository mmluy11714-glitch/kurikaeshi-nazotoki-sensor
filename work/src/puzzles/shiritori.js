// しりとり穴埋め：絵 → □□□ → 絵。前の絵の最後の字で始まり、次の絵の最初の字で終わる言葉
import { namesOf } from './hiroi_moji.js';
const okEnd = y => !/[んーっゃゅょぁぃぅぇぉ]$/.test(y);
const cands = (dict, a, b, len, tag) => dict.full.filter(e => e.len === len && e.kana[0] === a && [...e.kana].pop() === b && e.tags[0] === tag).map(e => e.kana);
export default {
  id: 'shiritori', name: 'しりとり穴埋め', tier: 'small', knowledge: false,
  ok: (w, { K }) => K.chars(w).length >= 2 && K.chars(w).length <= 5 && !w.endsWith('ん'),
  gen(ans, R, { K, dict }) {
    const a = K.chars(ans), N = namesOf(dict), tag = dict.tag.get(ans);
    const prev = R.shuffle(N.filter(n => okEnd(n.yomi) && [...n.yomi].pop() === a[0] && n.yomi !== ans));
    const next = R.shuffle(N.filter(n => [...n.yomi][0] === a[a.length - 1] && n.yomi !== ans));
    if (!prev.length || !next.length || !tag) return null;
    const d = { prev: { emoji: prev[0].emoji, len: prev[0].len }, next: { emoji: next[0].emoji, len: next[0].len }, len: a.length, tag };
    return this.solve(d, { K, dict })[0] === ans && this.solve(d, { K, dict }).length === 1 ? d : null;
  },
  solve(d, { dict }) {
    const p = dict.emojiList.filter(e => e.emoji === d.prev.emoji).flatMap(e => e.yomi).filter(y => [...y].length === d.prev.len);
    const n = dict.emojiList.filter(e => e.emoji === d.next.emoji).flatMap(e => e.yomi).filter(y => [...y].length === d.next.len);
    if (p.length !== 1 || n.length !== 1) return [];
    return cands(dict, [...p[0]].pop(), [...n[0]][0], d.len, d.tag);
  },
  hints: (d, ans) => ['絵の名前をマスの数で読んでみよう。しりとりでつながっている。', `前の絵の最後の字で始まり、次の絵の最初の字で終わる【${d.tag}】の言葉。`, `答えは「${[...ans][0]}」で始まる。`],
  view(d, h) {
    const box = n => `<span class="cells">${[...Array(n).keys()].map(() => '<span class="cell"></span>').join('')}</span>`;
    return `<div class="chain"><div class="pick-row"><span class="big-emoji">${d.prev.emoji}</span>${box(d.prev.len)}</div><div class="arrow">↓</div>
      <div class="pick-row"><span class="q">？</span>${box(d.len)}${h.share(0) ? `<span class="small">【${h.esc(d.tag)}】</span>` : ''}</div><div class="arrow">↓</div>
      <div class="pick-row"><span class="big-emoji">${d.next.emoji}</span>${box(d.next.len)}</div></div>`;
  }
};
