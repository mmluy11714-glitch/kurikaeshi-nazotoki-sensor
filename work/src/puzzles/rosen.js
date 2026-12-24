// 路線図：「線の色＋駅の番号」で駅をさがし、駅の字を読む
import { okLen } from './_util.js';
const LINES = [['赤', '#d0453a'], ['青', '#3a6fd0'], ['緑', '#3a9a5b'], ['黄', '#c9a000']];
export default {
  id: 'rosen', name: '路線図', tier: 'small', ok: okLen(3, 5),
  gen(ans, R, { K }) {
    const grid = LINES.map(() => R.shuffle(K.G).slice(0, 6));
    const q = K.chars(ans).map(c => { const l = R.int(0, 3), s = R.int(0, 5); grid[l][s] = c; return [l, s]; });
    // 同じ駅に別の字を置き直したときに先の答えが消えないよう、最後に確かめる
    const d = { grid, q }; return this.solve(d)[0] === ans ? d : null;
  },
  solve: d => [d.q.map(([l, s]) => d.grid[l][s]).join('')],
  hints: () => ['指定の1つを選んで、その色の線を左から数えてみる。', '駅の番号は、線の左のはしから数える。', '駅の字を、上から順に読む。'],
  view: (d, h) => `${h.share(0) ? `<div class="rosen">${d.grid.map((st, l) => `<div class="ln" style="--c:${LINES[l][1]}"><b>${LINES[l][0]}</b>${st.map((c, i) => `<span><small>${i + 1}</small>${h.esc(c)}</span>`).join('')}</div>`).join('')}</div>` : h.other()}<p class="small">下の駅の字を、並んだ順に読む。（「赤3」は赤い線の3番目の駅）</p><div class="tiles">${d.q.map(([l, s]) => `<span class="tile wide">${LINES[l][0]}${s + 1}</span>`).join('')}</div>`
};
