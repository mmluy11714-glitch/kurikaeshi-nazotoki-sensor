// 天秤：字のおもりの重さくらべ。軽い順に並べる
import { TOYS } from '../ui/toy.js';
// 天秤の行を押すと、重い方の皿が下がる（くらべの結果は、もともとの文と同じ。答えの判定には使わない）
TOYS.tenbin_weigh = el => { const on = el.classList.toggle('weigh'); el.setAttribute('aria-pressed', on ? 'true' : 'false'); };
export default {
  id: 'tenbin', name: '天秤', tier: 'small',
  ok: (w, { K }) => K.chars(w).length >= 3 && new Set(K.chars(w)).size === K.chars(w).length, // 2字だと1つのくらべに答えがそのまま出るので3字から
  gen(ans, R, { K }) { const a = K.chars(ans); let cmp; for (let t = 0; t < 20; t++) { cmp = R.shuffle(a.slice(1).map((c, i) => R() < 0.5 ? [c, a[i]] : [a[i], c, 'lt'])); if ([...new Set(cmp.flatMap(x => [x[0], x[1]]))].join('') !== ans) break; } return { cmp }; },
  solve(d) {
    const g = {}; const nodes = new Set();
    d.cmp.forEach(([x, y, lt]) => { const [light, heavy] = lt ? [x, y] : [y, x]; nodes.add(light); nodes.add(heavy); (g[light] = g[light] || []).push(heavy); });
    const indeg = {}; nodes.forEach(n => { indeg[n] = 0; }); Object.values(g).flat().forEach(n => indeg[n]++);
    const out = []; let q = [...nodes].filter(n => !indeg[n]);
    while (q.length) { if (q.length > 1) return []; const n = q.shift(); out.push(n); (g[n] || []).forEach(m => { if (!--indeg[m]) q.push(m); }); }
    return [out.join('')];
  },
  hints: () => ['天秤は、重い方が下がる。', 'くらべを組み合わせると、一番軽い字から一番重い字まで、1本の順番になる。', '軽い順に読む。'],
  view: (d, h) => {
    // 天秤の絵：重い方の皿が下がっている。傾きがそのまま手がかり（字は、皿の上のおもり）
    // 天秤の絵（assets/art/puzzle）：重い方の皿が下がっている。字は皿にのせたおもり札
    const scale = ([x, y, lt]) => {
      const heavyLeft = !lt, pos = heavyLeft ? [[16, 71], [83, 55]] : [[17, 55], [84, 71]];
      const tag = (ch, [px, py]) => `<span class="tbtag" style="left:${px}%;top:${py}%">${h.esc(ch)}</span>`;
      return `<div class="tbsc" role="img" aria-label="天秤：「${h.esc(x)}」は「${h.esc(y)}」より${lt ? '軽い' : '重い'}"><img src="assets/art/puzzle/${heavyLeft ? 'scale_l' : 'scale_r'}.webp" alt="" width="360" height="359">${tag(x, pos[0])}${tag(y, pos[1])}</div>`;
    };
    return `<p class="rule">3つの字を、軽い順に並べて読む。天秤は、重い方の皿が下がっている。</p><div class="pairs">${d.cmp.map((c, i) => h.share(i) ? `<div class="tbrow">${scale(c)}</div>` : '<div class="small">（ほかの人の画面）</div>').join('')}</div>`;
  }
};
