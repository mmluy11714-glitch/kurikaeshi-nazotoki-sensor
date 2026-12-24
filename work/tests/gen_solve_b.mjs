// node tests/gen_solve_b.mjs 型id… … 指定の型を各300種 gen→solve（答えが1つに決まる）→view で確かめる
import { readFileSync } from 'node:fs';
import { makeCtx } from '../src/core/data.js';
import { createRng } from '../src/core/prng.js';
import { TYPE } from '../src/puzzles/index.js';
const here = new URL('.', import.meta.url);
const J = f => JSON.parse(readFileSync(new URL('../data/' + f, here), 'utf8'));
const EX = ['emoji_words', 'homophones', 'associations', 'categories', 'goro', 'opposites'];
const data = { dict: J('dict_words.json'), tables: J('tables_kana.json'), story: J('story_parts.json'), extra: Object.fromEntries(EX.map(n => [n, J('dicts/dict_' + n + '.json')])) };
const ctx = makeCtx(data, { k: true }); const esc = s => String(s).replace(/&/g, '&amp;');
let errs = 0;
for (const id of process.argv.slice(2)) {
  const ty = TYPE[id]; const words = ctx.dict.list.filter(e => ty.ok(e.kana, ctx)).map(e => e.kana); let made = 0, bad = 0;
  for (let i = 0; i < 300; i++) {
    const w = words[(i * 131) % words.length]; let d = null; for (let r = 0; r < 3 && !d; r++) d = ty.gen(w, createRng(`G${i}:${r}`), ctx); if (!d) continue; made++;
    const s = ty.solve(d, ctx); if (s.length !== 1 || s[0] !== w) { bad++; if (bad < 3) console.log('  NG', id, w, s); continue; }
    const v = ty.view(d, { esc, story: false, n: 1, share: () => true, other: () => '' }); if (typeof v !== 'string' || !v) bad++;
  }
  errs += bad; console.log(id.padEnd(12), '生成', made + '/300', 'エラー', bad);
}
process.exitCode = errs ? 1 : 0;
