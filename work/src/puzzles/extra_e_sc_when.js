// 一枚絵の探索（時刻の条件）：今の時刻で、どの棚の字を読むかが決まる
import { okLen, pool, badge, wrap, rule, note, decoy } from './extra_e_util.js';
const SHELF = ['上のたな', '中のたな', '下のたな'];
const zone = hh => (hh < 12 ? 0 : hh < 18 ? 1 : 2);
export default {
  id: 'e_sc_when', name: '時刻で決まる棚', tier: 'small', lv: 1, ok: okLen(2, 4),
  gen(ans, R, ctx) {
    const { K } = ctx, A = K.chars(ans), P = R.shuffle(pool(ctx));
    const hh = R.int(6, 23), mm = R.int(0, 59), z = zone(hh);
    let pi = 0;
    const shelves = [0, 1, 2].map(si => {
      const cols = R.shuffle([0, 1, 2, 3, 4]).slice(0, A.length).sort((a, b) => a - b);
      return cols.map((col, k) => ({ e: P[pi++].e, col, c: si === z ? A[k] : decoy(R, K) }));
    });
    return { hh, mm, shelves };
  },
  solve(d) {
    const s = d.shelves[zone(d.hh)]; if (!s) return [];
    return [s.slice().sort((a, b) => a.col - b.col).map(i => i.c).join('')];
  },
  hints: (d, ans) => ['今の時刻が書いてある。時刻によって読む棚が変わる。', '時刻を、決まりの表にあてはめて棚を選ぶ。', `選んだ棚の字を、左から右へ。最初の字は「${[...ans][0]}」。`],
  view: (d, h) => wrap(`<div style="text-align:center;font-size:22px;line-height:30px;${'font-family:"Zen Old Mincho",serif;'}">🕘 いま <b>${d.hh}:${String(d.mm).padStart(2, '0')}</b></div>` +
    rule('12時より前なら<b>上</b>、12時〜17時台なら<b>中</b>、18時からは<b>下</b>のたなの字を、左から右に読む') +
    d.shelves.map((s, si) => `<div style="position:relative;height:44px;margin:3px 0;border-bottom:4px solid var(--line,#999);background:var(--soft);border-radius:6px 6px 0 0"><span style="position:absolute;left:3px;top:0;font-size:10px;color:var(--sub,#666)">${SHELF[si]}</span>${s.map(i => `<div style="position:absolute;left:${i.col * 60 + 8}px;top:2px;width:54px;display:flex;flex-direction:column;align-items:center"><span style="font-size:22px;line-height:24px">${h.esc(i.e)}</span>${badge(h.esc(i.c), 16)}</div>`).join('')}</div>`).join(''))
};
