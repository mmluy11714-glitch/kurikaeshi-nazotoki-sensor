// 展開図：組み立てると立方体になる。指定の面の反対側の面の字を読む
import { okLen } from './_util.js';
// 十字の展開図：0上 1左 2前 3右 4後 5下（向かい合う面：0-5、1-3、2-4）
const OPP = [5, 3, 4, 1, 2, 0];
import { TOYS } from '../ui/toy.js';
// 組み立てた箱の面の向き（0上 1左 2前 3右 4後 5下）。箱の大きさの半分（43px）だけ外へ出す
const FACE = ['rotateX(90deg) translateZ(43px)', 'rotateY(-90deg) translateZ(43px)', 'translateZ(43px)', 'rotateY(90deg) translateZ(43px)', 'rotateY(180deg) translateZ(43px)', 'rotateX(-90deg) translateZ(43px)'];
// 箱のボタン：上下左右に90度ずつ回す（向きを変えて見るだけ。答えの判定には使わない）
TOYS.tenkai_turn = el => {
  const c = el.closest('.tkbox') && el.closest('.tkbox').querySelector('.tkc'); if (!c) return;
  let rx = +c.dataset.rx || 0, ry = +c.dataset.ry || 0; const dir = el.dataset.dir;
  if (dir === 'l') ry -= 90; if (dir === 'r') ry += 90; if (dir === 'u') rx -= 90; if (dir === 'd') rx += 90;
  c.dataset.rx = rx; c.dataset.ry = ry; c.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
};
export default {
  id: 'tenkai', name: '展開図', tier: 'small', ok: okLen(3, 5),
  gen(ans, R, { K }) {
    const A = K.chars(ans); const faces = R.shuffle(K.G).slice(0, 6); const q = [];
    for (const c of A) { if (!faces.includes(c)) { const k = R.shuffle([0, 1, 2, 3, 4, 5]).find(i => !A.includes(faces[i]) && !q.some(j => j === i || OPP[j] === i)); if (k === undefined) return null; faces[k] = c; } const i = faces.indexOf(c); q.push(OPP[i]); }
    const d = { faces, q }; return this.solve(d)[0] === ans ? d : null;
  },
  solve: d => [d.q.map(i => d.faces[OPP[i]]).join('')],
  hints: () => ['紙を折って箱にすると、向かい合う面が決まる。', '十字の形では、1つおいたとなり同士が向かい合う（たてに並んだ面なら、上から1番目と3番目など）。', '書いてある字の、向かい側の面の字を順に読む。'],
  view: (d, h) => `<style>.tkv{perspective:420px;height:150px;display:flex;align-items:center;justify-content:center;margin:4px 0}.tkc{position:relative;width:86px;height:86px;transform-style:preserve-3d;transition:transform .35s}.tkf{position:absolute;inset:0;display:grid;place-items:center;border:1.5px solid var(--ink);background:var(--box);color:var(--ink);font-size:30px;font-family:"Zen Old Mincho",serif;backface-visibility:hidden}.tkbtns{display:flex;gap:6px;justify-content:center}.tkbtns button{min-width:48px;min-height:44px;border:1.5px solid var(--ink);border-radius:10px;background:var(--box);color:var(--ink);font-size:18px;cursor:pointer}</style><p class="rule">向かい合う面の字を、並んだ順に読む。</p><div class="net">${[[-1, 0, -1], [1, 2, 3], [-1, 5, -1], [-1, 4, -1]].map(row => row.map(i => `<span class="${i < 0 ? 'nf' : ''}">${i < 0 ? '' : h.esc(d.faces[i])}</span>`).join('')).join('')}</div><div class="tkbox"><p class="rule">下の箱は、ボタンで回して向きを変えられる（組み立てた箱で、向かい側を確かめる）。</p><div class="tkv"><div class="tkc" data-rx="0" data-ry="0" style="transform:rotateX(0deg) rotateY(0deg)">${FACE.map((tf, i) => `<span class="tkf" style="transform:${tf}">${h.esc(d.faces[i])}</span>`).join('')}</div></div><div class="tkbtns"><button type="button" data-toy="tenkai_turn" data-dir="u" aria-label="上へ回す">↑</button><button type="button" data-toy="tenkai_turn" data-dir="l" aria-label="左へ回す">←</button><button type="button" data-toy="tenkai_turn" data-dir="r" aria-label="右へ回す">→</button><button type="button" data-toy="tenkai_turn" data-dir="d" aria-label="下へ回す">↓</button></div></div><div class="tiles">${d.q.map(i => `<span class="tile wide">${h.esc(d.faces[i])}の向かい</span>`).join('')}</div>`
};
