// 変換機：ことばを入れると、決まった変え方で別のことばが出てくる。いろいろ試して、出てきてほしいことばになる入れ方を探す
const OPS = {
  shift: (a, d, K) => a.map(c => K.shift(c, d.k)),
  rev: a => a.slice().reverse(),
  shiftrev: (a, d, K) => a.map(c => K.shift(c, d.k)).reverse(),
  rotl: (a, d, K) => a.slice(1).concat(a[0]).map(c => K.shift(c, d.k))
};
const INV = {
  shift: (a, d, K) => a.map(c => K.shift(c, -d.k)),
  rev: a => a.slice().reverse(),
  shiftrev: (a, d, K) => a.slice().reverse().map(c => K.shift(c, -d.k)),
  rotl: (a, d, K) => { const b = a.map(c => K.shift(c, -d.k)); return [b[b.length - 1]].concat(b.slice(0, -1)); }
};
export default {
  id: 'bbox', name: '変換機', tier: 'small',
  ok: (w, { K }) => K.chars(w).length >= 3 && K.chars(w).length <= 5,
  gen(ans, R, { K }) {
    const op = R.pick(Object.keys(OPS)), d = { op, k: op === 'rev' ? 0 : R.int(1, 5) };
    d.target = OPS[op](K.chars(ans), d, K).join('');
    if (d.target === ans) return null;
    return d;
  },
  run: (d, input, K) => OPS[d.op](K.chars(input), d, K).join(''),
  solve: (d, { K }) => [INV[d.op](K.chars(d.target), d, K).join('')],
  hints: d => ['下の機械に、思いついたことばを入れて「通す」を押してみよう。', '「あ」や「あい」など短いことばで試すと、変え方が見えてくる。', `変え方は${d.op === 'rev' ? '「最後の字から順に並べ直す」' : d.op === 'shift' ? `「五十音で${d.k}文字後ろへずらす」` : d.op === 'shiftrev' ? `「${d.k}文字ずらして、最後の字から順に並べ直す」` : `「先頭の字を最後へ回して、${d.k}文字ずらす」`}。出てきてほしいことばから逆にたどる。`],
  view: (d, h) => `<p class="q">出てきてほしいことば：<b>${h.esc(d.target)}</b></p><p class="rule">機械に入れることばを考え、出てきてほしいことばを出す。入れることばを答えよ</p>
    <div class="bbox"><input class="bbin" autocomplete="off" placeholder="ためしに入れる" enterkeyhint="go"><button data-bb>通す</button><output class="bbout">？</output></div>`
};
