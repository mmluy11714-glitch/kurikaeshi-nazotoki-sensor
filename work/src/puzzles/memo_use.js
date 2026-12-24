// 覚えておく型（むずかしいだけ）。持ち主の謎の札に出る「覚えておく」の材料を、この型の d が持つ。
// 使う謎の画面には材料を出さない。持ち主を解くと札から消えるので、覚えて使う（メモ欄を使ってもよい）。
// useOnly：通常の出題の候補には入らない（engine が、むずかしいの「組」の使う謎としてだけ選ぶ）。
// solve は d の材料だけで答えが1つに決まる（verify の検算用）。持ち主の枠の文は memo(d) から作る（同じ値が両方にある）。
const REF = '覚えておく内容は、持ち主の謎のヒント3にも、もう一度出ている。';
const pageRef = d => `（ページ ${d.ownerPage || '？'} の『覚えておく』を使う。覚えておくと楽）`;
const first = (ans) => `答えは「${[...ans][0]}」で始まる${[...ans].length}文字。`;

// 鍵の数ずらし：覚えた数だけ、五十音を前へ戻す（「あ」の前は「ん」）
const kazu = {
  id: 'memo_kazu', name: '覚えた数ずらし', tier: 'small', lv: 2, useOnly: true,
  ok: (w, { K }) => K.ok(w) && K.chars(w).length >= 2 && K.chars(w).length <= 5,
  gen(ans, R, { K }) { const k = R.int(2, 5); return { k, cipher: K.shift(ans, k) }; },
  memo: d => `鍵の数は ${d.k}`,
  solve: (d, { K }) => [K.shift(d.cipher, -d.k)],
  hints: (d, ans) => [REF, '覚えた数だけ、下の字を五十音表で前へ戻す。', first(ans)],
  view: (d, h) => `<p class="rule">覚えておいた鍵の数だけ、下の字を五十音表で前へ戻すと？</p><div class="tiles">${[...d.cipher].map(c => `<span class="tile">${h.esc(c)}</span>`).join('')}</div><p class="rule">${h.esc(pageRef(d))}</p>`
};

// 対応表の読み替え：記号と字の対応表を覚えて、記号の列を字に読みかえる（対応は4つまで）
const SYM = ['○', '△', '□', '☆', '◇', '♡'];
const taiou = {
  id: 'memo_taiou', name: '対応表の読み替え', tier: 'small', lv: 2, useOnly: true,
  ok: (w, { K }) => K.ok(w) && K.chars(w).length >= 2 && K.chars(w).length <= 4,
  gen(ans, R, { K }) {
    const a = K.chars(ans), u = [...new Set(a)], syms = R.shuffle(SYM).slice(0, u.length);
    return { map: u.map((c, i) => [syms[i], c]), cipher: a.map(c => syms[u.indexOf(c)]).join('') };
  },
  memo: d => `対応表：${d.map.map(([s, c]) => `${s}=${c}`).join(' ')}`,
  solve: d => { const m = new Map(d.map); return [[...d.cipher].map(s => m.get(s)).join('')]; },
  hints: (d, ans) => [REF, '記号ひとつずつを、覚えた対応表で字にかえる。', first(ans)],
  view: (d, h) => `<p class="rule">覚えておいた対応表で、記号を字に直すと？</p><div class="tiles">${[...d.cipher].map(c => `<span class="tile">${h.esc(c)}</span>`).join('')}</div><p class="rule">${h.esc(pageRef(d))}</p>`
};

// 並べる順番：札は番号つきでばらばらに並んでいる。覚えた番号の順に読む
const junbi = {
  id: 'memo_jun', name: '並べる順番', tier: 'small', lv: 2, useOnly: true,
  ok: (w, { K }) => K.ok(w) && K.chars(w).length >= 3 && K.chars(w).length <= 4,
  gen(ans, R, { K }) {
    const a = K.chars(ans), n = a.length;
    const pi = R.shuffle([...Array(n).keys()]);
    if (pi.every((x, i) => x === i)) return null;
    const shown = Array(n); pi.forEach((p, j) => { shown[p] = a[j]; });
    return { shown, ord: pi.map(p => p + 1) };
  },
  memo: d => `番号の順は ${d.ord.join(' ')}`,
  solve: d => [d.ord.map(p => d.shown[p - 1]).join('')],
  hints: (d, ans) => [REF, '札の番号を、覚えた順に読む。', first(ans)],
  view: (d, h) => `<p class="rule">札の番号を、覚えておいた順に読むと？</p><div class="tiles">${d.shown.map((c, i) => `<span class="tile">${h.esc(c)}<small style="display:block;font-size:10px">${i + 1}</small></span>`).join('')}</div><p class="rule">${h.esc(pageRef(d))}</p>`
};

export default [kazu, taiou, junbi];
