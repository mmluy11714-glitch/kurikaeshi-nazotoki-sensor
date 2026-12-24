// 色まぜ：光の色を重ねるとできる色の字を読む（重ね方は見本で示す）
import { okLen } from './_util.js';
const MIX = { 'R+G': 'Y', 'R+B': 'M', 'G+B': 'C', 'R+G+B': 'W' };
const NAME = { R: '赤', G: '緑', B: '青', Y: '黄', M: '紫', C: '水色', W: '白' };
const COL = { R: '#e33', G: '#2b2', B: '#36f', Y: '#ee2', M: '#d3d', C: '#3dd', W: '#fff' };
export default {
  id: 'konshoku', name: '色まぜ', tier: 'small', ok: okLen(3, 4),
  gen(ans, R, { K }) {
    const A = K.chars(ans); const keys = Object.keys(MIX); const out = ['Y', 'M', 'C', 'W'];
    const table = {}; out.forEach(o => { table[o] = R.pick(K.G); });
    const q = A.map(c => { const o = R.pick(out.filter(x => !Object.values(table).includes(c) || table[x] === c)); table[o] = c; return keys.find(k => MIX[k] === o); });
    const d = { table, q }; return this.solve(d)[0] === ans ? d : null;
  },
  solve: d => [d.q.map(k => d.table[MIX[k]]).join('')],
  hints: () => ['左の見本は、光の色を重ねたときの色。', '赤＋緑＝黄、赤＋青＝紫、緑＋青＝水色、3つ全部で白。', 'できた色を、下の色と字の表で字にする。'],
  view: (d, h) => `<div class="pairs">${d.q.map(k => `<div>${k.split('+').map(c => `<i class="cdot" style="background:${COL[c]}"></i>${NAME[c]}`).join(' ＋ ')} ＝ ？</div>`).join('')}</div>${h.share(0) ? `<div class="chips">${Object.entries(d.table).map(([o, c]) => `<span class="chip sm"><i class="cdot" style="background:${COL[o]}"></i>${NAME[o]}＝${h.esc(c)}</span>`).join('')}</div><p class="small">見本：赤＋緑＝黄</p>` : h.other()}<p class="rule">光の色を重ねてできる色の字を、上の行から順に読む</p>`
};
