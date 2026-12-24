// 消去：容疑者の表と手がかり。手がかりに合わない人を消すと、1人だけ残る。その人の名前が答え
import { okLen } from './_util.js';
import { TOYS } from '../ui/toy.js';
// 名前を押すと、その人を薄くして消せる（紙の代わり）。もう一度押すと戻る
TOYS.shoukyo_cross = el => { const tr = el.closest('tr'); if (!tr) return; const on = tr.dataset.x !== '1'; tr.dataset.x = on ? '1' : ''; tr.style.opacity = on ? '.35' : ''; tr.style.textDecoration = on ? 'line-through' : ''; el.setAttribute('aria-pressed', on ? 'true' : 'false'); };
const ATTR = { hat: ['ぼうし', 'ぼうしなし'], bag: ['かばん', 'てぶら'], col: ['あか', 'あお', 'きいろ'] };
export default {
  id: 'shoukyo', name: '消去', tier: 'small', ok: okLen(3, 5),
  gen(ans, R, { K, dict }) {
    for (let t = 0; t < 40; t++) {
      const names = [ans].concat(R.shuffle(dict.list.filter(e => e.kana !== ans && e.len >= 3)).slice(0, 4).map(e => e.kana));
      const ppl = names.map(n => ({ n, hat: R.int(0, 1), bag: R.int(0, 1), col: R.int(0, 2) }));
      const me = ppl[0]; const clues = R.shuffle([['hat', me.hat], ['bag', me.bag], ['col', me.col]]).slice(0, R.int(2, 3));
      const d = { ppl: R.shuffle(ppl), clues }; const s = this.solve(d); if (s.length === 1 && s[0] === ans) return d;
    }
    return null;
  },
  solve: d => d.ppl.filter(p => d.clues.every(([k, v]) => p[k] === v)).map(p => p.n),
  hints: () => ['手がかりを1つずつ当てはめ、合わない人を消していく。', '手がかりは全部当てはまる人を探す。', '最後に残った人の名前が答え。'],
  view: (d, h) => `<table class="sus"><tr><th>名前</th><th>帽子</th><th>荷物</th><th>服</th></tr>${d.ppl.map(p => `<tr><td><button type="button" data-toy="shoukyo_cross" aria-pressed="false" style="min-height:44px;padding:0 4px;background:none;border:1px dashed var(--line,#888);border-radius:6px;color:inherit;font:inherit;cursor:pointer">${h.esc(p.n)}</button></td><td>${ATTR.hat[p.hat]}</td><td>${ATTR.bag[p.bag]}</td><td>${ATTR.col[p.col]}</td></tr>`).join('')}</table><ul class="conds">${d.clues.map(([k, v], i) => h.share(i) ? `<li>犯人は「${ATTR[k][v]}」</li>` : '<li class="small">（ほかの人の画面）</li>').join('')}</ul><div class="cap">手がかりに合わない人を消し、残った1人の名前が答え。名前を押すと薄くして消せる（紙の代わり）。</div>`
};
