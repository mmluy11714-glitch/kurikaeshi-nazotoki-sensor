// 大謎「拾って変える」の変換ルール。拾った文字（▲の数字順）に1つ当てて、答えにする。
// fwd＝プレイヤーが行う向き、inv＝答えから拾う文字を決める向き（生成用）。anagram だけは並べ替えなので別扱い。
export const BIG_ORDERED = new Set(['shift', 'back', 'rev', 'mirror', 'revshift', 'vowel', 'vmirror', 'nuki', 'cancel', 'fold', 'evenodd', 'rowshift', 'dial']); // ▲に数字を付ける
export const BIG_TABLE = new Set(['shift', 'back', 'revshift', 'mirror', 'vowel', 'vmirror', 'colmirror', 'transpose', 'rowshift']);           // 五十音表を画面に出す
const rev = s => [...s].reverse().join('');
const mir = (s, K) => K.chars(s).map(c => (K.gi(c) < 0 ? c : K.G[K.G.length - 1 - K.gi(c)])).join('');
// 母音ずらし：同じ行のまま、あ→い→う→え→お→あ の順に d つ進める。5文字そろった行（あ〜ま行・ら行）だけ使う
const VOW_ROWS = new Set([1, 2, 3, 4, 5, 6, 7, 9]);
function vow(s, d, K, mirror) {
  const out = [];
  for (const c of K.chars(s)) {
    const rc = K.toCoord(c);
    if (!rc || !VOW_ROWS.has(rc[0])) return null;
    out.push(K.fromCoord(rc[0], mirror ? 6 - rc[1] : ((rc[1] - 1 + d) % 5 + 5) % 5 + 1));
  }
  return out.join('');
}
// 表の左右折り返し（あ行↔わ行、か行↔ら行…）／行と段の入れ替え（か→き、さ→す…。あ〜な行の25字だけ）
function colMirror(s, K) {
  const out = [];
  for (const c of K.chars(s)) { const rc = K.toCoord(c); if (!rc || rc[0] > 10) return null; const t = K.fromCoord(11 - rc[0], rc[1]); if (!t) return null; out.push(t); }
  return out.join('');
}
function transpose(s, K) {
  const out = [];
  for (const c of K.chars(s)) { const rc = K.toCoord(c); if (!rc || rc[0] > 5 || rc[1] > 5) return null; out.push(K.fromCoord(rc[1], rc[0])); }
  return out.join('');
}
// いろは順で後ろへずらす（「ん」と、あいうえおに無い「ゐ」「ゑ」には行かない）
export const IROHA = 'いろはにほへとちりぬるをわかよたれそつねならむうゐのおくやまけふこえてあさきゆめみしゑひもせす';
function iroha(s, d, K) {
  const A = [...IROHA], out = [];
  for (const c of K.chars(s)) { const i = A.indexOf(c); if (i < 0) return null; const t = A[((i + d) % A.length + A.length) % A.length]; if (!K.ok(t)) return null; out.push(t); }
  return out.join('');
}
// 折り返し読み（1字め・最後・2字め・最後から2…）／偶奇分け（奇数番めを先、偶数番めを後）／行送り（段はそのまま、行だけ進める）
function foldOrd(s, K) { const a = K.chars(s), o = []; let i = 0, j = a.length - 1; while (i <= j) { o.push(a[i++]); if (i <= j) o.push(a[j--]); } return o.join(''); }
function foldInv(B, K) { const a = K.chars(B), r = new Array(a.length); let i = 0, j = a.length - 1, t = 0; while (i <= j) { r[i++] = a[t++]; if (i <= j) r[j--] = a[t++]; } return r.join(''); }
function evenOdd(s, K) { const a = K.chars(s); return [...a.filter((_, i) => i % 2 === 0), ...a.filter((_, i) => i % 2 === 1)].join(''); }
function evenOddInv(B, K) { const a = K.chars(B), n = Math.ceil(a.length / 2), r = []; for (let i = 0; i < a.length; i++) r.push(i % 2 === 0 ? a[i / 2] : a[n + (i - 1) / 2]); return r.join(''); }
const RWS = [1, 2, 3, 4, 5, 6, 7, 9];
function rowShift(s, d, K) {
  const out = [];
  for (const c of K.chars(s)) { const rc = K.toCoord(c); const i = rc ? RWS.indexOf(rc[0]) : -1; if (i < 0) return null; const t = K.fromCoord(RWS[((i + d) % 8 + 8) % 8], rc[1]); if (!t) return null; out.push(t); }
  return out.join('');
}
// 字数が減る型：抜く字（nuki）／2つ出た字を消す（cancel）
const dropChar = (s, f, K) => K.chars(s).filter(c => c !== f).join('');
function dropPairs(s, K) { const cs = K.chars(s), n = new Map(); cs.forEach(c => n.set(c, (n.get(c) || 0) + 1)); return cs.filter(c => n.get(c) !== 2).join(''); }
export function bigFwd(v, s, k, K, d) {
  switch (v) {
    case 'shift': case 'dial': return K.shift(s, k);
    case 'back': return K.shift(s, -k);
    case 'rev': return rev(s);
    case 'mirror': return mir(s, K);
    case 'revshift': return K.shift(rev(s), k);
    case 'vowel': return vow(s, k, K);
    case 'vmirror': return vow(s, 0, K, true);
    case 'nuki': return dropChar(s, d && d.f, K);
    case 'cancel': return dropPairs(s, K);
    case 'colmirror': return colMirror(s, K);
    case 'fold': return K.chars(s).length >= 3 ? foldOrd(s, K) : null;
    case 'evenodd': return K.chars(s).length >= 3 ? evenOdd(s, K) : null;
    case 'rowshift': return rowShift(s, k, K);
    case 'transpose': return transpose(s, K);
    case 'iroha': return iroha(s, k, K);
    default: return null;
  }
}
// x＝{P: 乱数, have: 使える字の袋, f: （nuki）抜く字}。nuki・cancel は答えにダミーを混ぜて返す
export function bigInv(v, B, k, K, x) {
  switch (v) {
    case 'shift': case 'dial': return K.shift(B, -k);
    case 'back': return K.shift(B, k);
    case 'rev': return rev(B);
    case 'mirror': return mir(B, K);
    case 'revshift': return rev(K.shift(B, -k));
    case 'vowel': return vow(B, -k, K);
    case 'vmirror': return vow(B, 0, K, true);
    case 'colmirror': return colMirror(B, K);
    case 'fold': return K.chars(B).length >= 3 ? foldInv(B, K) : null;
    case 'evenodd': return K.chars(B).length >= 3 ? evenOddInv(B, K) : null;
    case 'rowshift': return rowShift(B, -k, K);
    case 'transpose': return transpose(B, K);
    case 'iroha': return iroha(B, -k, K);
    case 'nuki': case 'cancel': {
      if (!x || !x.P) return null;
      const bs = new Set(K.chars(B)), cnt = new Map();
      K.chars(x.have.join ? x.have.join('') : x.have).forEach(c => cnt.set(c, (cnt.get(c) || 0) + 1));
      const pool = x.P.shuffle([...cnt.keys()].filter(c => !bs.has(c) && cnt.get(c) >= (v === 'cancel' ? 2 : 1)));
      const cs = K.chars(B), ins = (c, times) => { for (let t = 0; t < times; t++) cs.splice(x.P.int(0, cs.length), 0, c); };
      if (v === 'nuki') { if (!pool.length) return null; x.f = pool[0]; ins(x.f, cnt.get(x.f) >= 2 && x.P() < 0.5 ? 2 : 1); }
      else { const nPair = pool.length >= 2 && x.P() < 0.4 ? 2 : 1; if (pool.length < nPair) return null; for (let i = 0; i < nPair; i++) ins(pool[i], 2); }
      return cs.join('');
    }
    default: return null;
  }
}
const PICK = '▲の付いたマスの文字を拾おう。';
export function bigHints(v, k, tag) {
  const story = 'ずらす数は、はじめの物語の中にある。';
  const kk = `ずらす数は、はじめの物語に出てきた数で、${k}。`;
  switch (v) {
    case 'shift': return ['枠にはこれまでの答えが入っている。' + PICK + story, `拾った文字を数字の順に並べ、五十音で後ろへずらす（「ん」の次は「あ」）。${kk}`];
    case 'back': return ['枠にはこれまでの答えが入っている。' + PICK + '数は、はじめの物語の中にある。', `拾った文字を数字の順に並べ、五十音で前へずらす（「あ」の前は「ん」）。${kk}`];
    case 'rev': return ['枠にはこれまでの答えが入っている。' + PICK, '拾った文字を数字の順に並べ、うしろから読む。'];
    case 'mirror': return ['枠にはこれまでの答えが入っている。' + PICK, '五十音表を、逆から数え直す。「あ」は「ん」に、「い」は「を」に…と入れかわる。拾った文字を数字の順に並べて、それぞれ入れかえよう。'];
    case 'revshift': return ['枠にはこれまでの答えが入っている。' + PICK + story + '読む向きにも気をつけよう。', `拾った文字を数字の順に並べ、うしろから読み、そのあと五十音で後ろへずらす。${kk}`];
    case 'vowel': return ['枠にはこれまでの答えが入っている。' + PICK + '数は、はじめの物語の中にある。', `拾った文字を数字の順に並べ、行はそのままで、母音を「あ→い→う→え→お→あ」の順に進める（か→き）。進める数は、はじめの物語に出てきた数で、${k}。`];
    case 'dial': return ['枠にはこれまでの答えが入っている。' + PICK + story, `拾った文字を数字の順に並べ、下の「回す盤」で、内側の輪をスライダーで回す。外の輪の字と向かい合った内の字が、ずらした先の字になる。回す数は、はじめの物語に出てきた数（${k}）。`];
    case 'fold': return ['枠にはこれまでの答えが入っている。' + PICK, '拾った文字を数字の順に並べ、そこから「1字め、最後、2字め、最後から2字め…」と、両はしから交互に読み直す（4字「あいうえ」なら、あ・え・い・う）。'];
    case 'evenodd': return ['枠にはこれまでの答えが入っている。' + PICK, '拾った文字を数字の順に並べ、「1番め、3番め、5番め…」を先に、「2番め、4番め…」をあとに読み直す（4字「あいうえ」なら、あ・う・い・え）。'];
    case 'rowshift': return ['枠にはこれまでの答えが入っている。' + PICK + '数は、はじめの物語の中にある。', `拾った文字を数字の順に並べ、五十音表で「段」はそのまま、「行」だけを右へ${k}つ進める（や行は飛ばす。最後の行の次は「あ行」にもどる）。`];
    case 'colmirror': return ['枠にはこれまでの答えが入っている。' + PICK, '拾った文字を数字の順に並べ、五十音表を左右に折り返して入れかえる。「あ行」と「わ行」、「か行」と「ら行」、「さ行」と「や行」、「た行」と「ま行」、「な行」と「は行」が向かい合う（段はそのまま。例：か→ら）。'];
    case 'transpose': return ['枠にはこれまでの答えが入っている。' + PICK, '拾った文字を数字の順に並べ、五十音表で「行の番号」と「段の番号」を入れかえた位置の字に変える。例：「く」は2行3段なので、3行2段の「し」になる。'];
    case 'iroha': return ['枠にはこれまでの答えが入っている。' + PICK + '数は、はじめの物語の中にある。', `拾った文字を数字の順に並べ、「いろは歌」の順（い・ろ・は・に・ほ・へ・と…）で後ろへずらす。ずらす数は、はじめの物語に出てきた数で、${k}。`];
    case 'vmirror': return ['枠にはこれまでの答えが入っている。' + PICK, '拾った文字を数字の順に並べ、行はそのままで、母音を上下に折り返す。「あ」と「お」、「い」と「え」が入れかわり、「う」はそのまま（か→こ、き→け）。'];
    case 'nuki': return ['枠にはこれまでの答えが入っている。' + PICK + '拾ってみると、答えより字が多い。', '拾った文字を数字の順に並べる。何度か出てくる、答えにはいらない字がまぎれている。その字をすべて抜いて詰める。'];
    case 'cancel': return ['枠にはこれまでの答えが入っている。' + PICK + '拾ってみると、答えより字が多い。', '拾った文字を数字の順に並べる。同じ字がちょうど2つ出てくるものは、2つとも消える。残った字を詰めて読む。'];
    default: return ['枠にはこれまでの答えが入っている。' + PICK, `拾った文字を並べ替えると「${tag}」の仲間の言葉になる。`];
  }
}
export function bigRule(v, d, h) {
  const L = d.marks.length, a = `▲1 → ▲${L}`, n = h.story ? 'はじめの物語に出てきた数' : d.k;
  switch (v) {
    case 'shift': return `${a}　（＋${n}）`;
    case 'back': return `${a}　（−${n}）`;
    case 'rev': return `▲${L} → ▲1`;
    case 'mirror': return `${a}　（表を逆から。あ↔ん、い↔を）`;
    case 'revshift': return `▲${L} → ▲1　（＋${n}）`;
    case 'vowel': return `${a}　（母音＋${n}）`;
    case 'vmirror': return `${a}　（母音を上下に折る。あ↔お、い↔え）`;
    case 'nuki': return `${a}　（「${h.esc(d.f)}」は抜く）`;
    case 'cancel': return `${a}　（2つ出た字は消す）`;
    case 'dial': return `${a}　（盤を＋${n}回す。外の字に向かい合う内の字を読む）`;
    case 'fold': return `${a}　（両はしから交互に。1字め、最後、2字め…）`;
    case 'evenodd': return `${a}　（奇数番めを先に）`;
    case 'rowshift': return `${a}　（行を＋${n}。や・わ・んの行は飛ばす）`;
    case 'colmirror': return `${a}　（表を左右に折る。あ行↔わ行、か行↔ら行）`;
    case 'transpose': return `${a}　（行と段を入れかえ。く→し）`;
    case 'iroha': return `${a}　（いろは順で＋${n}）`;
    case 'anagram': return `▲ → 【${h.esc(d.tag)}】（字を並べかえる）`;
    default: return `▲ → 【${h.esc(d.tag)}】`;
  }
}
