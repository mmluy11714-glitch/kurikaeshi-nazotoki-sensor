import { TOYS } from '../ui/toy.js';
import { okLen } from './_util.js';
// 水路の弁（担当h）：弁は、←か→のどちらかへ水を送る。上の段から弁を通り、◎の出口へ水を導く。
// ◎へつながる道にある弁の字を、上の段から順に読む。道はひとつだけなので答えは1つに決まる。
const POOL = c => c.slice(0, 45);
const first = (ans, n) => `答えは「${[...ans][0]}」で始まる${n}文字。`;

// 弁の向き（dirOf(n)：0＝←（左の管）、1＝→（右の管））から、各の節（弁の番号 n・出口は N+i）に水が届くか
// 節番号は二分木の並び（根＝1、子＝2n と 2n+1）
function wetOf(dirOf, D) {
  const N = 2 ** D, w = { 1: true };
  for (let n = 2; n < 2 * N; n++) w[n] = !!w[n >> 1] && dirOf(n >> 1) === (n & 1);
  return w;
}

const valve = {
  id: 'valve', name: '水路の弁', tier: 'small', lv: 2, ok: okLen(2, 3),
  // 逆に作る：出口（◎）を決めて、そこへつながる道の弁に答えの字を置く。道以外の弁の字はにせ物
  gen(ans, R, { K }) {
    const a = K.chars(ans), D = a.length, N = 2 ** D;
    const T = N + R.int(0, N - 1);
    const path = []; for (let l = 0; l < D; l++) path.push(T >> (D - l));
    const dec = R.shuffle(POOL(K.G).filter(c => !a.includes(c)));
    const ch = {}; let k = 0;
    for (let n = 1; n < N; n++) ch[n] = path.includes(n) ? a[path.indexOf(n)] : dec[k++];
    const dir = {}; for (let n = 1; n < N; n++) dir[n] = R.int(0, 1);
    return { D, T, ch, dir };
  },
  // 数え上げ：◎へ水が届くすべての向きの組み合わせで、ずっと同じ向きの弁＝道の弁。上の段から順に字を読む
  solve(d) {
    const D = d.D, N = 2 ** D, V = N - 1;
    const forced = Array(V + 1).fill(null); let cnt = 0;
    for (let m = 0; m < 1 << V; m++) {
      const dirOf = n => (m >> (n - 1)) & 1;
      if (!wetOf(dirOf, D)[d.T]) continue;
      cnt++;
      for (let n = 1; n <= V; n++) {
        const v = dirOf(n);
        if (forced[n] === null) forced[n] = v; else if (forced[n] !== v) forced[n] = -1;
      }
    }
    if (!cnt) return [];
    const used = [];
    for (let n = 1; n <= V; n++) if (forced[n] !== null && forced[n] !== -1) used.push(n);
    used.sort((x, y) => Math.floor(Math.log2(x)) - Math.floor(Math.log2(y)));
    if (used.length !== D) return [];
    return [used.map(n => d.ch[n]).join('')];
  },
  hints: (d, ans) => ['弁は←か→のどちらかへ水を送る。送られなかった先へは、水は行かない。', '◎の出口から上へさかのぼり、水を送る向きになっている弁を探す。', first(ans, [...ans].length)],
  view: (d, h) => {
    const N = 2 ** d.D, w = wetOf(n => d.dir[n], d.D);
    let html = '';
    for (let l = 0; l < d.D; l++) {
      const span = N >> l, cnt = 1 << l;
      for (let j = 0; j < cnt; j++) {
        const n = cnt + j;
        html += `<button type="button" class="vl-v" data-toy="valve_turn" data-n="${n}" data-dir="${d.dir[n]}" data-wet="${w[n] ? 1 : 0}" aria-label="弁を切りかえる" style="grid-row:${l + 1};grid-column:${j * span + 1} / span ${span};min-height:44px;border:1.5px solid var(--ink);border-radius:8px;background:var(--box);cursor:pointer;color:inherit;font:inherit;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:2px"><strong>${h.esc(d.ch[n])}</strong><span>${d.dir[n] ? '→' : '←'}</span></button>`;
      }
    }
    for (let i = 0; i < N; i++) {
      const leaf = N + i, goal = leaf === d.T;
      html += `<div class="vl-o" data-leaf="${leaf}" data-wet="${w[leaf] ? 1 : 0}" style="grid-row:${d.D + 1};grid-column:${i + 1};text-align:center;font-size:13px;min-height:32px;border-radius:6px;border:1px dashed var(--line)">${goal ? '◎' : ''}${i + 1}</div>`;
    }
    return `<style>.vl-v[data-wet="1"]{background:#dbeeff;border-color:#2b7bd6}.vl-o[data-wet="1"]{background:#dbeeff}</style>`
      + `<div data-valves data-d="${d.D}" style="display:grid;grid-template-columns:repeat(${N},1fr);gap:4px;max-width:360px;margin:8px auto">${html}</div>`
      + `<p class="rule">水を◎の出口へ導く。弁を押すと、水の行く向き（←・→）が切りかわる。◎へつながる道にある弁の字を、上の段から順に読む（水が届いても、◎の道にない弁は読まない）</p>`;
  }
};

// 弁を押す：向きを切りかえ、水の届く所（青）を描き直す
TOYS.valve_turn = el => {
  const box = el.closest('[data-valves]'); if (!box) return;
  el.dataset.dir = el.dataset.dir === '1' ? '0' : '1';
  el.querySelector('span').textContent = el.dataset.dir === '1' ? '→' : '←';
  const D = +box.dataset.d;
  const dirOf = n => +box.querySelector(`.vl-v[data-n="${n}"]`).dataset.dir;
  const w = wetOf(dirOf, D);
  box.querySelectorAll('.vl-v').forEach(v => { v.dataset.wet = w[+v.dataset.n] ? '1' : '0'; });
  box.querySelectorAll('.vl-o').forEach(o => { o.dataset.wet = w[+o.dataset.leaf] ? '1' : '0'; });
};

export default valve;
