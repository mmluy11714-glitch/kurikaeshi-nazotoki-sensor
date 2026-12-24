// 指名：5人が横一列に並んでいる。証言から犯人を1人に決め、名前を答える
import { okLen } from './_util.js';
import { TOYS } from '../ui/toy.js';
// 人の札を押すと「犯人候補」→「ちがう」→（何もなし）と仮に書ける（紙の代わり。正誤は出さない）
TOYS.shimei_mark = el => { const cur = el.dataset.mk || ''; const nxt = cur === '' ? 'yes' : cur === 'yes' ? 'no' : ''; el.dataset.mk = nxt; el.setAttribute('aria-pressed', nxt ? 'true' : 'false'); el.querySelector('.mkl').textContent = nxt === 'yes' ? '候補' : nxt === 'no' ? 'ちがう' : ''; };
export default {
  id: 'shimei', name: '指名', tier: 'small', ok: okLen(3, 5),
  gen(ans, R, { K, dict }) {
    for (let t = 0; t < 60; t++) {
      const names = R.shuffle([ans].concat(R.shuffle(dict.list.filter(e => e.kana !== ans && e.len >= 2)).slice(0, 4).map(e => e.kana)));
      const ci = names.indexOf(ans), dist = R.pick([1, 2]), ref = R.pick([...Array(5).keys()].filter(i => Math.abs(i - ci) === dist));
      const clues = [[(ref < ci ? 'right' : 'left') + (dist === 2 ? '2' : ''), names[ref]], [R.pick(['notEnd', 'any']), null]];
      const d = { names, clues }; const s = this.solve(d); if (s.length === 1 && s[0] === ans) return d;
    }
    return null;
  },
  solve(d) { return d.names.filter((n, i) => d.clues.every(([k, v]) => { const j = d.names.indexOf(v); return k === 'right' ? i === j + 1 : k === 'left' ? i === j - 1 : k === 'right2' ? i === j + 2 : k === 'left2' ? i === j - 2 : k === 'notEnd' ? i > 0 && i < 4 : true; })); },
  hints: () => ['並び順は、絵の左から右。', '証言の「○○の右どなり」は、○○のすぐ右の人。「右へ2人先」は、1人とばした右の人。', '全部の証言に合う人を1人選ぶ。'],
  view: (d, h) => `<style>.shm{display:inline-flex;align-items:center;gap:4px;min-height:44px;font:inherit;font-size:15px;color:var(--ink);cursor:pointer}.shm .mkl{font-size:11px;color:var(--acc2,#8a5a00);font-weight:700}.shm[data-mk="yes"]{outline:2px solid var(--gold,#d4ac0d);outline-offset:1px}.shm[data-mk="no"]{opacity:.4;text-decoration:line-through}</style><p class="small">人の札を押すと「候補」「ちがう」を仮に書ける（紙の代わり）</p><div class="chips">${d.names.map(n => `<button type="button" class="chip shm" data-toy="shimei_mark" data-mk="" aria-pressed="false">🧍${h.esc(n)}<span class="mkl"></span></button>`).join('')}</div><ul class="conds">${d.clues.map(([k, v]) => k === 'right' ? `<li>犯人は「${h.esc(v)}」の右どなり</li>` : k === 'left' ? `<li>犯人は「${h.esc(v)}」の左どなり</li>` : k === 'right2' ? `<li>犯人は「${h.esc(v)}」から右へ2人先</li>` : k === 'left2' ? `<li>犯人は「${h.esc(v)}」から左へ2人先</li>` : k === 'notEnd' ? '<li>犯人は並びの両はしではない</li>' : '<li>犯人は1人だけ</li>').join('')}</ul><p class="rule">犯人の名前（ひらがな）を答えよ</p>`
};
