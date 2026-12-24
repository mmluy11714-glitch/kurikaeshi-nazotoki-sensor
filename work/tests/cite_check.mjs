// node tests/cite_check.mjs … 文の指示（cite）形の中謎の割合と例を出す
import { readFileSync } from 'node:fs';
import { makeCtx } from '../src/core/data.js';
import { generate } from '../src/core/engine.js';
import { extract, convert } from '../src/puzzles/index.js';
const here = new URL('.', import.meta.url);
const J = f => JSON.parse(readFileSync(new URL('../data/' + f, here), 'utf8'));
const EX = ['emoji_words', 'homophones', 'associations', 'categories', 'goro', 'opposites'];
const ctx = makeCtx({ dict: J('dict_words.json'), tables: J('tables_kana.json'), story: J('story_parts.json'), extra: Object.fromEntries(EX.map(n => [n, J('dicts/dict_' + n + '.json')])) }, { k: false });
for (const d of ['easy', 'normal', 'hard']) {
  let mid = 0, cite = 0, ex = null;
  for (let i = 0; i < 100; i++) {
    const g = generate('T' + i, ctx, { d }); if (!g) continue;
    for (const p of g.puzzles.filter(q => q.typeId === 'extract')) { mid++; if (p.data.style === 'cite') { cite++; if (!ex) { const sm = g.puzzles.filter(q => q.tier === 'small'); const rows = sm.map(q => ({ label: q.title, word: q.answer, len: [...q.answer].length })); ex = extract.view(p.data, { esc: s => s }, rows).replace(/<[^>]+>/g, ' ') + ' 答え=' + p.answer; } } }
  }
  let cvn = 0, cx = null;
  for (let i = 0; i < 100; i++) { const g = generate('T' + i, ctx, { d }); if (!g) continue; for (const p of g.puzzles.filter(q => q.typeId === 'convert')) { cvn++; if (!cx) { const sm = g.puzzles.filter(q => q.tier === 'small'); cx = convert.view(p.data, { esc: x => x }, sm.map(q => ({ label: q.title, word: q.answer, len: 1 }))).replace(/<[^>]+>/g, ' ') + ' 元=' + sm[p.data.i].answer + ' 答え=' + p.answer; } } }
  console.log(d, '言葉をかえる', cvn, cx || '');
  console.log(d, `印拾い${mid}／文の指示${cite}`, ex || '');
}
