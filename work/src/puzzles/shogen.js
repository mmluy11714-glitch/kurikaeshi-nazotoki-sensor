// 証言：4人のうち、うそをついているのは1人だけ。証言から犯人を決め、名前を答える
import { okLen } from './_util.js';
import { TOYS } from '../ui/toy.js';
// 証言の行を押すと「正直」→「うそ」→（何もなし）と仮に書ける（紙の代わり。正誤は出さない）
TOYS.shogen_mark = el => { const cur = el.dataset.mk || ''; const nxt = cur === '' ? 'ok' : cur === 'ok' ? 'ng' : ''; el.dataset.mk = nxt; el.setAttribute('aria-pressed', nxt ? 'true' : 'false'); el.querySelector('.mkl').textContent = nxt === 'ok' ? '正直' : nxt === 'ng' ? 'うそ' : ''; };
export default {
  id: 'shogen', name: '証言', tier: 'small', ok: okLen(3, 5),
  gen(ans, R, { K, dict }) {
    for (let t = 0; t < 80; t++) {
      const ppl = R.shuffle([ans].concat(R.shuffle(dict.list.filter(e => e.kana !== ans && e.len >= 2)).slice(0, 3).map(e => e.kana)));
      const says = ppl.map(p => { const tgt = R.pick(ppl); return [R.pick(['is', 'not']), tgt]; });
      const d = { ppl, says }; const s = this.solve(d); if (s.length === 1 && s[0] === ans) return d;
    }
    return null;
  },
  solve(d) { return d.ppl.filter(c => d.says.filter(([k, t]) => (k === 'is' ? t === c : t !== c)).length === d.ppl.length - 1); },
  hints: () => ['うそつきは1人だけ。ほかの3人は本当のことを言っている。', '犯人を1人ずつ仮に決め、本当の証言が3つになるかを確かめる。', '3つが本当になる犯人は1人だけ。その名前が答え。'],
  view: (d, h) => `<style>.shg{display:flex;align-items:center;gap:6px;width:100%;min-height:44px;margin:2px 0;padding:4px 8px;text-align:left;font:inherit;color:var(--ink);background:var(--box);border:1.5px dashed var(--acc,#888);border-radius:8px;cursor:pointer}.shg .mkl{margin-left:auto;font-size:12px;font-weight:700;color:var(--acc2,#8a5a00);white-space:nowrap}.shg[data-mk="ok"]{border-style:solid;border-color:var(--ink)}.shg[data-mk="ng"]{background:var(--soft);opacity:.7}</style><p class="small">証言を押すと「正直」「うそ」を仮に書ける（紙の代わり）</p><div class="pairs">${d.ppl.map((p, i) => h.share(i) ? `<button type="button" class="shg" data-toy="shogen_mark" data-mk="" aria-pressed="false"><span>🗨 ${h.esc(p)}「${d.says[i][0] === 'is' ? `犯人は${h.esc(d.says[i][1])}だ` : `${h.esc(d.says[i][1])}は犯人じゃない`}」</span><span class="mkl"></span></button>` : '<div class="small">（ほかの人の画面）</div>').join('')}</div><p class="rule">うそをついているのは1人だけ。犯人の名前（ひらがな）を答えよ</p>`
};
