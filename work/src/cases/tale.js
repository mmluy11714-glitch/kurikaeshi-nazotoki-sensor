// 1つの舞台に、いくつもの話を持たせる。部屋・札・番号の割り出し・箱の盤は舞台（cafe.js など）の物を使い、
// 話・表と裏の答え・裏の読み方だけを、話（tales/<舞台>.js）のもので置きかえる。どの話になるかは種で決まる
// 話の書き方：{ id, title, pro（はじめの文。{len} は表の答えの字数）, ask（箱の問い）, B・T（表と裏の答え。'4文字の候補|5文字の候補'。濁点と小さい字は使えない。濁点を抜いた言葉ではなく、もともと付かない自然な言葉を選ぶ）,
// 部屋の人のひとことは voices/<舞台>.js に、話の id で書く
//   box（箱を開けたときの中身）, rd: [札を取る順, どの字を読むか, 箱の中の書きつけ, ヒント1]（read.js の部品）, near（表の答えを最後の扉に入れたとき）, fs（最後の扉の横の一言）, end（真の結末）, over（ほかに置きかえたい物）}
import { createRng } from '../core/prng.js';
import { withReads } from './read.js';
import { VOICE } from './voices/index.js';
const words = s => { const [a, b] = s.split('|').map(x => x.split(' ')); return { 4: a, 5: b }; };
export function makeTale(C, t) {
  const [ord, ch, say0, hint] = t.rd, tw = C.tagWord || '札',
    // 両端から取る話は、番号の順に並べた列の両端だと分かるように。入れかえる話は、余る1枚の扱いも言う（別の読み方に取れたため）
    say = ord === 'zig' ? `${tw}を番号の順に、一列に並べて。${say0}` : ord === 'swap' ? `${say0.replace(/。$/, '')}。余った一枚は、そのまま` : say0, cut = C.bigAsk.indexOf('　'), rest = cut < 0 ? '' : C.bigAsk.slice(cut), quote = s => s && s.replace(/^「[^」]*」/, () => t.ask);
  // bn：箱の呼び名を、話に合わせて替える（舞台の taleBn は、その舞台に足した話すべてに効く）
  const b0 = t.bn || C.taleBn, bn = b0 && (Array.isArray(b0[0]) ? b0 : [b0]), ren = s => (bn && typeof s === 'string' ? bn.reduce((x, [a, b]) => x.split(a).join(b), s) : s), big = Object.fromEntries(Object.entries(C.big).map(([k, v]) => [k, ren(v)]));
  const hard = [ren(C.open.hard[0]), t.box, '「{rule}」'];
  const V = VOICE[C.id] || { plain: {} }, rooms = C.rooms.map(r => ({ ...r, after: (V[t.id] || {})[r.short] || V.plain[r.short] || r.after, other: null }));
  return withReads({ ...C, rooms, tale: t.id, title: t.title, prologue: t.pro.concat(C.prologue.slice(-(C.carry || 1))), bigAsk: ren(t.ask + rest), bigEasy: ren(quote(C.bigEasy)), B: words(t.B), T: words(t.T), open: { guide: hard, hard },
    rules: {}, rule: {}, finalHints: {}, how: {}, easyRule: null, big, bigIntro: ren(C.bigIntro), more: { [t.id]: { ord, ch, say, hint } }, tail: t.tail || '本当の答えになる。', near: t.near, bad: t.bad || t.near, finalScene: C.finalScene.replace(/。.*$/, '。') + (t.fs || ''), good: [C.taleGood || C.good[0]].concat(t.end), hintLine: t.line || null, announce: null, ...(t.over || {}) });
}
// 種から話を選ぶ。もとの話（C そのもの）も、同じ割合で出る
export const taleList = C => [C].concat(C.tales || []);
export const pickTale = (C, seed, id) => { const L = taleList(C); return (id && L.find(x => (x.tale || 'base') === id)) || createRng(seed + ':tale:' + C.id).pick(L); };
// もとの話の、偽りの結末の一文（4段目から上で、隠し謎に気づかず答えたとき。扉は開いたあとなので、near とは別に持つ）
export const BAD = {
  cafe: '外へ出ても、舌の上に、プリンのしょっぱさが残っている。つぼのラベルは、まだ入れかわったままだ。',
  museum: '外の風に、手帳の展示札が、かさりと鳴った。番号のない箱の底は、まだ何かを隠している。',
  school: '校門のわきに、書きかけの名札がぶら下がっている。まだ一度も、名前を呼ばれていない。',
  station: '汽車が動き出した。けれど、窓の外の道しるべは、駅と反対の方角を指したまま、小さくなっていく。',
  ship: 'ボートは手に入った。けれど、足の下で、しろがね丸の歯車は止まったままだ。',
  library: '外はもう星空。返却ポストの二冊は、まだ入れ替わった最終章を抱えて、相手の本のほうを見ている。',
  park: 'ゲートの外で、片道切符がひらりと裏返った。持ち主は、まだ何も言えていない。',
  mansion: '門の外まで、巻き残したねじの音が、きりりと聞こえてきた。飛行機は、まだ飛んでいない。',
  study: '背中で、祖父の書きつけが、すきま風にふわりと裏返った。祖父の字は、まだ終わっていないらしい。',
  atelier: 'はしごの下から見上げると、描きかけの絵の、まだ塗られていない所が、やけに目についた。',
  aquarium: '帰り道、水の向こうで、だれかがこちらを見て、そっともぐった。ホイッスルは、まだ見つかっていない。',
  lighthouse: '外に出ると、灯りは足もとを照らさず、ゆっくりと通りすぎていった。古いレンズは、まだ何か言いたそうだ。',
  onsen: '番頭さんが何か言いかけて、だまって頭を下げた。見送りの言葉を、まだ聞いていない。',
  shotengai: '通りに出た。ちょうちんは、まだ一つも灯っていない。',
  space: '窓の外を、十六回目の朝が、お祝いされないまま通りすぎていった。'
};
