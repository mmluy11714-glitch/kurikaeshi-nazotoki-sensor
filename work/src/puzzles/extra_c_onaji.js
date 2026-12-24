// 同じもの探し（No168）：各段の4枚から、図（形と色の並び）も字も完全に同じ2枚を探し、その字を段の順に読む
import { wrap } from './extra_c_lib.js';
import { TOYS } from '../ui/toy.js';
// 札を押すと薄くなる（印をつける。紙の代わり）。もう一度押すと戻る
TOYS.onaji_mark = el => { const on = el.getAttribute('aria-pressed') !== 'true'; el.setAttribute('aria-pressed', on ? 'true' : 'false'); el.style.opacity = on ? '.35' : ''; };
const SH = ['▲', '●', '■', '◆', '★'], CO = ['#c0392b', '#2471a3', '#229954', '#b9770e'];
const key = f => f.map(x => x.join('')).join('|');
export default {
  id: 'onaji', name: '同じもの探し', tier: 'small',
  ok: (w, { K }) => K.chars(w).length >= 2 && K.chars(w).length <= 5,
  gen(ans, R, { K }) {
    const rows = K.chars(ans).map(c => {
      const f = [0, 1, 2].map(() => [R.int(0, 4), R.int(0, 3)]);
      const vary = () => { const g = f.map(x => x.slice()); const i = R.int(0, 2); if (R() < 0.5) g[i][0] = (g[i][0] + R.int(1, 4)) % 5; else g[i][1] = (g[i][1] + R.int(1, 3)) % 4; return g; };
      const v1 = vary(); let v2 = vary(); for (let t = 0; t < 30 && key(v2) === key(v1); t++) v2 = vary();
      if (key(v1) === key(v2)) return null;
      const other = R.pick(K.G.filter(x => x !== c));
      return R.shuffle([{ f, k: c }, { f, k: c }, { f: v1, k: c }, { f: v2, k: other }]);
    });
    return rows.some(r => !r) ? null : { rows };
  },
  solve(d) {
    const out = [];
    for (const row of d.rows) {
      const pr = []; for (let i = 0; i < row.length; i++) for (let j = i + 1; j < row.length; j++) if (key(row[i].f) === key(row[j].f)) pr.push([i, j]);
      if (pr.length !== 1 || row[pr[0][0]].k !== row[pr[0][1]].k) return [];
      out.push(row[pr[0][0]].k);
    }
    return [out.join('')];
  },
  hints: (d, ans) => ['各段に4枚ずつ。図が完全に同じ2枚が、段ごとに1組ある。', '形と色の並びを、1つずつ見比べる。字だけ同じ札や、1か所だけ違う札にまどわされない。', `1段目の組の字は「${[...ans][0]}」。`],
  view: (d, h) => wrap('onaji', '<div class="cap" style="font-size:13px;color:var(--ink)">各段の4枚から、図（形と色の並び）が完全に同じ2枚を探す。その2枚の字を、段の上から順に読む。</div><div class="cap">札を押すと薄くなる（印。もう一度押すと戻る）。</div>' + d.rows.map((row, i) => !h.share(i) ? '<div class="cap">（この段は、ほかの人の画面）</div>'
    : `<div class="row" style="flex-wrap:nowrap;margin-bottom:3px">${row.map(c => `<button type="button" data-toy="onaji_mark" aria-pressed="false" style="width:62px;min-height:44px;height:44px;border:1.5px solid var(--ink);border-radius:6px;background:var(--box);display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.1;padding:0;color:inherit;font:inherit;cursor:pointer"><span style="font-size:14px;letter-spacing:1px">${c.f.map(([s, k]) => `<span style="color:${CO[k]}">${SH[s]}</span>`).join('')}</span><b style="font-size:15px;font-family:'Zen Old Mincho',serif">${h.esc(c.k)}</b></button>`).join('')}</div>`).join(''))
};
