// 別紙と合わせる：番号つきの言葉の一覧と、「番号-何文字目」の札。札の通りに一覧から字を拾う
import { okLen } from './_util.js';
export default {
  id: 'wordlist', name: '別紙', tier: 'small', ok: okLen(3, 5),
  gen(ans, R, { K, dict }) { const list = R.shuffle(dict.list.filter(e => e.len >= 3)).slice(0, 8).map(e => e.kana); const q = []; for (const c of K.chars(ans)) { const opts = []; list.forEach((w, i) => K.chars(w).forEach((x, j) => { if (x === c) opts.push([i + 1, j + 1]); })); if (!opts.length) { const i = R.int(0, 7); const a = K.chars(list[i]); a[0] = c; list[i] = a.join(''); opts.push([i + 1, 1]); } q.push(R.pick(opts)); } const d = { list, q }; return this.solve(d, { K })[0] === ans ? d : null; },
  solve: (d, { K }) => [d.q.map(([i, j]) => K.chars(d.list[i - 1])[j - 1]).join('')],
  hints: () => ['札の「3-2」は、一覧の3番の言葉の2文字目。', '一覧は別の紙（協力のときは別の人の画面）にある。', '札の順に字を拾って読む。'],
  view: (d, h) => `${h.share(0) ? `<ol class="wl">${d.list.map(w => `<li>${h.esc(w)}</li>`).join('')}</ol>` : h.other()}${h.share(1) ? `<div class="tiles">${d.q.map(([i, j]) => `<span class="tile wide">${i}-${j}</span>`).join('')}</div>` : h.other()}<p class="rule">札の「番号-何字目」が指す字を、札の順に読む</p>`
};
