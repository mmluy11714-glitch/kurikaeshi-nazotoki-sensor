// テーマしばり：ばらばらの字を並べ替えると、テーマに合う言葉が1つだけできる
import { okLen } from './_util.js';
export default {
  id: 'theme', name: 'テーマしばり', tier: 'small',
  ok: (w, ctx) => okLen(3, 5)(w, ctx) && !!ctx.dict.tag.get(w),
  gen(ans, R, { K, dict }) { const tag = dict.tag.get(ans); const d = { tiles: R.shuffle(K.chars(ans)), tag }; if (d.tiles.join('') === ans) d.tiles.reverse(); const s = this.solve(d, { K, dict }); return s.length === 1 && s[0] === ans ? d : null; },
  solve: (d, { K, dict }) => dict.full.filter(e => dict.tag.get(e.kana) === d.tag && K.sortKey(e.kana) === K.sortKey(d.tiles.join(''))).map(e => e.kana),
  hints: d => [`テーマは「${d.tag}」。`, '字を全部使って並べ替える。', 'テーマに合う言葉は1つだけ。'],
  view: (d, h) => `<p class="q">【${h.esc(d.tag)}】</p><p class="small">字を全部使って並べ替え、テーマに合う言葉を作る。</p><div class="tiles">${d.tiles.map(c => `<span class="tile tilt">${h.esc(c)}</span>`).join('')}</div>`
};
