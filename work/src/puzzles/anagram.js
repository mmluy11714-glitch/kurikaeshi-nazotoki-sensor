// 並べ替え
import { TOYS } from '../ui/toy.js';
// タイルを押すと、下の列に押した順に並ぶ。下の列のタイルを押すと、上の元の位置へ戻る（紙の代わり。正誤は出さない）
TOYS.anagram_pick = el => {
  const w = el.closest('.anaw'), top = w.querySelector('.ana-top'), lane = w.querySelector('.ana-lane');
  if (el.parentElement === lane) { const next = [...top.children].find(k => +k.dataset.o > +el.dataset.o); top.insertBefore(el, next || null); }
  else lane.appendChild(el);
};
export default {
  id: 'anagram', name: '並べ替え', tier: 'small',
  ok: (w, { K, dict }) => dict.has(w) && K.chars(w).length >= 3 && K.chars(w).length <= 5 && dict.anaCount(w) === 1 && new Set(K.chars(w)).size > 1,
  gen(ans, R, { K, dict }) {
    let t; do { t = R.shuffle(K.chars(ans)).join(''); } while (t === ans || t === [...ans].reverse().join(''));
    return { tiles: [...t], tag: dict.tag.get(ans) };
  },
  solve(d, { K, dict }) { const k = d.tiles.slice().sort().join(''); return dict.full.filter(e => e.tags[0] === d.tag && K.sortKey(e.kana) === k).map(e => e.kana); },
  hints: (d, ans) => { const a = [...ans]; return [
    `文字を並べ替えると「${d.tag}」の仲間の言葉になる。`,
    `${a.length}文字の言葉。最初の文字は「${a[0]}」。`,
    `「${a.slice(0, a.length - 1).join('')}」まで分かれば、残りは1文字。`]; },
  view: (d, h) => `<div class="anaw"><style>.anaw .tilt{width:44px;height:44px;min-width:44px;min-height:44px;font:inherit;color:inherit;cursor:pointer}.anaw .ana-lane{min-height:52px;margin-top:8px;padding:4px;border:1.5px dashed var(--acc,#888);border-radius:10px;display:flex;flex-wrap:wrap;gap:4px;justify-content:center}</style>${h.share(0) ? `<p class="q">【${h.esc(d.tag)}】の言葉を、タイルの字を並べ替えて答えよ</p>` : h.other()}
    <div class="tiles ana-top">${d.tiles.map((c, i) => `<button type="button" class="tile tilt" data-toy="anagram_pick" data-o="${i}">${h.esc(c)}</button>`).join('')}</div>
    <p class="small">タイルを押すと下の列に並ぶ。下の列のタイルを押すと上へ戻る</p><div class="ana-lane"></div></div>`
};
