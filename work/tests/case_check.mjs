// node tests/case_check.mjs [件数]  本編（舞台ごとに作り込んだ回）：作れる・答えが1つ・型と言葉の散らばり
import { readFileSync } from 'node:fs';
import { makeCtx, EXTRA_DICTS as EX } from '../src/core/data.js';
import { CASES, generateCase, verifyCase, caseStory, openLines } from '../src/cases/index.js';
import { taleList } from '../src/cases/tale.js';
import { MECH } from '../src/cases/mech.js';
const J = f => JSON.parse(readFileSync(new URL('../data/' + f, import.meta.url), 'utf8'));
const ctx = makeCtx({ dict: J('dict_words.json'), tables: J('tables_kana.json'), story: J('story_parts.json'), extra: Object.fromEntries(EX.map(n => [n, J('dicts/dict_' + n + '.json')])) }, { k: false, env: { sense: process.env.SENSE === 'sit' ? 'it' : !!process.env.SENSE } });
const N = +process.argv[2] || 200, only = process.argv[3], stages = J('stages.json').stages; let bad = 0;
for (const C of Object.values(CASES)) {
  if (only && C.id !== only) continue;
  const st = stages.find(s => s.id === C.id), arts = new Set(st.areas.map(a => a.art)); for (const r of C.rooms.concat([C.mid, C.big])) if (!arts.has(r.art)) { bad++; console.log(C.id, '場所が無い', r.art); }
  for (const r of C.rooms) { const ng = r.words.split(' ').filter(w => !ctx.K.ok(w)); if (ng.length) { bad++; console.log(C.id, r.art, '使えない字', ng.join(' ')); } }
  for (const V of taleList(C)) for (const n of [4, 5]) for (const w of V.T[n].concat(V.B[n])) if (!ctx.K.ok(w) || [...w].length !== n) { bad++; console.log(C.id, V.tale || 'base', '答えの字', w); }
  // 話ごと：全部の段で作れて、用意した答えがどれも使えて、差し込みの残りや、文の中への答えの漏れが無い
  for (const V of C.tales || []) for (const d of ['intro', 'easy', 'normal', 'hard', 'master']) {
    const T = {}, B = {}; let nul = 0; const M = Math.max(4, Math.ceil(N / 2));
    for (let i = 0; i < M; i++) { const g = generateCase(C, 't' + i, ctx, { d, tale: V.tale }); if (!g) { nul++; continue; } const e = verifyCase(g, ctx); if (e.length) { bad++; console.log(C.id, V.tale, d, i, e.join('|')); } T[g.T] = (T[g.T] || 0) + 1; B[g.B] = 1; const st = caseStory({ prologue: ['x'], announceLines: [] }, g), t = st.prologue.concat(st.good, openLines(g)).join(''); if (g.lv >= 4 && !st.finalScene.includes(g.C.rule[g.rule])) { bad++; console.log(C.id, V.tale, d, '扉の彫り字が、この話の読み方でない'); } if (g.inner && !st.good.some(x => x.startsWith(`「${g.inner.U}」`))) { bad++; console.log(C.id, V.tale, d, '奥の答えを受ける文が無い', g.inner.U); } if (/端から順/.test((st.announceLines || []).join())) { bad++; console.log(C.id, V.tale, d, '別の話の放送'); } if (/[{}]|undefined/.test(t)) { bad++; console.log(C.id, V.tale, '差し込みの残り', t.match(/.{8}([{}]|undefined).{8}/)?.[0]); } if (openLines(g).join('').includes(g.T) || st.prologue.join('').includes(g.B)) { bad++; console.log(C.id, V.tale, '文に答えが出ている', g.B, g.T); } }
    if (nul) { bad += nul; console.log(C.id, V.tale, d, '作れず', nul + '/' + M); }
    if (d === 'normal' && N >= 20) console.log('  ', V.tale, V.title, JSON.stringify(T));
  }
  for (const d of ['intro', 'easy', 'normal', 'hard', 'master']) {
    const T = {}, RU = {}, W = {}, M = {}, keys = new Set(); let nul = 0, ms = 0, mx = 0;
    for (let i = 0; i < N; i++) { const t0 = Date.now(), g = generateCase(C, 'c' + i, ctx, { d }), dt = Date.now() - t0; ms += dt; mx = Math.max(mx, dt); if (!g) { nul++; continue; } const e = verifyCase(g, ctx); if (e.length) { bad++; console.log(C.id, d, i, e.join('|')); }
      T[g.T] = (T[g.T] || 0) + 1; RU[g.rule] = (RU[g.rule] || 0) + 1; keys.add(g.T + g.B + g.smalls.slice().sort().join()); g.puzzles.filter(p => p.tier === 'small').forEach(p => { W[p.answer] = (W[p.answer] || 0) + 1; M[p.typeId] = (M[p.typeId] || 0) + 1; const html = MECH[p.typeId.slice(5)].view(p.data, { esc: x => x }, p.room.th || {}); if (html.replace(/<p class="cs-say">.*?<\/p>/g, '').replace(/<[^>]*>/g, '').replace(/\s+/g, '').includes(p.answer)) { bad++; console.log('答えが盤に出ている', p.typeId, p.answer); } }); }
    if (nul) bad += nul; console.log(C.id, d, `作れず${nul} 平均${Math.round(ms / N)}ms 最大${mx}ms 別の回${keys.size}/${N} 部屋の答え${Object.keys(W).length}語 多い順${Object.entries(W).sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => x[0] + x[1]).join('・')}`, '読み方', JSON.stringify(RU), JSON.stringify(T), JSON.stringify(M));
  }
}
console.log('エラー', bad); process.exit(bad ? 1 : 0);
