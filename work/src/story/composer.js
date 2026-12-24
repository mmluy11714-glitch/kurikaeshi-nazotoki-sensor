// 物語：前回と同じものは出さない。差し込み口 {{false}} {{true}} {{submitted}} {{windows}}
import { createRng } from '../core/prng.js';
export function pickStory(stories, seed, lastId) {
  const R = createRng(seed + ':story');
  const c = stories.filter(s => s.id !== lastId);
  return R.pick(c.length ? c : stories);
}
// 部品方式の物語：舞台（base）に、導入・事件・転機・結末を種で組み合わせる
// どの部品も gives（出す事柄）・needs（前に出ている必要がある事柄）・bans（出ていてはいけない事柄）を持ち、
// 合わない組み合わせは選ばない（人物が「姿を消した」のに「待っている」、などの食い違いを防ぐ）
// 舞台の vars（{{place}} {{keeper}} {{lock}} {{slot}} {{opens}}）を埋め、答えの差し込み口（{{true}} など）は残す
const txt = x => (typeof x === 'string' ? x : x.text);
const giv = x => (x && typeof x === 'object' && x.gives) || [];
export function storyOk(base, parts, p) {
  const inc = parts.incidents[p.inc], tw = (parts.twists || [])[p.tw], end = parts.endings[p.end];
  const intro = base.intros[p.i];
  const have = new Set([...(base.tags || []), ...giv(intro), ...giv(inc), ...giv(base.clue)]);
  const ok = part => part && (part.needs || []).every(f => have.has(f)) && !(part.bans || []).some(f => have.has(f));
  if (!ok(inc)) return false;
  if (have.has('keeperHere') && have.has('keeperAway')) return false;
  return (!tw || ok(tw)) && ok(end);
}
// 合う組み合わせを全部数える（舞台ごと）
export function storyPicks(base, parts) {
  const out = [], T = (parts.twists || [null]).length;
  for (let i = 0; i < base.intros.length; i++) for (let inc = 0; inc < parts.incidents.length; inc++) for (let tw = 0; tw < T; tw++) for (let end = 0; end < parts.endings.length; end++) { const p = { i, inc, tw, end }; if (storyOk(base, parts, p)) out.push(p); }
  return out;
}
// 舞台の「場所の説明」と「人物の台詞」は、候補（descAlt・npc.linesAlt）があれば種で1つ選ぶ。同じ種なら同じ文になる
export function varyStage(st, seed) {
  if (!st || !st.areas) return st;
  const R = createRng(`${seed}:sv:${st.id}`);
  const vary = a => {
    const o = { ...a };
    if (a.descAlt && a.descAlt.length) o.desc = R.pick([a.desc, ...a.descAlt]);
    if (a.npc && a.npc.linesAlt && a.npc.linesAlt.length) o.npc = { ...a.npc, lines: R.pick([a.npc.lines, ...a.npc.linesAlt]) };
    return o;
  };
  return { ...st, start: vary(st.start), areas: st.areas.map(vary) };
}
export function composeStory(base, parts, seed, pick, avoidInc) {
  if (!parts || !base.intros) return base;
  let p = pick;
  if (!p) {
    const all = storyPicks(base, parts), alt = all.filter(q => parts.incidents[q.inc].id !== avoidInc);
    const pool = alt.length ? alt : all;
    p = pool[createRng(seed + ':parts').int(0, pool.length - 1)];
  }
  // 舞台ごとに書いた物語（arcs）があれば、事件・結末をそれに差し替える（約7割。種で決まる）。選んだ番号は pick に残す
  const arcs = ((parts.arcs || {})[String(base.id || '').split('_')[0]]) || [];
  if (p.arc === undefined) { const AR = createRng(seed + ':arc'); p = Object.assign({}, p, { arc: arcs.length && AR() < 0.7 ? AR.int(0, arcs.length - 1) : -1 }); }
  const arc = p.arc >= 0 ? arcs[p.arc] : null;
  const inc = parts.incidents[p.inc], end = parts.endings[p.end], tw = (parts.twists || [])[p.tw];
  const V = Object.assign({}, base.vars, { goodLine: inc.goodLine });
  const sub = t => { let x = t; for (let n = 0; n < 2; n++) x = x.replace(/\{\{(place|keeper|lock|slot|opens|goodLine)\}\}/g, (m, k) => V[k]); return x; };
  return Object.assign({}, base, { sub: arc ? '' : inc.name, pick: p, prologue: [txt(base.intros[p.i]), arc ? arc.text : inc.text, txt(base.clue) + (base.numLine ? base.numLine : '')].map(sub), good: (arc ? arc.good : end.good).map(sub), bad: (arc ? arc.bad : end.bad).map(sub), midIntro: sub(base.midIntro + (arc ? ' ' + arc.mid : tw ? ' ' + tw.text : '')), finalScene: sub(base.finalScene) });
}
// 伏線と回収を必ず入れる：始まりの最後に plant、真の結末の最後の一文の前に recall、偽の結末の最後の一文の前に retry
export function withForeshadow(st, fs) {
  if (!fs || !st.prologue) return st;
  const ins = (arr, t) => arr.slice(0, -1).concat([t, arr[arr.length - 1]]);
  return Object.assign({}, st, { foreshadow: fs, prologue: st.prologue.concat([fs.plant]), good: ins(st.good, fs.recall), bad: ins(st.bad, fs.retry) });
}
export const partsCount = (base, parts) => storyPicks(base, parts).length;
const KNUM = ['〇', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
export function fill(text, g, submitted) {
  const bk = g.puzzles && g.puzzles.find(p => p.tier === 'big');
  return text.replace(/\{\{k\}\}/g, KNUM[bk && bk.data && bk.data.k || 0] || '').replace(/\{\{submitted\}\}/g, submitted || g.B).replace(/\{\{false\}\}/g, g.B).replace(/\{\{true\}\}/g, g.T).replace(/\{\{windows\}\}/g, String([...g.T].length));
}
// 思い出の設定（遊ぶ人の名前1〜4人・場所や出来事）。誰が遊んでもよいよう、特定の関係を前提にしない文にする。空なら何も出さない
export const memoNames = memo => (memo ? (memo.names || [memo.n1, memo.n2]) : []).map(x => (x || '').trim()).filter(Boolean).slice(0, 4);
const joinNames = ns => ns.length <= 1 ? (ns[0] || '') : ns.slice(0, -1).join('、') + 'と' + ns[ns.length - 1];
export function memoLine(memo) {
  const ns = memoNames(memo); if (!ns.length) return '';
  const pl = (memo.place || '').trim();
  return `${joinNames(ns)}${pl ? `にとっての「${pl}」のように、` : 'にとって、'}今日の謎解きも、忘れられない一日になるだろう。`;
}
export function memoOpen(memo) {
  const ns = memoNames(memo); if (!ns.length) return '';
  return `（${joinNames(ns)}の物語）`;
}
