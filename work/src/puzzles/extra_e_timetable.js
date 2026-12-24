// 時刻表の次の便：今の時刻の次に出る便から順に、行き先札の字を読む（バス・ロープウェイ・汽船・トロッコ…）
import { okLen, wrap, rule, badge, decoy } from './extra_e_util.js';
const TT = ['バス', 'ロープウェイ', '汽船', 'トロッコ', '観覧車の乗り場', '連絡船'];
const hm = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
export default {
  id: 'e_timetable', name: '時刻表の次の便', tier: 'small', lv: 1, ok: okLen(2, 4),
  gen(ans, R, { K }) {
    const A = K.chars(ans), n = A.length;
    const deps = []; let t = R.int(7, 10) * 60 + R.int(0, 30);
    for (let i = 0; i < 8; i++) { deps.push({ m: t, c: '' }); t += R.int(14, 45); }
    const s = R.int(1, 8 - n);
    deps.forEach((x, i) => { x.c = i >= s && i < s + n ? A[i - s] : decoy(R, K); });
    const now = deps[s - 1].m + R.int(1, deps[s].m - deps[s - 1].m - 2);
    return { name: R.pick(TT), n, now, deps };
  },
  solve(d) {
    const nx = d.deps.filter(x => x.m > d.now).slice(0, d.n);
    return nx.length === d.n ? [nx.map(x => x.c).join('')] : [];
  },
  hints: (d, ans) => ['今の時刻より後に出る便だけが対象。', `次に出る便から数えて${d.n}本分の行き先札を読む。`, `次の便の字は「${[...ans][0]}」。`],
  view: (d, h) => wrap(`<div style="text-align:center;font-size:13px;color:var(--sub,#666)">${h.esc(d.name)}の時刻表</div><div style="text-align:center;font-size:22px;line-height:30px;font-family:'Zen Old Mincho',serif">いま <b>${hm(d.now)}</b></div>` +
    `<div style="display:grid;grid-template-columns:repeat(2,150px);grid-auto-flow:column;grid-template-rows:repeat(4,34px);gap:2px 10px;justify-content:center;margin:6px 0">${d.deps.map(x => `<div style="display:flex;align-items:center;justify-content:space-between;border-bottom:1px dotted var(--line,#999);font-size:17px;font-family:'Zen Old Mincho',serif"><span>${hm(x.m)}</span><span class="small">行き先札</span>${badge(h.esc(x.c), 24)}</div>`).join('')}</div>` +
    rule(`いまの次に出る便から、<b>${d.n}本分</b>の字を、時刻の早い順に読む`))
};
