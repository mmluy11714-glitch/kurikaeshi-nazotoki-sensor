// 振る（No180）：振ると、重い字ほど左へ集まる。スマホは振る、PCやセンサーなしは「振る」ボタン（またはスペースキー）で同じ
import { wrap } from './extra_c_lib.js';
export default {
  id: 'furu', name: '振って並べる', tier: 'small',
  ok: (w, { K }) => K.chars(w).length >= 2 && K.chars(w).length <= 5,
  gen(ans, R, { K }) {
    const A = K.chars(ans), w = R.shuffle([1, 2, 3, 4, 5]).slice(0, A.length);
    const sortedW = w.slice().sort((a, b) => b - a), tiles = A.map((c, i) => ({ c, w: sortedW[i] }));
    return { tiles: R.shuffle(tiles) };
  },
  solve(d) { const s = d.tiles.slice().sort((a, b) => b.w - a.w); return new Set(s.map(x => x.w)).size === s.length ? [s.map(x => x.c).join('')] : []; },
  hints: () => ['字の下に●がついている。●の数は「重さ」。', 'ふると、重い字（●が多い）ほど左に集まる。ボタンで振ってもよい。', '振った後の並びを、左から読む。'],
  view: (d, h) => wrap('furu', `<div class="cap">重い字（●が多い）ほど、振ると左へ集まる</div>
    <div class="tiles" style="margin:6px 0">${d.tiles.map((t, i) => `<div class="t" data-w="${t.w}" data-o="${i}">${h.esc(t.c)}<small>${'●'.repeat(t.w)}</small></div>`).join('')}</div>
    <div class="row"><button class="pri" onclick="XC.shake(this)">📳 振る</button><button onclick="XC.unshake(this)" style="font-size:12px">もとにもどす</button></div><div class="cap">スマホは本当に振ってもよい。ボタンでも同じ。</div>`)
};
