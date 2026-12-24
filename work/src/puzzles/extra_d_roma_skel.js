// No193 母音だけ・子音だけを残したローマ字から推測する（分類の手がかりで1語に絞る）
import { wrap } from './extra_d_util.js';
const CONS = ['', 'k', 's', 't', 'n', 'h', 'm'];
const parts = (c, K) => {
  const i = K.gi(c);
  if (i < 0 || i === 45) return null; // ん は母音が無いので使わない
  if (i < 35) return { c: CONS[Math.floor(i / 5)], v: 'aiueo'[i % 5] };
  if (i <= 37) return { c: 'y', v: ['a', 'u', 'o'][i - 35] };
  if (i < 43) return { c: 'r', v: 'aiueo'[i - 38] };
  return { c: 'w', v: i === 43 ? 'a' : 'o' };
};
const match = (w, d, K) => {
  const a = K.chars(w); if (a.length !== d.cells.length) return false;
  return a.every((ch, i) => { const p = parts(ch, K); if (!p) return false; const x = d.cells[i]; return x.m === 'c' ? p.c === x.s : p.v === x.s; });
};
export default {
  id: 'roma_skel', name: 'ローマ字の骨組み', tier: 'small',
  ok: (w, { K }) => { const a = K.chars(w); return a.length >= 3 && a.length <= 5 && a.every(c => parts(c, K)); },
  gen(ans, R, { K, dict }) {
    const A = K.chars(ans), tag = dict.tag.get(ans);
    for (let t = 0; t < 40; t++) {
      const cells = A.map(c => { const p = parts(c, K); const m = p.c === '' || R() < 0.5 ? 'v' : 'c'; return { m, s: m === 'v' ? p.v : p.c }; });
      if (cells.every(x => x.m === 'v') || cells.every(x => x.m === 'c')) continue;
      const d = { cells, tag };
      const s = this.solve(d, { dict, K });
      if (s.length === 1 && s[0] === ans) return d;
    }
    return null;
  },
  solve(d, { dict, K }) { const r = dict.full.filter(e => e.tags[0] === d.tag && match(e.kana, d, K)).map(e => e.kana); return r.length === 1 ? r : []; },
  hints: (d, ans) => ['母音（a i u e o）だけ、または子音（k s t…）だけが残っている。残っていない部分は＿で、そこに入る文字を推理する。', '決まり：し＝si、ち＝ti、つ＝tu、ふ＝hu。上の「分類」の言葉になるものだけを考える。', `最初の文字は「${[...ans][0]}」。`],
  view: (d, h) => wrap(`<div class="row"><span class="lbl">分類：</span><b>${h.esc(d.tag)}</b></div>
    <div class="row">${d.cells.map((x, i) => `<span class="t" style="width:52px;font-family:monospace;font-size:20px">${x.m === 'c' ? h.esc(x.s) + '＿' : '＿' + h.esc(x.s)}</span>`).join('')}</div>
    <p class="lbl">1文字＝子音＋母音。し＝si ち＝ti つ＝tu ふ＝hu を＝wo。ひらがなで答える。</p>`)
};
