// 道具で見える字：ブラックライトを持つと、見えなかった番号が浮かぶ。番号の順に、同じ位置の字を読む
import { cs, gridHtml } from './extra_b_util.js';
const C = 5, Rw = 3, N = 15;
export default {
  id: 'tool', name: '道具で見える字', tier: 'small',
  ok: (w, { K }) => K.chars(w).length >= 3 && K.chars(w).length <= 5,
  gen(ans, R, { K }) {
    const A = K.chars(ans); const letters = Array(N).fill(null).map(() => R.pick(K.G)); const pos = R.shuffle([...Array(N).keys()]).slice(0, A.length);
    pos.forEach((p, i) => { letters[p] = A[i]; });
    const nums = Array(N).fill(0); pos.forEach((p, i) => { nums[p] = i + 1; });
    const d = { letters, nums }; const s = this.solve(d); return s.length === 1 && s[0] === ans ? d : null;
  },
  solve(d) { const o = d.nums.map((n, i) => [n, i]).filter(x => x[0] > 0).sort((a, b) => a[0] - b[0]); return [o.map(x => d.letters[x[1]]).join('')]; },
  hints: () => ['この壁には何か書かれているはず。ライトを使うと見え方が変わる。', 'ブラックライトを持つと、同じ位置のマスに番号が浮かぶ。', '番号の順に、元の表の同じ位置の字を読む。'],
  view: (d, h) => `<div class="cap" style="text-align:center;font-size:13px;color:var(--ink)">壁の字の中には、見えない番号が隠れている。番号の順に、同じ位置の字を読む。</div>${gridHtml(C, 36, d.letters.map(c => `<div style="${cs(36)}">${h.esc(c)}</div>`))}
    <details style="text-align:center"><summary style="list-style:none;cursor:pointer;min-height:44px;line-height:44px;font-size:15px;border:1px solid var(--line,#888);border-radius:8px;width:230px;margin:0 auto;user-select:none">🔦 ブラックライトを持つ</summary>${gridHtml(C, 36, d.nums.map(n => `<div style="${cs(36, 'background:#223;color:#9ef;font-weight:700;')}">${n || ''}</div>`))}</details>`
};
