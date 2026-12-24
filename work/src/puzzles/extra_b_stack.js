// 積み重ねの順：重なった紙の上下を見分け、いちばん下の紙から順に、角の字を読む
import { TOYS } from '../ui/toy.js';
const W = 310, H = 176;
const ov = (a, b) => Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > 18 && Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) > 18;
const hit = (a, x, y, s) => a.x < x + s && a.x + a.w > x && a.y < y + s && a.y + a.h > y;
export default {
  id: 'stack', name: '積み重ねの順', tier: 'small',
  ok: (w, { K }) => K.chars(w).length >= 3 && K.chars(w).length <= 5,
  gen(ans, R, { K }) {
    const A = K.chars(ans);
    for (let t = 0; t < 1500; t++) {
      const ps = A.map((c, i) => { const w = R.int(80, 130), h = R.int(56, 90); return { x: R.int(0, W - w), y: R.int(0, H - h), w, h, z: i + 1, c }; });
      let ok = true; for (let i = 0; i + 1 < ps.length && ok; i++) if (!ov(ps[i], ps[i + 1])) ok = false;
      if (!ok) continue;
      // 角の字（左上24×24）は、上の紙におおわれない
      for (const p of ps) if (ps.some(q => q.z > p.z && hit(q, p.x, p.y, 24))) ok = false;
      if (!ok) continue;
      // 位置の順（左上から右下・上から下・左から右）に目で追うだけで答えになる置き方は使わない
      if ([p => p.x + p.y, p => p.y, p => p.x, p => p.y * 1000 + p.x].some(f => ps.slice().sort((a, b) => f(a) - f(b)).map(p => p.c).join('') === A.join(''))) continue;
      // 上下が見た目でわかるには、重なる紙が必要。つながり（i, i+1）だけでなく、全体がひとつの鎖になること
      const d = { papers: ps.map(p => ({ ...p, hue: R.int(0, 359) })) };
      const s = this.solve(d); if (s.length === 1 && s[0] === ans) return d;
    }
    return null;
  },
  solve(d) { return [d.papers.slice().sort((a, b) => a.z - b.z).map(p => p.c).join('')]; },
  hints: () => ['紙が重なっている所では、上の紙が下の紙を隠している。', '重なった2枚のうち、どちらの縁が途切れているかで上下がわかる。', '一番下の紙から順に、紙の左上の字を読む。'],
  view: (d, h) => `<style>.stk-p.see{opacity:.45}</style><div style="font-size:12px;text-align:center;margin:4px 0">いちばん下の紙から順に、左上の字を読む。紙を押すと透けて、下の紙の縁が見える（もう一度押すと戻る）</div><div data-toybox style="position:relative;width:${W}px;height:${H}px;margin:0 auto;border:1px dashed var(--line,#888);max-width:100%">${d.papers.map(p => `<div class="stk-p" data-toy="stack_see" role="button" tabindex="0" aria-label="紙を透かす" style="position:absolute;left:${p.x}px;top:${p.y}px;width:${p.w}px;height:${p.h}px;z-index:${p.z};background:hsl(${p.hue},70%,82%);border:2px solid hsl(${p.hue},50%,35%);box-sizing:border-box;color:#222;font-weight:700;font-size:16px;padding:1px 4px;cursor:pointer">${h.esc(p.c)}</div>`).join('')}</div>`
};
// 紙を押すと、紙を透かして下の縁を見られる（上下は変えない）
TOYS.stack_see = el => { const on = el.classList.toggle('see'); el.setAttribute('aria-pressed', on ? 'true' : 'false'); };
