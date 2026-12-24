// 本編：舞台ごとに作り込んだ回を組み立てる（物語・場所・謎・大謎がひとつながり。部屋・答え・盤は種で変わる）
// 流れ：各部屋の謎 → 札（言葉・朱い印・番号）が集まる → 日誌で番号を割り出す → 印を番号の順に読む（表の答え B・箱が開く）
//       → 同じ札を別の読み方で読み直す（裏の答え T・正面扉が開く）
import { whenOfTale } from './when.js';
import { createRng } from '../core/prng.js';
import { diffOf, makeMap } from '../core/engine.js';
import { MECH, head } from './mech.js';
import { arrows, ring12, blink } from './mech2.js';
import './mech3.js';
import './mech4.js';
import './mech6.js';
import './mech7.js';
import './mech8.js';
import './mech9.js';
import './mech10.js';
import './mech11.js';
import './mech12.js';
import { KEY, keyBox, markHtml, TRACE } from './keys.js';
import { TOYS } from '../ui/toy.js';
import { withReads } from './read.js';
import { mixRooms } from './skin.js';
import { withUpper } from './upper.js';
import { sheetHtml, keySvg, spotMarks } from './mech5.js';
import { sceneOf } from '../ui/scenes.js';
import { SPOTS } from '../ui/spots.js';
import { BANK } from './words.js';
import { firstStep } from './first.js';
import { HARD } from './hard.js';
import { PLACE } from './places.js';
import { makeTwist, twistOut, twistHtml, twistHints, makeInner, readInner, INNER, placeSlips, reachAll } from './twist.js';
import museum from './museum.js';
import school from './school.js';
import station from './station.js';
import ship from './ship.js';
import library from './library.js';
import park from './park.js';
import mansion from './mansion.js';
import study from './study.js';
import atelier from './atelier.js';
import aquarium from './aquarium.js';
import lighthouse from './lighthouse.js';
import onsen from './onsen.js';
import shotengai from './shotengai.js';
import space from './space.js';
import cafe from './cafe.js';
import { makeTale, pickTale, BAD } from './tale.js';
import { LAST, lastLine } from './lastwords.js';
import { TALES } from './tales/index.js';
// 箱の中の書きつけ：「ふつう」から上は、遠回しな文（hard.js）を使う
const ruleText = g => (g.lv >= 3 && !g.C.tale && (HARD[g.case] || {})[g.rule]) || g.C.rule[g.rule];
export const CASES = Object.fromEntries(Object.entries({ museum, school, station, ship, library, park, mansion, study, atelier, aquarium, lighthouse, onsen, shotengai, space, cafe }).filter(([, c]) => c).map(([k, c]) => [k, { ...withReads(c), bad: BAD[k], tales: (TALES[k] || []).map(t => makeTale(c, t)) }]));
export const caseOf = (stageId, o = {}) => (o.mode === 'coop' || o.plan || o.memoT ? null : CASES[String(stageId)] || null);
export const mechOf = p => MECH[p.typeId.replace(/^case_/, '')];

// 裏の読み方（舞台の rules）：k 文字目（0から）は、どの番号の札の、どの字か
const G50 = 'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわん';
export const kanaNo = c => G50.indexOf(c);
export const noOf = (C, rule, k, B) => { const f = C.rules[rule].no; return f ? f(k, [...B], kanaNo) : k + 1; };
export const chOf = (C, rule, w, no) => C.rules[rule].ch([...w], no);
// 五十音順（頭の字だけで決まるものしか作らない）
const head50 = w => kanaNo([...w][0]);
export const readT = (C, rule, byNo, B) => C.rules[rule].sort ? byNo.slice().sort((a, b) => head50(a) - head50(b)).map(w => chOf(C, rule, w, 1) || '').join('') : byNo.map((_, k) => { const no = noOf(C, rule, k, B); return chOf(C, rule, byNo[no - 1], no) || ''; }).join('');

// ---- 日誌：順番の手がかり ----
const holds = (c, no) => { const a = no[c.a], b = no[c.b], x = no[c.c]; return { next: b === a + 1, before: a < b, near: Math.abs(a - b) === 1, far: Math.abs(a - b) > 1, notend: a !== 1 && a !== Object.keys(no).length, end: a === 1 || a === Object.keys(no).length, odd: a % 2 === 1, even: a % 2 === 0, mid: (a < b && b < x) || (a > b && b > x) }[c.k]; };
const perms = a => (a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p])));
export function orderSols(ids, clues) { return perms(ids).filter(p => { const no = {}; p.forEach((r, i) => { no[r] = i + 1; }); return clues.every(c => holds(c, no)); }); }
function makeClues(ids, order, R, lv) {
  const no = {}; order.forEach((r, i) => { no[r] = i + 1; });
  const kinds = lv === 1 ? ['next', 'before', 'end', 'next'] : lv === 2 ? ['next', 'before', 'near', 'notend', 'end', 'far'] : ['before', 'near', 'far', 'notend', 'mid', 'odd', 'even'];
  for (let t = 0; t < 300; t++) {
    const cl = []; let sols = orderSols(ids, cl);
    for (let q = 0; q < 60 && sols.length > 1 && cl.length < 6; q++) {
      const s = R.shuffle(ids), c = { k: R.pick(kinds), a: s[0], b: s[1], c: s[2] };
      if (!holds(c, no) || cl.some(x => x.k === c.k && (x.a === c.a || ['odd', 'even', 'end', 'notend'].includes(c.k)))) continue;
      const n2 = orderSols(ids, cl.concat([c])); if (n2.length < sols.length) { cl.push(c); sols = n2; }
    }
    if (sols.length !== 1) continue;
    for (let i = cl.length - 1; i >= 0; i--) { const e = cl.filter((_, j) => j !== i); if (orderSols(ids, e).length === 1) cl.splice(i, 1); }
    if (cl.length <= 5) return cl;
  }
  return null;
}
const clueText = (c, nm) => ({ next: `${nm(c.a)}の、すぐ次に${nm(c.b)}へ。`, before: `${nm(c.a)}は、${nm(c.b)}より先。`, near: `${nm(c.a)}と${nm(c.b)}は、続けて回った（どちらが先かは不明）。`, far: `${nm(c.a)}と${nm(c.b)}は、続けては回らなかった。`, notend: `${nm(c.a)}は、最初でも最後でもない。`, end: `${nm(c.a)}は、最初か最後のどちらか。`, odd: `${nm(c.a)}の番号は、奇数。`, even: `${nm(c.a)}の番号は、偶数。`, mid: `${nm(c.b)}は、${nm(c.a)}と${nm(c.c)}のあいだ。` })[c.k];

// 盤の字を続けて読むと答えがそのまま出てしまうものは使わない（問いの文は除いて、盤だけを見る）
const seenPlain = (m, d, w, th) => {
  const v = m.view(d, { esc: x => String(x) }, th).replace(/<p class="cs-say">.*?<\/p>/g, '');
  // 1字だけのマス・札を、出ている順につないだもの（格子の行をまたいで読める形も含む）
  const one = [...v.replace(/<[^>]*>/g, ' ').matchAll(/(?<=^|\s)[ぁ-ん](?=\s|$)/g)].join('');
  return v.replace(/<[^>]*>/g, '').replace(/\s+/g, '').includes(w) || one.includes(w);
};
// ヒントの説明の文に、答えと同じ言葉がたまたま入っているものも使わない（例：答えが「いくつ」で、文が「いくつ同時につけても」）
const inHints = (hs, w) => hs.some(t => t.includes(w));
// 4枚の回では、5枚目の話をしない
const four = (t, n) => (n === 4 ? t.replace(/（(?:第5巻|5番)は、そのまま）/g, '').replace(/。余った一枚は、そのまま/g, '').replace(/1、3、5/g, '1、3').replace(/（5枚なら[^。]*。4枚なら/, '（').replace(/真ん中から、左、右、左、右と外へ向かって取る。4枚のときは、/, '') : t.replace(/（5枚なら([^。]*)。4枚なら[^）]*）/, '（$1）').replace(/4枚のときは、.*?の順。/, ''));
// 見習いの段：問題文（easy）が解き方を言っている部屋は、1段目で読み方をくわしく言い直し、2段目で最初の一手を言う
const easyHints = (r, d, w, lv) => { const th = r.th || {}, h = MECH[r.mech].hints(d, w, th), f = lv === 1 && th.easy && firstStep(r.mech, d, w, th); return f ? [h[1], f, h[2]] : h; };
// 最後の扉のヒント：箱の中で読み方まで聞いた回は、この回の札の番号で言う（同じ説明をくり返さない）
// 話の回のヒント1は、並べる順だけ。どの字を読むかは、ヒント2で言う
const orderOnly = t => { const s = t.match(/[^。]+。/g) || [t]; if (s.length < 2) return t.replace(/から取り、.*$/, 'から取る。'); return /そのあと|とばした|逆になる|かわるがわる。$|両はしから見る|元に戻す|では、2番|1番は/.test(s[s.length - 1]) ? t : s.slice(0, -1).join('') + 'どの字を拾うかは、箱の中の書きつけが言っている。'; };
const doorHints = (g, hs) => { if (g.lv >= 3 || (g.C.quiet && g.lv === 2)) return hs.map((t, i) => (i || !g.C.tale ? t : orderOnly(t))); const sm = g.puzzles.filter(p => p.tier === 'small'), L = g.n, no = [...Array(L).keys()].map(k => noOf(g.C, g.rule, k, [...g.B])); if (no.length !== new Set(no).size) return hs; const nm = q => g.C.noName.replace('{n}', q), a = sm.find(p => p.tag.no === no[0]); return [`はじめに見るのは、${nm(no[0])}の${g.C.tagWord || '札'}「${a.answer}」。`.replace('札の札', '札'), `${hs[1]}この回なら、${no.map(nm).join('、')}の順。`]; };
// 見た目の系統：盤の形が似ているしかけどうし。1回の話には、同じ系統を2つ入れない
const LOOK = { foldkk: '字の形', pinchkk: '字の形', monokk: '字の形', slitkk: '字の形', tapekk: '字の形', neon9: '字の形', bug8: '字の形', echo8: 'こだま', cave8: 'こだま', ghosts: 'マス目', overlay: 'マス目', winds: 'マス目', hand: 'マス目', seat: 'マス目', turn: '丸い盤', hands: '丸い盤', compass: '丸い盤', gear: '丸い盤', shadow: '丸い盤', bulbs: '字のボタン', swap: '字のボタン', plug: '字のボタン', gone: '絵の並び', mirror: '絵の並び', frames: '絵の並び', lamp: '色の板', split: 'マス目', hasty: 'マス目', steps: '床', geta: '床', hastyl: '書きつけ', liar: '書きつけ', note: '書きつけ', nails: 'マス目', lying: 'マス目', tabtalk: 'マス目', flipdeck: 'マス目', shade: '絵の並び', globe: 'マス目', sand: 'マス目', glow: 'マス目', eyes: 'マス目', sky: '字の空', daruma: 'マス目', vanish: '絵の並び', dirs: '見わたす窓', spin: '見わたす窓', aim: '見わたす窓', gems: '色の石', mixgem: '色の石', micro: '書きつけ', price: 'レシート', receipt: 'レシート', spots: '別の場所' };
// kin：既存の謎に端末の機能を足した別版。元の謎と同じ系統に数えるので、1つの話に両方は出ない
export const lookOf = m => (MECH[m] && MECH[m].kin ? lookOf(MECH[m].kin) : LOOK[m] || (MECH[m] && MECH[m].look) || m);
// 難しさの段：2026-12-23 に1段ずつ上げた（とてもやさしい＝前のやさしい、やさしい＝前のふつう、ふつう＝前のむずかしい）。4 は twist.js のひねりが加わる。5 は、ひねりの部屋が増えて重ね技も出る
export const LV = { intro: 1, easy: 2, normal: 3, hard: 4, master: 5 };
const isMust = (r, rule) => r.must === true || r.must === rule;
// その部屋の言葉で、二重の謎が作れるか（盤が、辞書に無い並びでも答えを1つに決められるしかけだけ）
const canTwist = (g, cx, R) => { const m = MECH[g.r.mech]; if (m.far) return false; for (let q = 0; q < 4; q++) { const tw = makeTwist(g.w, R, cx.K); if (!tw || !m.ok(tw.mid, cx)) continue; const d = m.gen(tw.mid, R, cx, 4, g.r.th || {}); if (!d) continue; const s = m.solve(d, cx); if (s.length === 1 && s[0] === tw.mid) return true; } return false; };
// 段に応じた別の謎の組み合わせで作れないときは、組み合わせを変えて作り直す。最後は、もとの部屋だけで作る
export function generateCase(C0, seed, ctx, opts = {}) { for (let u = 0; u < 5; u++) { const g = makeCase(C0, seed, ctx, opts, u); if (g) return g; } return null; }
function makeCase(C0, seed, ctx, opts, u) {
  const C = pickTale(C0, seed, opts.tale); // 1つの舞台に、いくつもの話（tale.js）。種で決まる
  const { K } = ctx, D = diffOf(opts.d), lv = LV[D], n = lv === 1 ? 4 : 5;
  const P = createRng(seed + ':case:' + C.id);
  const altR = createRng(seed + ':alt:' + C.id); // 部屋に別の謎（alt）があるときは、種で半々に入れかわる
  // 段に応じた別の謎（upper.js）
  const rooms = withUpper(C.id, C.rooms.map(r => (r.alt && altR() < 0.5 ? { ...r, ...r.alt } : r)), u > 3 ? 0 : lv, createRng(seed + ':up:' + C.id + (u || '')), (ctx.env && ctx.env.sense) || false).map(r => ({ ...r, words: [...new Set(r.words.split(' ').concat(r.any ? ctx.dict.list.filter(e => e.len >= 3 && e.len <= 6).map(e => e.kana) : []))].filter(w => K.ok(w)), fit: {}, txt: [r.name, r.thing, r.talk, ...Object.values(r.th || {})].filter(x => typeof x === 'string').join('／') }));
  const cx = { ...ctx, words: new Set(rooms.flatMap(r => r.words).concat(BANK)) };
  // 裏の答えが偏らないよう、順ぐりに試す
  const Ts = P.shuffle(C.T[n].flatMap(T => Object.keys(C.rules).filter(r => lv > 1 || r === C.easyRule || (C.more && C.more[r])).map(rule => [T, rule])));
  for (let t = 0; t < (u > 3 ? 300 : 120); t++) {
    const [T, rule] = Ts[Math.floor(t / 3) % Ts.length], B = P.pick(C.B[n]); if (T === B) continue;
    if (C.rules[rule].needB && !C.rules[rule].needB([...B])) continue;
    // 番号 k の札は、言葉の k 文字目が T の k 文字目
    const mechs = new Set(), rs = P.shuffle(C.key ? rooms : mixRooms(rooms, P)).sort((a, b) => isMust(b, rule) - isMust(a, rule)).filter(r => !mechs.has(lookOf(r.mech)) && mechs.add(lookOf(r.mech)));
    const got = [];
    // 五十音順に並ぶ組は、はじめのほうに寄せて選ぶ（後ろの字が足りなくなるのを防ぐ）
    const low = ws => P.pick(ws.slice().sort((a, b) => head50(a) - head50(b)).slice(0, Math.max(1, Math.ceil(ws.length * (t % 2 ? 0.9 : 0.6)))));
    // 部屋の割り当てだけを探し、言葉はあとで選ぶ（合う言葉が無い組はすぐ外れる）
    // 並べ直す舞台（sort）は、番号を読む順と無関係に振る
    const srt = C.rules[rule].sort; let nos = [...T].map((_, k) => noOf(C, rule, k, B));
    if (srt) do nos = P.shuffle(nos); while (nos.every((x, i) => x === i + 1));
    // その部屋の言葉を先に使い、合う言葉がどの部屋にも無いときだけ、共通の言葉（words.js）で補う
    const fitW = (r, k, bank) => { const key = [rule, nos[k], [...T][k], r.mech, bank].join(); return r.fit[key] || (r.fit[key] = (bank ? BANK : r.words).filter(w => !r.txt.includes(w) && chOf(C, rule, w, nos[k]) === [...T][k] && MECH[r.mech].ok(w, cx))); };
    // must の部屋（箱と最後の扉で使う決まりを、覚える部屋）は、かならず入れる。must に読み方の名前があるときは、その読み方の回だけ
    const go = k => {
      if (k === n) return true;
      const need = rs.filter(r => isMust(r, rule) && !got.some(g => g.r === r)), only = need.length >= n - k;
      for (const bank of [0, 1]) for (const r of only ? need : rs) {
        if (got.some(g => g.r === r)) continue;
        const ws = fitW(r, k, bank).filter(w => w !== T && w !== B && !got.some(g => g.w === w) && (!srt || k === 0 || head50(w) > head50(got[k - 1].w))); if (!ws.length) continue;
        got.push({ r, w: srt ? low(ws) : P.pick(ws) }); if (go(k + 1)) return true; got.pop();
      }
      return false;
    };
    if (!go(0)) continue;
    // いちばん上の段：奥の答え（lastwords.js）の字が、5つの部屋に1つずつ入るように、言葉を選び直す
    let U0 = ''; if (lv >= 5) {
      const uR = createRng(`${seed}:${C.id}:last:${t}`), alt = got.map((g, k) => { const m = new Map(); for (const w of uR.shuffle(fitW(g.r, k, 0)).concat(uR.shuffle(fitW(g.r, k, 1)))) if (w !== T && w !== B) for (const c of new Set(w)) { if (!m.has(c)) m.set(c, []); if (m.get(c).length < 6) m.get(c).push(w); } return m; });
      for (const U of uR.shuffle(LAST)) {
        if (U === T || U === B) continue;
        const left = [...U], pick = [], put = k => {
          if (k === n) return true;
          for (const c of uR.shuffle([...new Set(left)])) for (const w of alt[k].get(c) || []) {
            if (pick.includes(w) || (srt && k && head50(w) <= head50(pick[k - 1]))) continue;
            pick.push(w); left.splice(left.indexOf(c), 1); if (put(k + 1)) return true; pick.pop(); left.push(c);
          }
          return false;
        };
        if (put(0)) { got.forEach((g, k) => { g.w = pick[k]; }); U0 = U; break; }
      }
      if (!U0) continue;
    }
    // 盤を作る
    const show = P.shuffle(got.map((g, i) => ({ ...g, no: nos[i] })));
    // 使い終わった鍵を使う謎は、鍵のかかった部屋（3番目から）に置く
    const li = show.findIndex(g => MECH[g.r.mech].locked), o0 = lv === 1 ? 3 : 2; if (li >= 0 && li < o0) { const j = P.int(o0, show.length - 1); [show[li], show[j]] = [show[j], show[li]]; }
    // いちばん上の段では、その段だけの謎を、かならず1つは入れる
    if (t < 60 && lv >= 4 && !show.some(g => g.r.up === lv)) continue;
    const puzzles = []; let bad = false;
    // むずかしい：覚える部屋（must）と、もともと言いかえの部屋（doll）のほかから、2つを二重の謎にする（3つだと、3回目は作業になる）
    const twR = createRng(`${seed}:${C.id}:tw:${t}`), twAt = new Set(), twKeys = []; if (lv >= 4) twR.shuffle(show.map((_, i) => i).filter(i => !isMust(show[i].r, rule) && show[i].r.mech !== 'doll' && show[i].r.mech !== C.key)).forEach(i => { if (twAt.size < 2 && canTwist(show[i], cx, twR)) twAt.add(i); });
    if (lv >= 4 && twAt.size < 2) continue;
    show.forEach((g, i) => {
      if (bad) return; const m = MECH[g.r.mech], id = 'p' + String(i + 1).padStart(2, '0'); let d = null, tw = null, hs = null;
      for (let r = 0; r < 14 && !d; r++) {
        const R = createRng(`${seed}:${C.id}:${id}:${r}`); tw = twAt.has(i) ? makeTwist(g.w, R, K, twKeys, lv) : null; if (twAt.has(i) && !tw) continue;
        const w = tw ? tw.mid : g.w; if (tw && !m.ok(w, cx)) continue;
        d = m.gen(w, R, cx, lv, g.r.th || {}); if (!d) continue;
        const s = m.solve(d, cx); hs = easyHints(g.r, d, g.w, lv); if (tw) hs = twistHints(m.hints(d, w, g.r.th || {}).slice(0, 2).concat([head(g.w)]), tw);
        if (s.length !== 1 || s[0] !== w || m.view(d, { esc: String }, g.r.th || {}).replace(/<[^>]*>/g, '').includes(g.w) || seenPlain(m, d, g.w, g.r.th || {}) || (tw && seenPlain(m, d, w, g.r.th || {})) || inHints(hs, g.w)) d = null;
      }
      if (!d) { bad = true; return; }
      if (tw) twKeys.push(tw.key);
      puzzles.push({ id, typeId: 'case_' + g.r.mech, tier: 'small', data: d, answer: g.w, page: i + 1, title: g.r.name, room: g.r, tag: { word: g.w, no: g.no, stamp: [...B][g.no - 1] }, hints: hs, ...(tw ? { tw } : {}) });
    });
    if (bad) continue;
    // 大観覧車の舞台：印の字は切符に書かず、ゴンドラの字を2本の矢印（時計の針）でさす
    const wheel = C.wheel ? P.shuffle([...new Set(B)].concat(P.shuffle(K.G.slice(0, 45).filter(c => !B.includes(c))).slice(0, 12 - new Set(B).size))) : null;
    if (wheel) puzzles.forEach(p => { p.tag.h = wheel.indexOf(p.tag.stamp); });
    // 合図の舞台：札には合図だけを描き、箱の盤で字に直す（読み方は、must の部屋で覚える）
    let kb = null; if (C.key) { for (let r = 0; r < 20 && !kb; r++) kb = keyBox(C.key, [...B], P, K, lv, puzzles.find(p => p.typeId === 'case_' + C.key).data.st, [...B].map((_, i) => { const p = puzzles.find(q => q.tag && q.tag.no === i + 1); return p && p.room.art; })); if (!kb) continue; puzzles.forEach(p => { p.tag.m = kb.ms[p.tag.no - 1]; }); }
    const seqd = C.lights || C.trace, ids = puzzles.map(p => p.id), order = puzzles.slice().sort((a, b) => a.tag.no - b.tag.no).map(p => p.id), clues = seqd ? [] : makeClues(ids, order, P, lv);
    if (!clues) continue;
    const code = puzzles.map(p => p.tag.no).join('');
    puzzles.push({ id: 'm1', typeId: 'case_ledger', tier: 'mid', data: seqd ? { ids, clues: [], seq: order } : { ids, clues: P.shuffle(clues) }, answer: code, page: n + 1, title: C.mid.name, room: C.mid, digits: n, hints: C.midHints ? C.midHints.concat([`いちばん小さい番号は、${puzzles.find(p => p.tag.no === 1).room.short}。`]) : ['「すぐ次」や「続けて回った」のように、となり合う組が分かる行から考える。', '決まらない所は、仮に番号を置いてみて、日誌と食い違わないか確かめる。', `最初に回ったのは、${puzzles.find(p => p.tag.no === 1).room.short}。`], related: ids });
    puzzles.push({ id: 'b1', typeId: 'case_box', tier: 'big', data: { marks: [], variant: 'case', k: 0, ...(wheel ? { wheel } : {}), ...(kb ? { st: kb.st } : {}) }, answer: B, page: n + 2, title: C.big.name, room: C.big, hints: ((lv === 1 && C.bigHints1) || C.bigHints).map((t, i) => (i ? t : `「${C.mid.name}」で出した数字は、${C.tagName}の「？」に入る。${t}`)).concat([head(B)]), related: ids.concat(['m1']), ...(lv >= 4 ? { noans: true } : {}) });
    // 鍵：はじめの2部屋（やさしいは3部屋）は開いている。ほかは前の部屋の鍵で開く。日誌の部屋は残り2本、箱の部屋は日誌の鍵
    const sm = puzzles.filter(p => p.tier === 'small'), open0 = lv === 1 ? 3 : 2;
    sm.forEach((p, i) => { p.lock = i >= open0 ? [sm[i - open0].id] : null; });
    // 鍵の歯：使い終わった鍵を読む謎がある回だけ、どの鍵にも歯の形が見える
    const tp = sm.find(p => p.typeId === 'case_teeth'); let teeth = null;
    if (tp) { const kR = createRng(`${seed}:${C.id}:keys:${t}`); teeth = Object.fromEntries(puzzles.filter(p => p.tier !== 'big').map(p => [p.id, tp.lock[0] === p.id ? tp.data.t : Array.from({ length: kR.int(3, 6) }, () => kR.int(1, 5))])); }
    const m1 = puzzles.find(p => p.id === 'm1'), b1 = puzzles.find(p => p.id === 'b1'); m1.lock = sm.slice(-open0).map(p => p.id); b1.lock = ['m1'];
    puzzles.forEach(p => { p.requires = p.lock || []; p.unlockGroup = { small: 1, mid: 2, big: 3 }[p.tier]; });
    const map = makeMap(P, puzzles, null), usedArt = new Set(puzzles.map(p => p.room.art));
    const g = { case: C.id, C, rule, seed, d: D, lv, hidden: true, n, m: 1, H: 'CASE', T, B, mids: [code], smalls: sm.map(p => p.answer), puzzles, flow: 'explore', map, usedArt, k: !!ctx.k, coopRule: [], hiddenHints: [], hiddenRelated: ids, ...(teeth ? { teeth } : {}) };
    g.how = four(C.how[rule].replace(C.rule[rule], () => ruleText(g)), n);
    g.finalHints = lv >= 4 ? [] : doorHints(g, C.finalHints[rule].map(t => four(t, n))).concat([`${head(T)}`]);
    // いちばん上の段：もう一段先の答え U（扉の飾りに見える道）と、散らばった紙切れ
    if (lv >= 5) { g.inner = makeInner(g, C, createRng(`${seed}:${C.id}:inner:${t}`), K, n, U0); if (!g.inner) continue; if (!(g.slips = placeSlips(g, createRng(`${seed}:${C.id}:slips`), p => !!mechOf(p).far))) continue; g.how = (/本当の答えになる。$/.test(g.how) ? g.how.replace(/本当の答えになる。$/, `「${T}」になる。けれど、それも、まだ途中。`) : `${g.how}けれど、その言葉「${T}」も、まだ途中。`) + `扉に彫られていたのは、歩いてきた地図。${INNER[g.inner.kind].how}`; }
    if (verifyCase(g, cx).length) continue;
    return g;
  }
  return null;
}
// 札に出ている情報だけから、番号・表の答え・裏の答えを解き直す
export function verifyCase(g, ctx) {
  const err = [], C = g.C, cx = ctx.words ? ctx : { ...ctx, words: new Set(C.rooms.flatMap(r => r.words.split(' ')).concat(BANK)) }, sm = g.puzzles.filter(p => p.tier === 'small'), m1 = g.puzzles.find(p => p.id === 'm1');
  if (new Set(sm.map(p => lookOf(p.typeId.slice(5)))).size !== sm.length) err.push('似た見た目の謎が重なる ' + sm.map(p => p.typeId.slice(5)).join());
  sm.forEach(p => { let s = mechOf(p).solve(p.data, cx); if (p.tw && s.length === 1) s = s[0] === p.tw.mid ? twistOut(p.tw, s[0]) : []; if (s.length !== 1 || s[0] !== p.answer) err.push(`${p.id} ${p.typeId} ${s.join(',')}/${p.answer}`); if (p.hints.length !== 3) err.push('ヒント ' + p.id); });
  if (g.puzzles.some(p => inHints(p.hints, p.answer)) || inHints(g.finalHints, g.T)) err.push('ヒントに答えが出ている');
  const so = m1.data.seq ? [m1.data.seq] : orderSols(m1.data.ids, m1.data.clues); if (so.length !== 1) return err.concat(['日誌の答えが' + so.length + '通り']);
  const no = {}; so[0].forEach((id, i) => { no[id] = i + 1; });
  if (m1.data.ids.map(id => no[id]).join('') !== m1.answer) err.push('日誌の番号');
  const byNo = so[0].map(id => sm.find(p => p.id === id));
  const wh = g.puzzles.find(p => p.id === 'b1').data.wheel, bst = g.puzzles.find(p => p.id === 'b1').data.st;
  if (byNo.map(p => (wh ? wh[p.tag.h] : bst ? bst.face[KEY[C.key].dec(bst, p.tag.m)] : p.tag.stamp)).join('') !== g.B || (wh && new Set(wh).size !== 12)) err.push('表の答え');
  if (C.rooms.some(r => isMust(r, g.rule) && !sm.some(p => p.room.art === r.art))) err.push('かならず出す部屋が無い');
  const ws = byNo.map(p => p.answer); if (readT(C, g.rule, ws, g.B) !== g.T) err.push('裏の答え');
  if (g.inner && (readInner(g) !== g.inner.U || [g.T, g.B].includes(g.inner.U))) err.push('奥の扉の答え');
  if (g.slips && (g.slips.length !== sm.filter(p => p.tw).length || new Set(g.slips.map(s => s.seal)).size !== g.slips.length || !reachAll(g, Object.fromEntries(g.slips.map(s => [s.id, s.c]))))) err.push('紙切れの置き場所');
  const all = new Set(g.puzzles.map(p => p.answer)); if (all.has(g.T) || g.T === g.B) err.push('答えの重なり');
  // 裏の読み方を前後取りちがえても、別の「本当の答え」にはならない
  Object.keys(C.rules).forEach(r => { const o = r === g.rule ? g.T : readT(C, r, ws, g.B); if (o !== g.T && C.T[g.n].includes(o)) err.push('別の読み方でも答えになる'); });
  return err;
}

// ---- 物語：舞台の部品の文を、本編の文に差しかえる ----
const sub = (t, g, T = g.T) => t.replace(/\{B\}/g, g.B).replace(/\{T\}/g, T).replace(/\{len\}/g, String([...g.B].length)).replace(/\{rule\}/g, ruleText(g)).replace(/\{people\}/g, g.puzzles.filter(p => p.tier === 'small').map(p => p.room.who).join('、'));
export function caseStory(ST, g) {
  const C = g.C;
  // 話の途中で季節や時間が進む演出（shift）は、本編では使わない（一晩の話なのに紅葉や雪になるため）。時間は話ごとに決める
  return { ...ST, shift: null, when: whenOfTale(C), sub: C.title, prologue: ST.prologue.slice(0, 1).concat(C.prologue).map(t => sub(t, g)), good: g.inner ? [sub(C.good[0], g, g.inner.U), lastLine(g.inner.U)].concat(C.good.slice(1).map(t => sub(t, g))) : C.good.map(t => sub(t, g)), midIntro: C.midIntro, bigIntro: C.bigIntro, finalScene: g.lv >= 4 ? sub(C.finalScene.replace(/。.*$/, '。') + '刷毛でほこりを払うと、ふちに古い字が出てきた。「{rule}」', g) + (g.inner ? ' その下からは、いくつもの四角と、それをつなぐ道の飾り彫り。どこかで見た並び方だ。' : '') : C.finalScene, finalDim: g.lv >= 4 ? C.finalScene.replace(/。.*$/, '。') + 'ふちに、ほこりが固くこびりついている。' : null, foreshadow: null, announceLines: C.announce || (ST.announceLines || []).filter(t => !/端から|帰り道|連絡します/.test(t)).slice(0, 3).concat(C.hintLine ? [C.hintLine] : []) };
}
export const openLines = g => C2(g).map(t => four(sub(t, g), g.n));
const C2 = g => (g.lv >= 3 || (g.C.quiet && g.lv === 2) ? g.C.open.hard : g.C.openBy[g.rule] || g.C.open.guide);
// 箱の答え（表の答え）を最後の扉に入れたとき：不正解。物語の側に、小さな違和感だけを残す
export const nearLine = g => g.C.near;
// 偽りの結末（4段目から上で、隠し謎に気づかず答えたとき）：扉は開くが、話は終わっていない
export const falseLines = (g, v) => [(g.C.good[0].match(/^.*?(?:開いた|変わった|外れた)。/) || [g.C.good[0]])[0].replace(/\{T\}/g, v), v === g.B ? g.C.bad || g.C.near : '出ていこうとした手が、扉の飾りにふれた。', falseClue(g, v), '謎は、まだ終わっていない。'];
// 偽りの結末で分かること（次にどこを見るか）。解き直すと画面からは消えるので、手帳にも残す
export const falseClue = (g, v) => (v !== g.B ? INNER[(g.inner || {}).kind || 'pip'].clue
  : `${g.C.tagName}のすみの${g.C.wheel ? '矢印' : g.C.stampName}が教えてくれたのは、箱の答えまで。けれど、${g.C.tagWord || '札'}の言葉のほうは、まだ一度も使っていない。${g.inner ? '扉の古い字は、その言葉の読み方らしい。そして、その下の飾り彫りも、言葉の読み方に見える。' : '扉の古い字は、その言葉のことを言っていたのだ。どの順に並べ、どこの一字を拾うのかを。'}`);
// 札を手に入れたとき・部屋に入ったときの一言
// 部屋の一言：ふだんの読み方（easyRule）を匂わせる文は、別の読み方の回では other に差しかえる（誤った手がかりにしない）
export const afterOf = (g, r) => (r.other && g.rule !== g.C.easyRule ? r.other : r.after);
// 場所の説明と、謎の無い場所にいる人の台詞（本編の人物と、物語の一言にそろえる）
export const placeOf = (g, a) => { const r = g.C.rooms.find(x => x.art === a.art), d = PLACE[g.C.id] && PLACE[g.C.id][a.art]; return { ...a, desc: d || a.desc, npc: r && a.npc ? { ...a.npc, name: r.who, lines: [afterOf(g, r)] } : a.npc }; };
export const roomLines = p => (p.room && p.room.seen ? [{ t: `${p.room.seen}そばで、${p.room.who}が様子を見ている。` }] : p.room && p.room.talk ? [{ who: p.room.who, t: p.room.talk }] : []);
// 札のすみの絵は、1枚ごとにちがう。2枚目からは、前の札とくらべて言う
const markLine = (g, p, S) => { const nm = g.C.wheel ? '2本の矢印' : g.C.stampName, m = q => JSON.stringify(g.C.wheel ? q.tag.h : q.tag.m), o = S ? g.puzzles.filter(q => q.tier === 'small' && q.id !== p.id && S.solved[q.id]) : []; return !o.length ? `すみに、${nm}。` : o.some(q => m(q) === m(p)) ? `すみの${nm}は、前にも見た形だ。` : o.length === 1 ? `すみの${nm}は、さっきの${g.C.tagWord || '札'}とちがう。` : o.length + 1 === g.puzzles.filter(q => q.tier === 'small').length ? `これで、${nm}もそろった。` : o.length === 2 ? `すみに、また別の${nm}。` : `${nm}は、これで${o.length + 1}つ目。`; };
export const afterLines = (g, p, S) => p.tier === 'small' ? [...(g.C.lights ? [{ t: `${p.room.short}に、灯りが戻った。` }] : []), { t: g.C.wheel ? `${g.C.tagName}を手帳にはさんだ。「${p.answer}」。${markLine(g, p, S)}` : g.C.key ? `${g.C.tagName}を手帳にはさんだ。「${p.answer}」。${markLine(g, p, S)}` : `${g.C.tagName}を手帳にはさんだ。「${p.answer}」。${g.C.stampName}は「${p.tag.stamp}」。` }, { who: p.room.who, t: afterOf(g, p.room) }]
  : p.tier === 'mid' ? [{ t: g.lv <= 2 ? `${g.C.tagName}の番号が分かった。かすれた所に、書き入れておこう。` : `「${[...p.answer].join('・')}」。この数字、覚えておこう。` }] : openLines(g).map(t => ({ t }));

// ---- 札の一覧（手帳・箱・正面扉に出す） ----
// 札の番号：日誌で出した数字は、自動では札に付かない。箱や扉や手帳に並ぶ札の「？」に、自分で入れる（S.nos。全部合うと決まる）。
// 番号を入れずに箱を解いた人には、そこで番号が付く
export const nosKnown = S => !!(S.nosOk || S.solved.b1);
export const nosReady = S => !!S.solved.m1 && !nosKnown(S);
const noText = (g, v) => g.C.noName.replace('{n}', v || '？');
const noBtn = (A, p, inner = '', tag = '') => { const v = (A.S.nos || {})[p.id] || '', [a, z] = A.G.C.noName.split('{n}'); return `<label class="nob${tag}${noDup(A.S, p.id) ? ' dup' : ''}"><b class="nov">${A.esc(a)}<input data-no="${p.id}" inputmode="numeric" autocomplete="off" enterkeyhint="next" placeholder="？" value="${v}" aria-label="${A.esc(p.room.short)}の${A.esc(A.G.C.tagWord || '札')}の番号">${A.esc(z)}</b>${inner}</label>`; };
const noDup = (S, id) => { const N = S.nos || {}; return !!N[id] && Object.keys(N).some(k => k !== id && N[k] === N[id]); };
// 数字を1つ入れる（0 は消す）。そろって合っていれば 'ok'、そろったのに合っていなければ 'ng'
export function putNo(A, id, v) {
  const { G, S } = A, sm = G.puzzles.filter(p => p.tier === 'small'); if (!nosReady(S)) return '';
  S.nos = { ...(S.nos || {}), [id]: v >= 1 && v <= sm.length ? v : 0 };
  if (sm.every(p => S.nos[p.id] === p.tag.no)) { S.nosOk = true; return 'ok'; }
  return sm.every(p => S.nos[p.id]) ? 'ng' : 'put';
}
export const noState = (A, id) => ({ v: (A.S.nos || {})[id] || '', dup: noDup(A.S, id) });
export function tagsHtml(A, big) {
  const { G, S, esc } = A, knowNo = nosKnown(S), ask = nosReady(S), sm = G.puzzles.filter(p => p.tier === 'small');
  // 番号が分かったら、どの段でも番号の順に並べる（回によって並びがちがうと、迷うため）
  const list = knowNo ? sm.slice().sort((a, b) => a.tag.no - b.tag.no) : sm;
  return `<div class="cs-tl${big ? ' big' : ''}">${list.map(p => { const got = S.solved[p.id]; return `<div class="cs-tag${got ? '' : ' none'} l${[...p.answer].length}"><span class="no">${got && ask ? noBtn(A, p, `<span>${esc(p.room.short)}</span>`) : (got && knowNo ? esc(noText(G, p.tag.no)) + '<br>' : '') + esc(p.room.short)}</span><b>${got ? [...p.answer].map(c => `<i>${esc(c)}</i>`).join('') : 'まだ無い'}</b><span class="st">${got ? (G.C.wheel ? arrows(p.tag.h, 36) : G.C.key ? markHtml(G.C.key, p.tag.m, 38, G.puzzles.find(q => q.id === 'b1').data.st) : esc(p.tag.stamp)) : ''}</span></div>`; }).join('')}</div>`;
}
// 別の場所にある物（ふた部屋で1問・背景の字）
const farAt = (G, c, m) => (G.farAll || []).filter(p => p.far === c && mechOf(p).far === m);
export const sheetsAt = (G, cells) => (G.farAll || []).filter(p => cells.includes(p.far) && mechOf(p).far === 'sheet').map(p => sheetHtml(p.data)).join('');
const sceneAt = (A, c) => { const w = A.G._world, ar = w && w.area[c], sc = ar && sceneOf(A.ST, ar, A.S.night); return sc && { ...sc, pt: SPOTS[sc.src.slice(11, -5) + '/' + sc.k] }; };
const farScene = (A, p) => { const s = mechOf(p).far === 'scene' && sceneAt(A, p.far); return s && s.pt ? s : null; };
// 背景の字：その場所の絵の、決まった所に書いてある
export const marksAt = (A, c) => { const [p] = farAt(A.G, c, 'scene'), s = p && farScene(A, p); return s ? spotMarks(p.data, s.pt) : ''; };
export const teethOf = (G, id) => (G.teeth && G.teeth[id] ? keySvg(G.teeth[id], 126) : '');
// 日誌の番号の欄：数字を打つと、下の答え欄にもそのまま入る（ui/app.js の data-dig）。解いた日誌の写しには、出した数字を残す
const digBox = (A, q) => (A.S.solved.m1 ? `<b>${q.tag.no}</b>` : `<input class="dig" data-dig="${q.id}" inputmode="numeric" autocomplete="off" enterkeyhint="next" placeholder="？" aria-label="${A.esc(q.room.short)}の番号">`);
export function caseBody(A, p) {
  const { G, S, esc } = A, C = G.C, h = { esc };
  if (p.tier === 'small' && p.far) { h.found = (S.seen || [0]).includes(p.far); h.scene = farScene(A, p); }
  if (p.tier === 'small') return `<div class="cs">${mechOf(p).view(p.data, h, p.room.th || {})}</div>${p.tw ? twistHtml(p.tw, esc) : ''}`;
  if (p.tier === 'mid' && p.data.seq) return `<div class="cs"><p class="cs-say">${esc((G.lv === 1 && C.midEasy) || C.midAsk)}</p>${G.lv > 1 && C.midIntro ? `<p class="cs-pre">${esc(C.midIntro)}</p>` : ''}
      <div class="cs-nos cs-night${C.trace ? ' day' : ''}" data-n="${p.digits}">${p.data.ids.map(id => { const q = G.puzzles.find(x => x.id === id); return `<label class="cs-no">${C.trace ? TRACE[C.trace](q.tag.no, p.digits) : blink(q.tag.no)}<span>${esc(q.room.short).replace(/(の|観測|職員室)(?=.)/, '$1<wbr>')}</span>${digBox(A, q)}</label>`; }).join('')}</div></div>`;
  if (p.tier === 'mid') {
    const nm = id => G.puzzles.find(q => q.id === id).room.short;
    return `<div class="cs"><p class="cs-say">${esc(C.midAsk)}</p><ul class="cs-log">${p.data.clues.map(c => `<li>${esc(clueText(c, nm))}</li>`).join('')}</ul>
      <div class="cs-nos" data-n="${p.digits}">${p.data.ids.map(id => { const q = G.puzzles.find(q => q.id === id); return `<label class="cs-no"><span>${esc(q.room.short)}</span>${digBox(A, q)}</label>`; }).join('')}</div></div>`;
  }
  if (p.data.st) { const ls = G.puzzles.filter(q => q.tier === 'small'), l2 = nosKnown(S) ? ls.slice().sort((a, b) => a.tag.no - b.tag.no) : ls, k = KEY[C.key];
    return `<div class="cs cs-big lid k-${C.key || 'wheel'}"><p class="cs-letter">${esc((G.lv === 1 && C.bigEasy) || C.bigAsk)}</p><div class="cs-lf">${k.board(p.data.st, h, true)}</div><div class="cs-rt"><div class="cs-tix">${l2.map(q => nosReady(S) ? noBtn(A, q, `<small>${esc(q.room.short)}</small>${k.draw(q.tag.m, 50, p.data.st)}`, ' tix') : `<span><small>${esc(noText(G, q.tag.no))}</small><small class="rm">${esc(q.room.short)}</small>${k.draw(q.tag.m, 50, p.data.st)}</span>`).join('')}</div></div></div>`; }
  if (p.data.wheel) { const ls = G.puzzles.filter(q => q.tier === 'small'), l2 = nosKnown(S) ? ls.slice().sort((a, b) => a.tag.no - b.tag.no) : ls;
    return `<div class="cs cs-big lid k-${C.key || 'wheel'}"><p class="cs-letter">${esc((G.lv === 1 && C.bigEasy) || C.bigAsk)}</p>${ring12(p.data.wheel, h, { wheel: true, size: 200, label: '字のついた12のゴンドラがある大観覧車' })}<div class="cs-tix">${l2.map(q => nosReady(S) ? noBtn(A, q, `<small>${esc(q.room.short)}</small>${arrows(q.tag.h, 54)}`, ' tix') : `<span><small>${esc(noText(G, q.tag.no))}</small><small class="rm">${esc(q.room.short)}</small>${arrows(q.tag.h, 54)}</span>`).join('')}</div></div>`; }
  return `<div class="cs"><p class="cs-letter">${esc(C.bigAsk)}</p><p class="cs-lab">手帳にはさんだ${esc(C.tagName)}</p>${tagsHtml(A, true)}</div>`;
}
// 水に映った影絵：押すと、紙ごと上下に返る
TOYS.cs_flip = el => { const up = el.classList.toggle('up'); el.dataset.v = up ? 1 : 0; };

// 箱が開いたあとの箱の中（ここで、同じ札をもう一度見くらべる）
export const openedHtml = A => `<section class="card cscard2"><header><h3>${A.esc(A.G.C.big.openName || 'ふたの裏')}</h3></header><div class="fit"><div class="fitin"><div class="cs"><p class="cs-letter">${openLines(A.G).slice(1).map(A.esc).join('<br>')}</p></div></div></div><button class="pri wide" data-pane="final">${A.esc(A.G.C.toFinal || '正面の扉へ')}</button></section>`;
