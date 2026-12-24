// node tests/verify_seeds.mjs [件数] [--k] [--update-golden]
// 多数の種×むずかしさ3段階（easy・normal・hard）と黄金シード4本で、作れること・答えが1つに決まること・隠し謎（hard）に届くことを確かめる
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { makeCtx } from '../src/core/data.js';

import { generate, verify, solveHidden, foreshadowOf, hiddenSources } from '../src/core/engine.js';
import { judgeFinal } from '../src/core/judge.js';
import { TYPE } from '../src/puzzles/index.js';
const here = new URL('.', import.meta.url);
const J = f => JSON.parse(readFileSync(new URL('../data/' + f, here), 'utf8'));
import { EXTRA_DICTS } from '../src/core/data.js';
const EX = EXTRA_DICTS; // 本番と同じ辞書で検査する
const data = { dict: J('dict_words.json'), tables: J('tables_kana.json'), story: J('story_parts.json'), extra: Object.fromEntries(EX.map(n => [n, J('dicts/dict_' + n + '.json')])) };
const KMODE = process.argv.includes('--k');
const ctx = makeCtx(data, { k: KMODE });
const N = +process.argv[2] || 200;
console.log('知識を使う謎：' + (KMODE ? '出す' : '出さない'));
const stat = { types: {}, H: {}, flow: {}, big: {}, n: {}, lv: { easy: {}, normal: {}, hard: {} }, sLen: { easy: {}, normal: {}, hard: {} } }; const errs = []; let crash = 0, nulls = 0, ms = 0, runs = 0;
const add = (o, k) => (o[k] = (o[k] || 0) + 1);
function check(seed, opts) {
  const t0 = Date.now(); let g; runs++;
  const D = opts.d || 'normal';
  try { g = generate(seed, ctx, opts); } catch (e) { crash++; errs.push(`${seed} ${D} crash ${e.stack.split('\n').slice(0, 2).join(' ')}`); return null; }
  ms += Date.now() - t0;
  if (!g) { nulls++; errs.push(seed + ' ' + D + ' 作れなかった'); return null; }
  const E = m => errs.push(`${seed} ${D} ${m}`);
  const e = verify(g, ctx); if (e.length) E(e.join(' | '));
  // 大謎は前の謎の答えから材料を拾う（▲がこれまでの答えの中にある）
  { const b = g.puzzles.find(p => p.tier === 'big'); if (!b || !b.data.marks.length || b.data.marks.some(m => m.i >= g.puzzles.filter(p => p.tier !== 'big').length)) E('大謎が前の答えを使っていない'); }
  const sm = g.puzzles.filter(p => p.tier === 'small');
  if (D === 'hard') {
    if (!g.hidden) E('hard なのに隠し謎がない');
    if (solveHidden(g) !== g.T) E('隠し謎に届かない');
    // 伏線の一文（物語の始まりに置く）と回収の一文がある
    const fs = foreshadowOf(g); if (!fs || !fs.plant || !fs.recall) E('物語の伏線がない');
    // 隠し謎の材料はすべて小謎・中謎の残り物で、解いたあと手帳に「ひとこと」が残る
    const src = hiddenSources(g); if (!src.length || src.some(id => { const p = g.puzzles.find(q => q.id === id); return !p || p.tier === 'big' || !p.note; })) E('隠し謎の材料が前の謎の残り物でない');
    if (g.H === 'HD') { const nt = g.map && g.map.night || {}; const cells = Object.keys(nt).map(i => g.map.cells[i]); if (!cells.length || !cells.every(c => c.pid)) E('夜の文字が謎の部屋にない'); }
    if (g.hiddenHints.length) E('隠し謎にヒントがある');
    if (judgeFinal(g, g.T) !== 'TRUE_CLEAR' || judgeFinal(g, g.B) !== 'FALSE_END') E('判定');
    if (sm.filter(p => (TYPE[p.typeId].lv || 2) === 3).length > 2) E('hard の小謎に lv3 が3つ以上');
  } else {
    if (g.hidden || g.T !== g.B) E('隠し謎なしの回に隠し謎');
    if (g.puzzles.some(p => p.note)) E('隠し謎なしの回にひとこと');
    if (judgeFinal(g, g.B) !== 'TRUE_CLEAR') E('判定');
    if (D === 'easy' && sm.some(p => [...p.answer].length > 3)) E('easy の答えが長い');
  }
  for (const p of g.puzzles) if (p.tier !== 'big' && judgeFinal(g, p.answer) !== 'SUB_HINT') E('途中の答えの扱い ' + p.id);
  if (JSON.stringify(g.puzzles.map(p => p.answer)) !== JSON.stringify(generate(seed, ctx, opts).puzzles.map(p => p.answer))) E('同じ種で結果が変わる');
  g.puzzles.forEach(p => add(stat.types, p.typeId)); add(stat.H, g.H); add(stat.flow, g.flow); add(stat.big, g.bigVar); add(stat.n, D + g.n);
  sm.forEach(p => { add(stat.lv[D], TYPE[p.typeId].lv || 2); add(stat.sLen[D], [...p.answer].length); });
  return g;
}
const DS = ['easy', 'normal', 'hard'];
for (let i = 0; i < N; i++) for (const d of DS) check('S' + (i * 7919 + 13).toString(36), { d });
// 舞台に合う言葉を優先したとき（画面では舞台の prefer を渡す）も、同じ検算を通る
const PREFS = [['もの', '時間'], ['食べ物'], ['ことば', 'もの'], ['自然', '場所'], ['自然'], ['場所', 'もの', '動物'], ['自然', '動物'], ['もの', '場所']];
let prefHit = 0, prefAll = 0;
for (let i = 0; i < Math.min(N, 160); i++) { const pr = PREFS[i % PREFS.length]; const g = check('P' + (i * 104729 + 7).toString(36), { prefer: pr, d: DS[i % 3] }); if (g) g.puzzles.filter(p => p.tier === 'small').forEach(p => { prefAll++; const e = ctx.dict.full.find(x => x.kana === p.answer); if (e && pr.includes(e.tags[0])) prefHit++; }); }
// 探索と部屋だけの舞台（f=room）
for (let i = 0; i < Math.min(N, 60); i++) check('R' + i, { f: i % 2 ? 'room' : 'explore', d: DS[i % 3] });
console.log(`舞台に合う言葉の割合：${Math.round(prefHit / Math.max(1, prefAll) * 100)}%`);
// 黄金シード：ソロ・協力・高難度・初級。答えの並びを記録し、変わったら知らせる（型や辞書を変えたときに見る）
const GOLD = [['GOLD-SOLO', {}], ['GOLD-COOP', {}], ['GOLD-HARD', { d: 'hard' }], ['GOLD-EASY', { d: 'easy' }]];
const snapPath = new URL(KMODE ? 'golden_k.json' : 'golden.json', here);
const old = existsSync(snapPath) ? JSON.parse(readFileSync(snapPath, 'utf8')) : {};
const snap = {}; const changed = [];
for (const [s, o] of GOLD) { const g = check(s, o); if (g) { snap[s] = g.puzzles.map(p => `${p.id}:${p.typeId}:${p.answer}`).concat(['T:' + g.T, 'B:' + g.B, 'H:' + g.H]); if (JSON.stringify(old[s]) !== JSON.stringify(snap[s])) changed.push(s); } }
if (process.argv.includes('--update-golden') || !existsSync(snapPath)) writeFileSync(snapPath, JSON.stringify(snap, null, 1));
console.log(JSON.stringify({ H: stat.H, flow: stat.flow, big: stat.big, n: stat.n, lv: stat.lv, sLen: stat.sLen }));
console.log('出た型の数：' + Object.keys(stat.types).length);
console.log(`検算 ${runs}回（種 ${N}×3段階＋舞台・探索・黄金）　クラッシュ ${crash}　作れず ${nulls}　検算エラー ${errs.length}　平均 ${Math.round(ms / runs)}ms　黄金シードの変化 ${changed.length ? changed.join(',') : 'なし'}`);
if (errs.length) { console.log(errs.slice(0, 20).join('\n')); process.exitCode = 1; }
