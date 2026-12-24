// 1回分のゲームを組み立てる。構成（小・中・大・隠し）は内部の tier だけに持ち、画面には出さない
import { createRng } from './prng.js';
import { placeMarks, readMarks } from './verifier.js';
import { envOk } from './data.js';
import { SMALL_TYPES, TYPE, extract, fishbone, convert, big } from '../puzzles/index.js';
import { bigFwd, bigInv, bigHints } from './bigvar.js';

const PART_IDS = ['gear_s', 'key_2', 'compass', 'lever', 'key_4', 'crank', 'pulley', 'padlock', 'spring', 'key_3', 'chain', 'gear_m', 'keyplate', 'block_blue', 'block_yellow', 'dice', 'pipe_elbow'];
export const NUDGE = {
  HA: '「名前のはじめに、本当のことがある」——どこかに、そんな落書きがあった。',
  HB: '枠の中の印のうち、ひとつだけ説明がない。',
  HC: 'ページの番号は、飛び飛びに振られている。',
  HK: 'どの紙の隅にも、小さな部品の絵が添えてある。',
  HN: '部屋の飾りの裏には、小さな字が彫ってある。',
  HP: '手帳の隅に、道具箱の目録が貼ってある。',
  HH: '「名前の三つめに、本当のことがある」——どこかに、そんな落書きがあった。',
  HI: '「名前のおしまいのひとつ前に、本当のことがある」——どこかに、そんな落書きがあった。',
  HU: '題名の字の書き方は、まちまちだ。',
  HV: '題名のなかには、字をかぎ括弧で囲んだものがある。',
  HQ: '道具は、使い終わっても取っておくことにしている。',
  HR: '手に入れた最初の道具は、ずいぶん古い持ち物だ。',
  HM: '手帳の隅に、穴のいくつも開いた札が挟まっている。',
  HD: '夜になると、地図に何かが浮かぶらしい。'
};
// むずかしさ：easy（小謎多め・易しい型・答え短め・隠し謎なし）／normal（隠し謎なし）／hard（中・大が重い・隠し謎あり）
// むずかしさ：intro とてもやさしい／easy やさしい／normal ふつう／hard むずかしい／master いちばん上（見本が別の場所に散らばる・重ね技）（2026-12-23 に1段ずつ上げ、上下に1段ずつ足した。画面での呼び名は ui/board.js の DIFF_NAME）
export const diffOf = d => (['intro', 'easy', 'hard', 'master'].includes(d) ? d : 'normal');
// 寄せ集めの回（generate）の中の段は3つのまま。画面で選んだ段から、ここで直す（top は、むずかしいだけの上乗せ）
export const mixD = d => ({ intro: { d: 'easy' }, easy: { d: 'normal' }, normal: { d: 'hard' }, hard: { d: 'hard', top: true }, master: { d: 'hard', top: true } })[diffOf(d)];
const PROFILE = {
  easy: { n: [5, 6], sLen: [2, 3], m: [1, 1], mLen: [3, 3], bLen: [3, 3], big: ['anagram', 'anagram', 'shift', 'rev'], k: [1, 2] },
  normal: { n: [5, 5], sLen: [4, 5], m: [2, 2], mLen: [4, 4], bLen: [4, 4], big: ['shift', 'anagram', 'back', 'rev', 'mirror', 'vmirror', 'colmirror', 'iroha', 'fold', 'evenodd', 'dial'], k: [1, 3] },
  hard: { n: [5, 5], sLen: [4, 6], m: [2, 2], mLen: [4, 5], bLen: [4, 5], big: ['shift', 'anagram', 'back', 'mirror', 'revshift', 'revshift', 'vowel', 'vmirror', 'nuki', 'cancel', 'colmirror', 'transpose', 'iroha', 'fold', 'evenodd', 'rowshift', 'dial', 'dial'], k: [2, 5] }
};
// 伏線と回収（hard だけ）：始まりで物語にさりげなく置き（plant）、真の結末で回収する（recall）
// 隠し謎の材料は、前の謎が使わずに残したもの（残り物）。解いた謎の手帳に「ひとこと」として残る。置き場所の見せ方は5通り：
// HA＝小謎の題名、HB＝中謎の枠の◇、HC＝小謎のページ番号、HD＝小謎の部屋に夜だけ浮かぶ字、HE＝札の隅に残った言葉（頭の字を、伏線の文が示す順に読む）
// 題名の字を読む型：HA＝頭の字、HF＝おしまいの字、HG＝2字め
const TPOS = { HA: 0, HF: -1, HG: 1, HH: 2, HI: -2 };
const MX = h => h === 'HM' || h === 'HU' || h === 'HV'; // 題名の字をどこかで示す型（穴あきの札・カタカナ・かぎ括弧）
const atPos = (cs, pos) => (pos < 0 ? cs[cs.length + pos] : cs[pos]);
export const FORESHADOW = {
  HA: { plant: NUDGE.HA, recall: 'はじめに見た落書き「名前のはじめに、本当のことがある」——あれは、このことだったのだ。', retry: 'そういえば、はじめに「名前のはじめに、本当のことがある」という落書きを見た。' },
  HF: { plant: '「名前のおしまいに、本当のことがある」——どこかに、そんな落書きがあった。', recall: 'はじめに見た落書き「名前のおしまいに、本当のことがある」——あれは、このことだったのだ。', retry: 'そういえば、はじめに「名前のおしまいに、本当のことがある」という落書きを見た。' },
  HG: { plant: '「名前の二つめに、本当のことがある」——どこかに、そんな落書きがあった。', recall: 'はじめに見た落書き「名前の二つめに、本当のことがある」——あれは、このことだったのだ。', retry: 'そういえば、はじめに「名前の二つめに、本当のことがある」という落書きを見た。' },
  HH: { plant: NUDGE.HH, recall: 'はじめに見た落書き「名前の三つめに、本当のことがある」——あれは、このことだったのだ。', retry: 'そういえば、はじめに「名前の三つめに、本当のことがある」という落書きを見た。' },
  HI: { plant: NUDGE.HI, recall: 'はじめに見た落書き「名前のおしまいのひとつ前に、本当のことがある」——あれは、このことだったのだ。', retry: 'そういえば、はじめに「名前のおしまいのひとつ前に、本当のことがある」という落書きを見た。' },
  HU: { plant: NUDGE.HU, recall: '題名に混じっていた、書き方のちがう字——あれは、誤植ではなかったのだ。', retry: 'そういえば、題名に書き方のちがう字が混じっていた。' },
  HV: { plant: NUDGE.HV, recall: '題名の中で、かぎ括弧に囲まれていた字——あれは、強調ではなく目印だったのだ。', retry: 'そういえば、題名の字がかぎ括弧で囲まれたものがあった。' },
  HQ: { plant: NUDGE.HQ, recall: '使い終えた道具の裏——あの小さな刻みは、最後に読むためのものだったのだ。', retry: 'そういえば、使い終えた道具を、捨てずに取っておいた。' },
  HR: { plant: NUDGE.HR, recall: 'はじめに手に入れた道具——あれは、扉を開けるだけの物ではなかったのだ。', retry: 'そういえば、はじめに手に入れた道具を、扉以外には使っていなかった。' },
  HM: { plant: NUDGE.HM, recall: '手帳に挟まっていた穴あきの札——あれは、題名の字を拾うための型だったのだ。', retry: 'そういえば、手帳の隅に穴だけが開いた札が挟まっていた。' },
  HN: { plant: NUDGE.HN, recall: '部屋の飾りの裏に彫ってあった小さな字——あれは、傷ではなかったのだ。', retry: 'そういえば、部屋の飾りに小さな字が彫ってあった。' },
  HP: { plant: NUDGE.HP, recall: '道具箱の目録——紙の隅の部品の絵と、あの一覧は、つながっていたのだ。', retry: 'そういえば、手帳の隅に部品の絵が並んだ目録が貼ってあった。' },
  HK: { plant: '手がかりの紙の隅には、どれも小さな部品の絵が添えてある。歯車や鍵のような、古い道具の絵だ。', recall: '紙の隅に添えられていた小さな部品の絵——あれは飾りではなく、字が刻まれていたのだ。', retry: 'そういえば、紙の隅の小さな部品の絵が気になる。' },
  HB: { plant: '手がかりの枠のどこかに、何の説明もない印がまぎれこんでいるらしい。', recall: '説明のなかった印——あれが、本当の答えへの道しるべだった。', retry: '枠の中の、説明のない印のことが気にかかる。' },
  HC: { plant: '手がかりの紙には、どれも小さな番号がふってある。ただ、なぜか順番どおりではないらしい。', recall: '飛び飛びだった番号——あれは、字の順番を教えていたのだ。', retry: 'そういえば、紙の番号がずいぶん飛び飛びだった。' },
  HD: { plant: NUDGE.HD, recall: '謎を解いた部屋に、夜だけ浮かんだ文字——うわさは本当だった。', retry: '「夜になると、地図に何かが浮かぶ」といううわさを思い出す。' },
  HEa: { plant: '古い紙切れに、こう書いてあった。「使われずに残ったものは、頭だけを、若い番号から拾うこと」', recall: '使われずに残った言葉——頭の字を若い番号から拾うと、本当の答えになった。', retry: '「残ったものは、頭だけを、若い番号から」——あの紙切れの言葉が気にかかる。' },
  HEd: { plant: '古い紙切れに、こう書いてあった。「使われずに残ったものは、頭だけを、大きい番号から拾うこと」', recall: '使われずに残った言葉——頭の字を大きい番号から拾うと、本当の答えになった。', retry: '「残ったものは、頭だけを、大きい番号から」——あの紙切れの言葉が気にかかる。' }
};
export const foreshadowOf = g => (g && g.hidden ? FORESHADOW[g.H === 'HE' ? (g.heDir === 'desc' ? 'HEd' : 'HEa') : g.H] : null);

// 進め方（構成）は種だけで決まる。画面側は先にこれで舞台を選び、舞台に合う言葉を opts.prefer で渡す（f=room は部屋だけの舞台の探索）
export function flowOf(seed, opts = {}) {
  const hard = diffOf(opts.d) === 'hard', F = createRng(seed + ':flow');
  // おまかせ＝舞台のある遊び方（広い舞台か部屋）。舞台なしの「謎だけ解く」は f=page のときだけ
  return opts.f === 'page' ? (hard ? 'open' : F.pick(['seq', 'open'])) : 'explore';
}

// 言葉の変換の中謎：前の答え s を指示どおり1か所変えると、辞書にある言葉 w になる組を探す
const SHARE_TYPES = new Set(SMALL_TYPES.filter(ty => typeof ty.view === 'function' && String(ty.view).includes('.share(')).map(ty => ty.id));
// ヒントに答えそのものが入っているときは、答えを伏せた言い方に差しかえる（最後のヒントは、頭の字と字数まで）
const SAFE_HINTS = ['問題文と盤を、ひとつずつ丁寧に見なおそう。', 'どこに手がかりがあるかを探し、指示どおりに順を追っていこう。'];
const safeHints = (h, w) => (Array.isArray(h) ? h.map((t, i) => (w && [...w].length >= 2 && String(t).includes(w) ? SAFE_HINTS[i] || `答えは「${[...w][0]}」で始まる${[...w].length}文字。` : t)) : h);
// 読むだけの型（指定の場所を読む・表を引き写すだけで、ひらめきが要らない）は出さない。型そのものは残す
const DULL_TYPES = new Set(('address_bar copy_paste landolt shade_sort tonari irodai suji tenki robot kagikazu kaiten paipu sugoroku yajirushi kagiana haguruma e_compass e_locker e_rally bottle pickline koma kidoku tsuchi yohaku scratch zahyo shiji scatter kazoe '
  + 'morse braille tebata binary roman colorband seg7 coord romaji garake flick qwerty dice').split(' '));
const LOW_TYPES = new Set(['ladder', 'kakusu', 'ana', 'emoji_math', 'konshoku', 'hasami', 'overlap', 'kage', 'akari']);
const PICK_TYPES = new Set(['odd_one', 'shibori', 'shoukyo', 'shimei', 'shogen']);
const KANA = [...'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわん'];
const CV_OPS = ['rep', 'rep', 'dropF', 'dropL', 'addL', 'rev', 'repFrom', 'repFrom', 'repFrom', 'swap', 'swap'];
function applyOp(cs, op, q, c) {
  if (op === 'rep' || op === 'repFrom') return cs.map((x, i) => (i === q ? c : x)).join('');
  if (op === 'swap') return cs.map((x, i) => (i === q ? cs[c] : i === c ? cs[q] : x)).join('');
  if (op === 'dropF') return cs.slice(1).join('');
  if (op === 'dropL') return cs.slice(0, -1).join('');
  if (op === 'addL') return cs.join('') + c;
  return cs.slice().reverse().join('');
}
// 成り立つ組を全部数え上げて（辞書ごとに1回だけ）、組を均等に引く。
// 以前は「語をでたらめに引く」方式で、「せんたくき→せんたく」のような見つかりやすい組に偏っていた
const cvCache = new WeakMap();
function cvPairs(L, Lk, K, sRange, mRange) {
  const key = sRange.join() + '|' + mRange.join(); let m = cvCache.get(L); if (!m) { m = new Map(); cvCache.set(L, m); }
  if (m.has(key)) return m.get(key);
  const by = { rep: [], dropF: [], dropL: [], addL: [], rev: [], swap: [] };
  for (const e of L) {
    if (e.len < sRange[0] || e.len > sRange[1]) continue;
    const cs = K.chars(e.kana), n = cs.length;
    const ok = w => w !== e.kana && Lk.has(w) && (K.chars(w).length >= mRange[0] && K.chars(w).length <= mRange[1]);
    const add = (op, q, c, w) => { if (ok(w)) by[op].push({ s: e.kana, s2: null, w, op, q, c, r: -1 }); };
    for (const op of ['dropF', 'dropL', 'rev']) add(op, -1, '', applyOp(cs, op, -1, ''));
    for (const c of KANA) add('addL', -1, c, applyOp(cs, 'addL', -1, c));
    for (let q = 0; q < n; q++) {
      for (const c of KANA) if (c !== cs[q]) add('rep', q, c, applyOp(cs, 'rep', q, c));
      for (let c = q + 1; c < n; c++) if (cs[c] !== cs[q]) { const w = applyOp(cs, 'swap', q, c); if (ok(w)) by.swap.push({ s: e.kana, s2: null, w, op: 'swap', q, c, r: c }); }
    }
  }
  m.set(key, by); return by;
}
function pickConvert(L, Lk, K, R, sRange, mRange, ban) {
  const by = cvPairs(L, Lk, K, sRange, mRange);
  // 他の語の字を借りる操作（repFrom）は、組が多すぎるので従来どおり引いて作る
  const from = [];
  for (let t = 0; t < 300 && from.length < 12; t++) {
    const e = R.pick(L), e2 = R.pick(L); if (e.len < sRange[0] || e.len > sRange[1] || e2.kana === e.kana || e2.len < sRange[0] || e2.len > sRange[1]) continue;
    const cs = K.chars(e.kana), q = R.int(0, cs.length - 1), r = R.int(0, e2.len - 1), c = K.chars(e2.kana)[r]; if (c === cs[q]) continue;
    const w = applyOp(cs, 'repFrom', q, c), wl = K.chars(w).length;
    if (w !== e.kana && Lk.has(w) && wl >= mRange[0] && wl <= mRange[1]) from.push({ s: e.kana, s2: e2.kana, w, op: 'repFrom', q, c, r });
  }
  const groups = Object.values({ ...by, repFrom: from }).map(g => g.filter(x => !ban.has(x.s) && !ban.has(x.w) && (!x.s2 || !ban.has(x.s2)))).filter(g => g.length);
  const pool = [], seenW = new Set(); groups.forEach(g => g.forEach(x => { if (!seenW.has(x.w + '|' + x.s)) { seenW.add(x.w + '|' + x.s); pool.push(x); } }));
  return pool.length ? R.pick(pool) : null;
}
export function generate(seed, ctx, opts = {}) {
  const { K, dict } = ctx;
  const L = dict.list;
  const P = createRng(seed + ':plan');
  const D = diffOf(opts.d), PF = PROFILE[D], hidden = D === 'hard';
  const inR = (e, r) => e.len >= r[0] && e.len <= r[1];
  // 舞台に合う言葉を優先する（opts.prefer＝舞台の好む分類。指定が無ければ今までどおり）
  const Lk = new Set(L.map(e => e.kana)), CVR = createRng(seed + ':cv');
  const pref = new Set(opts.prefer || []), isPref = e => pref.has(e.tags[0]);
  const pickWord = f => { const c = L.filter(f); if (!c.length) return null; if (pref.size) { const pc = c.filter(isPref); if (pc.length && P() < 0.9) return P.pick(pc).kana; } return P.pick(c).kana; };
  // 進め方は先に決める（隠しの仕掛け「夜の文字」は探索のときだけ使える）
  const flow = flowOf(seed, opts);
  const heads = new Set(L.map(e => K.chars(e.kana)[0]));
  const posSet = { HA: heads, HM: new Set(L.filter(e => e.len >= 2).flatMap(e => K.chars(e.kana))) }; posSet.HU = posSet.HV = posSet.HM;
  for (const h of ['HF', 'HG', 'HH', 'HI']) posSet[h] = new Set(L.filter(e => e.len >= (h === 'HH' ? 3 : 2)).map(e => atPos(K.chars(e.kana), TPOS[h])));
  // 思い出の言葉を本当の答えにする（ひとりで、隠し謎のある hard のときだけ。端末の中だけの設定）
  const fixT = hidden && opts.T && K.ok(opts.T) && K.chars(opts.T).length >= 3 && K.chars(opts.T).length <= 5 ? opts.T : null;
  const Hs = hidden ? ['HA', 'HB', 'HC', 'HE', 'HE', 'HF', 'HG', 'HK', 'HM', 'HM', 'HP', 'HP', 'HH', 'HI', 'HU', 'HU', 'HV'].concat(flow === 'explore' ? ['HD', 'HN', 'HN', 'HQ', 'HQ', 'HR', 'HR'] : []).filter(h => h !== 'HP' || flow !== 'explore').filter(h => !fixT || (h in TPOS || MX(h) ? K.chars(fixT).length === 5 && K.chars(fixT).every(c => posSet[h].has(c)) : h === 'HC' || h === 'HK' || h === 'HP' || h === 'HQ' || h === 'HR' ? K.chars(fixT).length === 5 : h === 'HB' ? K.chars(fixT).length <= 4 : true)) : [null];
  const rN = () => P.int(PF.n[0], PF.n[1]), rM = n => (PF.m[0] === PF.m[1] ? PF.m[0] : ((n >= 4 && P() < 0.5) ? 2 : 1));
  const n0 = rN(), m0 = rM(n0), H0 = opts.plan && opts.plan.H && Hs.includes(opts.plan.H) ? opts.plan.H : P.pick(Hs), bv0 = P.pick(PF.big), fish0 = P() < 0.5, dir0 = P.pick(['asc', 'desc']);
  // むずかしいの「覚えておく」組の乱数（P とは別。他の難度の出題は変わらない）
  const MR = createRng(seed + ':memo');
  for (let attempt = 0; attempt < 600; attempt++) {
    const keep = attempt < 300;
    const n = keep ? n0 : rN();
    const m = keep ? m0 : rM(n);
    const H = keep ? H0 : P.pick(Hs);
    // 隠し謎の答え（hidden のときだけ）。HA・HC は小謎1つに1字なので、小謎の数と同じ長さ
    const T = !hidden ? null : fixT || pickWord(e => {
      if (H === 'HB') return e.len >= 3 && e.len <= 4;
      if (H === 'HD' || H === 'HN' || H === 'HE') return e.len >= 3 && e.len <= 5;
      if (e.len !== n) return false;
      return H === 'HC' || H === 'HK' || H === 'HP' || H === 'HQ' || H === 'HR' || K.chars(e.kana).every(c => (posSet[H] || heads).has(c));
    });
    if (hidden && !T) continue;
    const mLen = keep ? PF.mLen : [3, PF.mLen[1]];
    const mids = [];
    while (mids.length < m) { const w = pickWord(e => inR(e, mLen) && e.kana !== T && !mids.includes(e.kana)); if (!w) break; mids.push(w); }
    if (mids.length < m) continue;
    // 言葉の変換の中謎：最後の中謎を「前の答えを1か所変えた言葉」にする（初級・隠し謎が◇の回は使わない）
    let cv = null;
    if (m >= 2 && H !== 'HB' && D !== 'easy' && CVR() < 0.6) {
      cv = pickConvert(L, Lk, K, CVR, PF.sLen, mLen, new Set([T, ...mids.slice(0, m - 1)]));
      if (cv) mids[m - 1] = cv.w;
    }
    const midsE = cv ? mids.slice(0, m - 1) : mids;
    // 前の段の答え：中の段の文字（と◇）をまかなえる言葉
    let smalls = null, marks = null;
    const wantFish = (keep ? fish0 : P() < 0.5) && K.chars(mids[0]).length <= n && !(H === 'HB' && m === 1);
    const needAll = K.chars(midsE.join('') + (H === 'HB' ? T : ''));
    for (let t = 0; t < 300 && !smalls; t++) {
      const chosen = cv ? (cv.s2 ? [cv.s, cv.s2] : [cv.s]) : []; const rest = needAll.slice();
      if (cv) for (const c of K.chars(cv.s + (cv.s2 || ''))) { const k = rest.indexOf(c); if (k >= 0) rest.splice(k, 1); }
      while (chosen.length < n) {
        const pool = L.filter(e => inR(e, PF.sLen) && !chosen.includes(e.kana) && e.kana !== T && !mids.includes(e.kana));
        let best = null, bs = -1;
        const pp = pref.size ? pool.filter(isPref) : [];
        for (let s = 0; s < 25; s++) {
          const e = P.pick(pp.length >= 25 && P() < 0.85 ? pp : pool); const r = rest.slice(); let sc = 0;
          for (const c of K.chars(e.kana)) { const k = r.indexOf(c); if (k >= 0) { r.splice(k, 1); sc++; } }
          if (pref.size && isPref(e)) sc += 1;
          if (sc > bs) { bs = sc; best = e.kana; }
        }
        chosen.push(best);
        for (const c of K.chars(best)) { const k = rest.indexOf(c); if (k >= 0) rest.splice(k, 1); }
      }
      if (rest.length) continue;
      // 1つ目の中の段は、条件が合えば「魚の骨」（前の答えを上から順に1文字ずつ）にする
      let order = P.shuffle(chosen), fm = null;
      if (wantFish) for (let k = 0; k < 12 && !fm; k++) { fm = fishMarks(order, mids[0], new Set(), P, K); if (!fm) order = P.shuffle(chosen); }
      if (wantFish && !fm) continue;
      const pm = placeMarks(order, fm ? midsE.slice(1) : midsE, H === 'HB' ? T : null, P, fm ? fm.map(x => x.i + ',' + x.q) : []);
      if (pm) { smalls = order; marks = pm; if (fm) marks.sets.unshift(fm); }
    }
    if (!smalls) continue;
    const midKind = mids.map((w, j) => (cv && j === m - 1 ? 'convert' : wantFish && j === 0 ? 'fishbone' : 'extract'));
    // 大の段：これまでの答え全部から拾う（中の段の行を少なくとも1つ使う）
    const bigVar = keep ? bv0 : P.pick(PF.big);
    const kBig = P.int(PF.k[0], PF.k[1]);
    const bigWords = mids.concat(smalls);
    const have = K.chars(bigWords.join(''));
    let B = null, bigMarks = null, bigF = '';
    const bLen = keep ? PF.bLen : [3, PF.bLen[1]];
    for (const e of P.shuffle(L.filter(e => inR(e, bLen) && (!T || (e.len !== K.chars(T).length && e.kana !== T)) && !bigWords.includes(e.kana) && (bigVar !== 'anagram' || (dict.anaCount(e.kana) === 1 && new Set(K.chars(e.kana)).size > 1))))) {
      const bx = { P, have, f: '' };
      const need = bigVar === 'anagram' ? e.kana : bigInv(bigVar, e.kana, kBig, K, bx);
      if (!need || (bigVar !== 'anagram' && (need === e.kana || bigFwd(bigVar, need, kBig, K, bx) !== e.kana))) continue;
      const hv = have.slice(); let ok = true;
      for (const c of K.chars(need)) { const k = hv.indexOf(c); if (k < 0) { ok = false; break; } hv.splice(k, 1); }
      if (!ok) continue;
      for (let t = 0; t < 12 && !bigMarks; t++) { const pm = placeMarks(bigWords, [need], null, P); if (pm && pm.sets[0].some(x => x.i < m)) bigMarks = pm.sets[0]; }
      if (bigMarks) { B = e.kana; bigF = bx.f; break; }
    }
    if (!B) continue;
    // 型の割り当てと生成（同じ型は1回まで。作れない型は飛ばして次の型を試す。ページ番号の仕掛けのときは数列を必ず入れる）
    // 謎ごとに独立した乱数で作る（1つの型を直しても他の謎はずれない）
    const puzzles = []; let failed = false;
    const usedT = new Set(); let usedPick = false;
    const forceSeq = H === 'HC' ? P.pick(smalls.map((w, i) => i).filter(i => TYPE.seq.ok(smalls[i], ctx))) : -1;
    if (H === 'HC' && forceSeq === undefined) continue;
    // むずかしい：「覚えておく」の組（持ち主→使う）を2組。持ち主は番号が小さい方、使う謎は後ろ。HC（ページ番号の仕掛け）とは組まない
    const memoPairs = [], memoUser = new Set();
    if (hidden && H !== 'HC' && n >= 4) { const ix = MR.shuffle([...Array(n).keys()]); const np = MR() < 0.5 ? 0 : MR() < 0.8 ? 1 : 2; for (let q = 0; q < np; q++) { const pr = [ix[2 * q], ix[2 * q + 1]].sort((a, b) => a - b); memoPairs.push(pr); memoUser.add(pr[1]); } }
    // 難しさの印 lv：easy は lv1 だけ（無ければ lv2）、normal は lv2 中心で lv3 を1つ、hard は lv2 中心で lv3 を2〜3つ
    const lv = ty => ty.lv || 2;
    // やさしい：lv1 → lv2。ふつう：lv2 を先に、足りなければ lv1。むずかしい：lv2 中心で、lv3 を1〜2問
    const allow = D === 'easy' ? [[1], [2]] : [[2], [1]];
    // ふつうも、むずかしい謎(lv3)を1つ混ぜる。むずかしいは2〜3つ
    const lv3Set = new Set(); if (D === 'normal') lv3Set.add(P.int(1, n - 1)); if (D === 'hard') { lv3Set.add(P.int(0, n - 1)); for (let g = 0; g < 20 && lv3Set.size < Math.min(opts.top ? 4 : 2, n); g++) lv3Set.add(P.int(0, n - 1)); }
    // 部品の組み立て型を入れる問の位置：ふつう＝2つ、むずかしい＝1つ（やさしいは入れない）
    const partsSet = new Set(); { const want = D === 'normal' ? 2 : D === 'hard' ? 1 : 0, ix = P.shuffle([...Array(n).keys()]); for (let q = 0; q < want && q < ix.length; q++) partsSet.add(ix[q]); }
    // 設定を効かせる：知識あり・イヤホンありのときは、それぞれの型を最低1問入れる。型が偏らないよう、一部の問は難しさの枠をまたいで選ぶ
    const MX2 = createRng(seed + ':mix'), env0 = ctx.env || {};
    const forceAt = {}; { const free = MX2.shuffle([...Array(n).keys()].filter(q => !memoUser.has(q) && q !== forceSeq));
      if (ctx.k && free.length) forceAt[free.shift()] = ty => ty.knowledge && (ty.id !== 'opp_pick' || MX2() < 0.3);
      if (env0.earphone && free.length) { const q = free.shift(); if (MX2() < 0.7) forceAt[q] = ty => ty.needs && ty.needs.includes('earphone'); } }
    smalls.forEach((w, i) => {
      if (failed) return;
      const id = 'p' + String(i + 1).padStart(2, '0');
      const all = SMALL_TYPES.filter(ty => !DULL_TYPES.has(ty.id)).filter(ty => ty.id !== 'seq' || H !== 'HC').filter(ty => !ty.useOnly).filter(ty => !usedT.has(ty.id) && (!ty.knowledge || ctx.k) && envOk(ty, ctx.env || {}) && ty.ok(w, ctx));
      const mixed = D !== 'hard' && !lv3Set.has(i) && MX2() < 0.3;
      const tiers = lv3Set.has(i) ? [[3], [2], [1]] : mixed ? [[1, 2]] : allow;
      // 初級はひらがなだけの型を先に（足りないときだけ他の型）。中級・上級は「部品の組み立て・操作」の型を決まった数だけ先に出す
      const want = opts.plan && opts.plan.types && opts.plan.types[i];
      let cands = i === forceSeq ? [TYPE.seq] : tiers.flatMap(ls => P.shuffle(all.filter(ty => ls.includes(lv(ty)) && (D !== 'easy' || ty.hira))));
      if (i !== forceSeq && D === 'easy') cands = cands.concat(tiers.flatMap(ls => P.shuffle(all.filter(ty => ls.includes(lv(ty)) && !ty.hira))));
      // 協力：手がかりが人ごとに分かれる型（view が h.share を使う型）を、たいていの問で先に試す
      if (opts.coop && i !== forceSeq && !memoUser.has(i) && MX2() < 0.85) { const sh = P.shuffle(all.filter(ty => SHARE_TYPES.has(ty.id) && (lv3Set.has(i) || lv(ty) < 3))); cands = sh.concat(cands.filter(ty => !sh.includes(ty))); }
      if (i !== forceSeq && forceAt[i]) { const f = P.shuffle(all.filter(forceAt[i])); if (f.length) cands = f.concat(cands.filter(ty => !f.includes(ty))); }
      if (i !== forceSeq && partsSet.has(i)) cands = P.shuffle(all.filter(ty => ty.parts && (lv3Set.has(i) || lv(ty) < 3))).concat(cands);
      // 覚えておく組の「使う謎」は、覚えておく型（useOnly）だけから選ぶ
      if (memoUser.has(i)) cands = MR.shuffle(SMALL_TYPES.filter(ty => ty.useOnly && ty.ok(w, ctx)));
      // 手作りの謎は答えが決まっているので、使える言葉に当たったときは先に試す（たまに混ざる）
      const tz = cands.findIndex(ty => ty.id === 'tezukuri'); if (tz > 0 && D !== 'easy' && !lv3Set.has(i)) cands.unshift(cands.splice(tz, 1)[0]);
      if (want && i !== forceSeq && !memoUser.has(i)) { const wt = all.find(ty => ty.id === want); if (wt) cands = [wt].concat(cands.filter(ty => ty !== wt)); }
      // 作れる見込みの低い型は後ろへ（生成の待ち時間が延びる原因）。選ぶだけで解ける型（消去法）は1回に1問まで
      const lowLast = MX2() < 0.5;
      cands = cands.filter(ty => !(PICK_TYPES.has(ty.id) && usedPick)); if (lowLast) cands = cands.sort((a, b) => (LOW_TYPES.has(a.id) ? 1 : 0) - (LOW_TYPES.has(b.id) ? 1 : 0));
      // 2〜3文字の答え専用の型（f_系）：やさしい・ふつうで、短い答えのときにときどき先に試す
      if (D !== 'hard' && !lv3Set.has(i) && i !== forceSeq && !memoUser.has(i) && K.chars(w).length <= 3 && MX2() < 0.2) { const fs = P.shuffle(all.filter(ty => ty.id.startsWith('f_') && lv(ty) < 3 && !(PICK_TYPES.has(ty.id) && usedPick))); cands = fs.concat(cands.filter(ty => !fs.includes(ty))); }
      for (const ty of cands) {
        let d = null;
        // 答えが見えてしまった盤は、数を足して作り直す（作れない型は3回であきらめる）
        for (let r = 0, n3 = 3; r < n3 && !d; r++) { d = ty.gen(w, createRng(`${seed}:${id}:${ty.id}:${r}`), ctx); if (d && showsAnswer(ty, d, w)) { d = null; if (n3 < 10) n3++; } }
        if (d) { usedT.add(ty.id); if (PICK_TYPES.has(ty.id)) usedPick = true; puzzles.push({ id, typeId: ty.id, tier: 'small', data: d, answer: w, hints: safeHints(ty.hints(d, w, ctx), w) }); return; }
      }
      failed = true;
    });
    if (failed) continue;
    const avoid = new Set([T, B, ...mids, ...smalls]);
    const titles = [];
    for (let i = 0; i < n; i++) {
      const head = H in TPOS || MX(H) ? K.chars(T)[i] : null;
      const w = pickWord(e => !avoid.has(e.kana) && !titles.includes(e.kana) && (!head || (e.len >= (H === 'HH' ? 3 : 2) && (MX(H) ? K.chars(e.kana).includes(head) : atPos(K.chars(e.kana), TPOS[H]) === head))));
      if (!w) { failed = true; break; }
      titles.push(w);
    }
    if (failed) continue;
    if (H !== 'HA' && dict.has(titles.map(t => K.chars(t)[0]).join(''))) continue;
    puzzles.forEach((p, i) => { p.title = titles[i]; });
    // 穴あきの札（HM）：題名ごとに、本当の答えの字がある位置に穴を開ける
    const stencil = MX(H) ? titles.map((t, i) => P.pick(K.chars(t).map((c, q) => (c === K.chars(T)[i] ? q : -1)).filter(q => q >= 0))) : null;
    let pages = [...Array(n + m + 1).keys()].map(i => i + 1);
    if (H === 'HC') pages = K.chars(T).map(c => K.gi(c) + 1).concat([...Array(m + 1).keys()].map(i => 47 + i * 2 + P.int(0, 1)));
    puzzles.forEach((p, i) => { p.page = pages[i]; });
    // 覚えておく：持ち主の札に材料の文（memoNote）を付け、ヒント3にも再掲。使う謎の d に持ち主のページを入れる
    for (const [o, u] of memoPairs) {
      const op = puzzles[o], up = puzzles[u];
      up.data.ownerPage = op.page; op.memoNote = TYPE[up.typeId].memo(up.data);
      op.hints[2] = `${op.hints[2]} 覚えておく内容：${op.memoNote}`;
    }
    if (H === 'HQ') puzzles.filter(p => p.tier === 'small').forEach((p, i) => { p.engr = K.chars(T)[i]; });
    if (H === 'HK') puzzles.filter(p => p.tier === 'small').forEach((p, i) => { p.stamp = K.chars(T)[i]; });
    // 部品の目録（HP）：小謎の札の隅の部品に、それぞれ別の部品を割り当てる。目録は「部品→字」の一覧（目くらましの部品も混ぜる）
    let partTable = null;
    if (H === 'HP') {
      const sp = puzzles.filter(p => p.tier === 'small'), pool = P.shuffle(PART_IDS.slice()), TA = K.chars(T);
      sp.forEach((p, i) => { p.part = pool[i]; });
      puzzles.filter(p => p.tier === 'mid').forEach((p, i) => { p.part = pool[sp.length + 3 + i] || pool[sp.length + i]; });
      const rows = sp.map((p, i) => ({ part: p.part, ch: TA[i] }));
      for (let k = 0; k < 3; k++) rows.push({ part: pool[sp.length + k], ch: P.pick(K.G.slice(0, 45)) });
      partTable = P.shuffle(rows);
    }
    const dmCard = P.pick([...Array(m).keys()].filter(j => midKind[j] === 'extract')); // ◇は「しるし」の枠にだけ置く
    const syms = ['★', '●'];
    mids.forEach((w, j) => {
      if (midKind[j] === 'convert') {
        const ci = smalls.indexOf(cv.s);
        puzzles.push({
          id: 'm' + (j + 1), typeId: 'convert', tier: 'mid', data: { i: ci, i2: cv.s2 ? smalls.indexOf(cv.s2) : -1, op: cv.op, q: cv.q, r: cv.r, c: cv.c, marks: [], diamonds: [], dir: 'asc', sym: '' }, answer: w, page: pages[n + j], title: '言葉をかえる',
          hints: ['指示にある謎の答えは、手帳の解いた謎の札で見返せる。', '指示のとおりに、1か所だけ変える。', `最初の字は「${K.chars(w)[0]}」。`], related: cv.s2 ? [puzzles[ci].id, puzzles[smalls.indexOf(cv.s2)].id] : [puzzles[ci].id]
        });
        return;
      }
      const fish = midKind[j] === 'fishbone';
      const dir = fish ? 'asc' : P.pick(['asc', 'desc']);
      const Lw = K.chars(w).length;
      const mk = marks.sets[j].map(x => ({ i: x.i, q: x.q, o: dir === 'asc' ? x.o : Lw + 1 - x.o }));
      const d = { sym: syms[j], dir, marks: mk, diamonds: (H === 'HB' && j === dmCard) ? marks.diamonds : [] };
      // 初級以外は、盤のかわりに「○○の答えの何字目」と文で指示する形が混ざる（◇のある枠は盤のまま）
      if (!fish && D !== 'easy' && !d.diamonds.length && createRng(`${seed}:mstyle:${j}`)() < 0.5) d.style = 'cite';
      puzzles.push({
        id: 'm' + (j + 1), typeId: fish ? 'fishbone' : 'extract', tier: 'mid', data: d, answer: w, page: pages[n + j],
        title: fish ? '骨の図' : d.sym + 'のしるし',
        hints: fish ? ['横の骨には、これまでの答えが入る。', '背骨と交わる太い枠の文字を、頭から尾へ順に読む。', `最初の2文字は「${K.chars(w).slice(0, 2).join('')}」。`]
          : d.style === 'cite' ? ['指示の謎の答えは、手帳の解いた謎の札で見返せる。', '「後ろから」は、答えの終わりから数える。', `最初の2文字は「${K.chars(w).slice(0, 2).join('')}」。`] : ['これまでの答えが枠に入っている。', `${d.sym}の付いたマスの文字を、添えた数字の${dir === 'asc' ? '小さい順' : '大きい順'}に並べる。`, `最初の2文字は「${K.chars(w).slice(0, 2).join('')}」。`],
        related: smalls.map((s, i) => puzzles[i].id)
      });
    });
    const bd = { variant: bigVar, k: kBig, f: bigF, marks: bigVar !== 'anagram' ? bigMarks : bigMarks.map(x => ({ i: x.i, q: x.q, o: 0 })), tag: dict.tag.get(B) };
    puzzles.push({
      id: 'b1', typeId: 'big', tier: 'big', data: bd, answer: B, page: pages[n + m], title: '▲のしるし',
      hints: [...bigHints(bigVar, kBig, bd.tag),
        `答えは「${K.chars(B)[0]}」で始まる${K.chars(B).length}文字。`],
      related: puzzles.filter(p => p.tier === 'mid').map(p => p.id)
    });
    // 出る順：flow=seq は1つずつ、open は同じ段がまとめて出る（unlockGroup が同じなら同時）
    // 進め方：seq＝1つずつ／open＝同じ段がまとめて出る／explore＝エリアを歩き、道具で扉を開ける
    let g = 0;
    puzzles.forEach(p => { p.unlockGroup = flow === 'seq' ? ++g : ({ small: 1, mid: 2, big: 3 })[p.tier]; });
    const smP = puzzles.filter(p => p.tier === 'small'), mdP = puzzles.filter(p => p.tier === 'mid'), bgP = puzzles.find(p => p.tier === 'big');
    if (flow === 'seq') puzzles.forEach((p, i) => { p.requires = i ? [puzzles[i - 1].id] : []; });
    else puzzles.forEach(p => { p.requires = p.tier === 'small' ? [] : p.tier === 'mid' ? smP.map(q => q.id) : mdP.map(q => q.id); });
    let map = null;
    if (flow === 'explore') {
      // 鍵：はじめの1〜2エリアは開いている。ほかは前に解ける謎の道具で開く。中・大の扉は道具をまとめて使う
      const open0 = P.int(1, Math.min(2, smP.length));
      const taken = new Set(); // 1つの鍵が開ける小さな扉は1つだけ（鍵の名前が部屋の名前になる）
      smP.forEach((p, i) => { let k = null; if (i >= open0) { const free = smP.slice(0, i).filter(q => !taken.has(q.id)); k = (free.length ? free : smP.slice(0, i))[P.int(0, (free.length || i) - 1)].id; taken.add(k); } p.lock = k ? [k] : null; p.requires = p.lock || []; });
      mdP.forEach(p => { p.lock = smP.map(q => q.id); });
      bgP.lock = mdP.map(q => q.id);
      map = makeMap(P, puzzles, H === 'HD' || H === 'HN' ? K.chars(T) : null);
    }
    if (H === 'HR') { const cand = puzzles.filter(p => p.tier !== 'big'), pick = new Set(P.shuffle(cand.map((p, i) => i)).slice(0, K.chars(T).length)); cand.filter((p, i) => pick.has(i)).forEach((p, i) => { p.lens = K.chars(T)[i]; }); }
    // 札の隅に残った言葉（HE）：小謎・中謎のうち字数ぶんの札に、使わなかった言葉を1つずつ残す。頭の字をページ番号の順（若い順か大きい順。伏線の文が示す）に読む
    let heDir = null;
    if (H === 'HE') {
      heDir = keep ? dir0 : P.pick(['asc', 'desc']);
      const TA = K.chars(T);
      const carriers = P.shuffle(puzzles.filter(p => p.tier !== 'big')).slice(0, TA.length).sort((a, b) => (heDir === 'asc' ? a.page - b.page : b.page - a.page));
      if (carriers.length < TA.length) continue;
      const used = new Set([...avoid, ...titles]); let bad = false;
      carriers.forEach((p, i) => { if (bad) return; const w = pickWord(e => K.chars(e.kana)[0] === TA[i] && !used.has(e.kana)); if (!w) { bad = true; return; } used.add(w); p.frag = w; });
      if (bad) continue;
      const rev = TA.slice().reverse().join(''); if (rev !== T && dict.has(rev)) continue;
    }
    const game = { plan: opts.plan || null, seed, d: D, hidden, n, m, H, stencil, partTable, T: hidden ? T : B, B, mids, smalls, puzzles, flow, map, bigVar, heDir, k: !!ctx.k };
    // 残り物の「ひとこと」：その謎を解いたあと、手帳の札に残る（隠し謎の材料はここからしか来ない）
    if (hidden) { const src = new Set(hiddenSources(game)); puzzles.forEach(p => { if (src.has(p.id)) p.note = noteOf(game, p); }); }
    game.hiddenHints = []; // 隠し謎にヒントは付けない
    game.hiddenRelated = hidden ? hiddenSources(game) : [];
    if (verify(game, ctx).length) continue;
    // 中謎（印拾い）・大謎の見た目の着せかえ。解き方は同じで、盤の描き方だけが変わる（毎回同じ見た目に見えないように）
    puzzles.forEach(p => { if (p.tier === 'mid' && p.typeId === 'extract' && p.data.style !== 'cite') p.data.skin = createRng(`${seed}:skin:${p.id}`).pick(['grid', 'beads', 'bricks', 'tags']); else if (p.tier === 'mid' && p.typeId === 'fishbone') p.data.skin = createRng(`${seed}:skin:${p.id}`).pick(['fish', 'leaf', 'comet']); else if (p.tier === 'mid' && p.typeId === 'convert') p.data.skin = createRng(`${seed}:skin:${p.id}`).pick(['plain', 'memo', 'chalk']); else if (p.tier === 'big') p.data.skin = createRng(`${seed}:skin:${p.id}`).pick(['grid', 'glass', 'rune']); });
    game.coopRule = coopRules(seed);
    return game;
  }
  return null;
}

// 3列の地図に、入口（謎なし）と各謎のエリアをつながった形で置く。入口に近い所ほど早く解ける謎
// すごろく形式の地図：マスは道（木の形）でつながる。入口・謎の部屋・人物のマス。入口に近い所ほど早く解ける謎
// night があれば、夜にだけ見える文字を、左上から右へ読む順で置く（隠しの仕掛け「夜の文字」）
// 答えの言葉が、盤の字としてそのまま続けて読めてしまう盤は使わない（作り直す）
const PLAIN = { esc: s => String(s), story: false, n: 1, share: () => true, other: () => '' };
function showsAnswer(ty, d, w) {
  if ([...w].length < 2) return false;
  try { return ty.view(d, PLAIN).replace(/<[^>]*>/g, '').replace(/\s+/g, '').includes(w); } catch (e) { return false; }
}
export function makeMap(P, puzzles, night) {
  const W = 3, NPC = 2, total = puzzles.length + 1 + NPC, H = Math.ceil(total / W) + 1;
  const cells = new Map(); const key = (r, c) => r * W + c;
  const start = [H - 1, P.int(0, W - 1)]; const order = [start]; const par = [-1]; cells.set(key(...start), 0);
  while (order.length < total) {
    const fr = [];
    order.forEach(([r, c], k) => { for (const [dr, dc] of [[-1, 0], [1, 0], [0, 1], [0, -1]]) { const nr = r + dr, nc = c + dc; if (nr >= 0 && nr < H && nc >= 0 && nc < W && !cells.has(key(nr, nc))) fr.push([nr, nc, k]); } });
    const [nr, nc, k] = P.pick(fr); cells.set(key(nr, nc), order.length); order.push([nr, nc]); par.push(k);
  }
  const rank = p => ({ small: 0, mid: 1, big: 2 })[p.tier];
  const ps = puzzles.slice().sort((a, b) => rank(a) - rank(b) || (a.lock ? 1 : 0) - (b.lock ? 1 : 0));
  // 人物のマスは道の途中に混ぜる（入口の次と、真ん中あたり）
  const npcAt = new Set([1 + P.int(0, 1), 3 + P.int(0, Math.max(0, total - 5))]);
  let pi = 0;
  const list = order.map(([r, c], i) => i === 0 ? { r, c, kind: 'start' } : npcAt.has(i) || pi >= ps.length ? { r, c, kind: 'npc' } : { r, c, kind: 'puzzle', pid: ps[pi++].id });
  list.forEach((x, i) => { x.i = i; x.par = par[i]; });
  list.forEach(x => { if (x.pid) puzzles.find(p => p.id === x.pid).cell = x.i; });
  const edges = list.filter(x => x.par >= 0).map(x => [x.par, x.i]);
  let nightMap = null;
  if (night) {
    // 夜の文字は、小謎の部屋のマスに浮かべる（小謎からのつながり）。足りなければ謎のある部屋のマス、それでも足りなければ全部のマス
    const tierOf = x => { const p = x.pid && puzzles.find(q => q.id === x.pid); return p ? p.tier : ''; };
    const all = list.slice().sort((a, b) => a.r - b.r || a.c - b.c), sm = all.filter(x => tierOf(x) === 'small'), pz = all.filter(x => x.pid);
    const byRead = sm.length >= night.length ? sm : pz.length >= night.length ? pz : all;
    const pickIdx = P.shuffle(byRead.map((x, k) => k)).slice(0, night.length).sort((a, b) => a - b);
    nightMap = {}; pickIdx.forEach((k, j) => { nightMap[byRead[k].i] = night[j]; });
  }
  return { W, H, cells: list, edges, night: nightMap };
}

function fishMarks(smalls, w, used, P, K) {
  const a = K.chars(w);
  if (a.length > smalls.length) return null;
  const res = [];
  const rec = (j, from) => {
    if (j === a.length) return true;
    const opts = [];
    for (let i = from; i <= smalls.length - (a.length - j); i++) K.chars(smalls[i]).forEach((c, q) => { if (c === a[j] && !used.has(i + ',' + q)) opts.push([i, q]); });
    for (const [i, q] of P.shuffle(opts)) { res.push({ i, q, o: j + 1 }); if (rec(j + 1, i + 1)) return true; res.pop(); }
    return false;
  };
  return rec(0, 0) ? res : null;
}

// 隠し謎の材料を残した謎（残り物の持ち主）。大謎は含まない
export function hiddenSources(g) {
  if (!g.hidden) return [];
  const sm = g.puzzles.filter(p => p.tier === 'small');
  if (g.H in TPOS || MX(g.H) || g.H === 'HP' || g.H === 'HC' || g.H === 'HK' || g.H === 'HQ') return sm.map(p => p.id);
  if (g.H === 'HR') return g.puzzles.filter(p => p.lens).map(p => p.id);
  if (g.H === 'HB') return g.puzzles.filter(p => p.tier === 'mid' && p.data.diamonds && p.data.diamonds.length).map(p => p.id);
  if (g.H === 'HD' || g.H === 'HN') { const nt = (g.map && g.map.night) || {}; return Object.keys(nt).map(i => g.map.cells[i].pid).filter(Boolean); }
  if (g.H === 'HE') return g.puzzles.filter(p => p.frag).map(p => p.id);
  return [];
}
// 手帳に残る「ひとこと」（その謎で使わなかったもの）。答えの読み方までは書かない
function noteOf(g, p) {
  if (g.H in TPOS || MX(g.H)) return `題名の「${p.title}」は、この謎の中には出てこなかった。`;
  if (g.H === 'HP') return 'この紙の隅の部品の絵は、謎を解くのには使わなかった。';
  if (g.H === 'HR') return `最初の道具をこの謎の部屋で使うと浮かんだ字「${p.lens}」は、謎を解くのには使わなかった。`;
  if (g.H === 'HQ') return `この謎で手に入る道具の裏の字「${p.engr}」は、謎を解くのには使わなかった。`;
  if (g.H === 'HK') return `この紙の隅の部品に刻まれた字「${p.stamp}」は、謎を解くのには使わなかった。`;
  if (g.H === 'HC') return `この紙の番号「p.${p.page}」は、謎を解くのには使わなかった。`;
  if (g.H === 'HB') return `◇の印がついたマスは、${p.data.sym}の答えを出すのには使わなかった。`;
  if (g.H === 'HN') return 'この部屋の飾りのひとつに、謎には関係のなさそうな小さな字が彫ってあった。';
  if (g.H === 'HD') return 'この部屋の床に、昼の光では読めない字のあとがあった。';
  return `札の隅に、謎には使わなかった言葉が残っている：「${p.frag}」`;
}

// 協力のときの「伝え方のしばり」：p番号ごとに1枚
const COOP_RULES = ['色と形だけで伝える（文字の名前は言わない）', '数字は口にしない', '「はい」「いいえ」だけで答える', '指でなぞって見せるだけ（声で読まない）', '1回に話すのは5秒まで', '相手の画面は見ない', '2人だけで相談できるのは3回まで（密談）', 'ひみつの目的：だれよりも先に1つ謎を解く（ほかの人には言わない）', 'ひみつの目的：ヒントを使わずに1つ解く（ほかの人には言わない）'];
export function coopRules(seed) { return createRng(seed + ':coop').shuffle(COOP_RULES).slice(0, 4); }

export function solveHidden(g) {
  if (!g.hidden) return g.B;
  const sm = g.puzzles.filter(p => p.tier === 'small');
  if (g.H === 'HE') return g.puzzles.filter(p => p.frag).sort((a, b) => (g.heDir === 'desc' ? b.page - a.page : a.page - b.page)).map(p => [...p.frag][0]).join('');
  if (g.H in TPOS) return sm.map(p => atPos([...p.title], TPOS[g.H])).join('');
  if (MX(g.H)) return sm.map((p, i) => [...p.title][g.stencil[i]]).join('');
  if (g.H === 'HK') return sm.map(p => p.stamp).join('');
  if (g.H === 'HQ') return sm.map(p => p.engr).join('');
  if (g.H === 'HR') return g.puzzles.filter(p => p.lens).map(p => p.lens).join('');
  if (g.H === 'HP') return sm.map(p => (g.partTable.find(r => r.part === p.part) || {}).ch).join('');
  if (g.H === 'HC') return sm.map(p => g._G[p.page - 1] || '?').join('');
  if (g.H === 'HD' || g.H === 'HN') { const nt = (g.map && g.map.night) || {}; return g.map ? g.map.cells.filter(c => nt[c.i]).sort((a, b) => a.r - b.r || a.c - b.c).map(c => nt[c.i]).join('') : ''; }
  const mid = g.puzzles.find(p => p.tier === 'mid' && p.data.diamonds.length);
  if (!mid) return '';
  const ws = sm.map(p => p.answer);
  return mid.data.diamonds.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(([i, q]) => [...ws[i]][q]).join('');
}

export function verify(g, ctx) {
  const err = [];
  Object.defineProperty(g, '_G', { value: ctx.K.G, enumerable: false, configurable: true });
  const sm = g.puzzles.filter(p => p.tier === 'small');
  const sAns = sm.map(p => {
    const s = TYPE[p.typeId].solve(p.data, ctx);
    if (s.length !== 1 || s[0] !== p.answer) err.push(`${p.id} ${p.typeId}: ${s.join(',')} / ${p.answer}`);
    return s[0];
  });
  const md = g.puzzles.filter(p => p.tier === 'mid');
  const mAns = md.map(p => (p.typeId === 'fishbone' ? fishbone : p.typeId === 'convert' ? convert : extract).solve(p.data, sAns, ctx)[0]);
  md.forEach((p, j) => { if (mAns[j] !== p.answer) err.push(`${p.id}: ${mAns[j]} / ${p.answer}`); });
  md.filter(p => p.typeId === 'fishbone').forEach(p => { const is = p.data.marks.slice().sort((a, b) => a.o - b.o).map(x => x.i); if (is.some((x, k) => k && x <= is[k - 1])) err.push('魚の骨の順序'); });
  const bp = g.puzzles.find(p => p.tier === 'big');
  const bs = big.solve(bp.data, mAns.concat(sAns), ctx);
  if (bs.length !== 1 || bs[0] !== bp.answer) err.push(`big: ${bs.join(',')} / ${bp.answer}`);
  // 覚えておく：使う謎は、持ち主（同じページの札に memoNote）と組になっている
  for (const p of g.puzzles) if (TYPE[p.typeId] && TYPE[p.typeId].useOnly &&!g.puzzles.some(q => q.memoNote && q.page === p.data.ownerPage && q.page < p.page)) err.push('覚えておくの組が切れている ' + p.id);
  if (g.hidden) {
    if (g.H === 'HB' && !g.puzzles.some(p => p.typeId === 'extract' && p.data.diamonds.length)) err.push('◇が見える枠にない');
    const h = solveHidden(g);
    if (h !== g.T) err.push(`hidden: ${h} / ${g.T}`);
    if (g.T === g.B || [...g.T].length === [...g.B].length) err.push('真と偽の区別');
    const all = new Set(g.puzzles.map(p => p.answer));
    if (all.has(g.T)) err.push('真の答えが途中の答えと同じ');
    // 材料はすべて前の謎（小・中）の残り物で、その謎の「ひとこと」が手帳に残る
    const src = hiddenSources(g);
    if (!src.length || src.some(id => { const p = g.puzzles.find(q => q.id === id); return !p || p.tier === 'big' || !p.note; })) err.push('隠し謎の材料が前の謎の残り物になっていない');
    if (g.puzzles.some(p => p.tier === 'big' && p.note)) err.push('大謎にひとこと');
  } else if (g.T !== g.B) err.push('隠し謎なしの回で答えが大謎と違う');
  for (const p of g.puzzles) if (!p.hints || p.hints.length !== 3) err.push('ヒント不足 ' + p.id);
  return err;
}
