// node tests/dump_view.mjs 型id [件数] … 型の view の本文（タグ除去）と答えを並べる
import { readFileSync } from 'node:fs';
import { makeCtx } from '../src/core/data.js';
import { createRng } from '../src/core/prng.js';
import { TYPE } from '../src/puzzles/index.js';
const here = new URL('.', import.meta.url);
const J = f => JSON.parse(readFileSync(new URL('../data/' + f, here), 'utf8'));
const EX = ['emoji_words', 'homophones', 'associations', 'categories', 'goro', 'opposites'];
const data = { dict: J('dict_words.json'), tables: J('tables_kana.json'), story: J('story_parts.json'), extra: Object.fromEntries(EX.map(n => [n, J('dicts/dict_' + n + '.json')])) };
const ctx = makeCtx(data, { k: true });
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const ty = TYPE[process.argv[2]]; const n = +process.argv[3] || 5; const raw = process.argv.includes('--raw');
const words = ctx.dict.list.filter(e => ty.ok(e.kana, ctx)).map(e => e.kana);
for (let i = 0; i < n; i++) {
  const w = words[(i * 977) % words.length]; const d = ty.gen(w, createRng('D' + i), ctx); if (!d) continue;
  const v = ty.view(d, { esc, story: false, n: 1, share: () => true, other: () => '' });
  console.log(`--- 答え:${w}\n` + (raw ? v : v.replace(/<style[\s\S]*?<\/style>/g, '').replace(/<\/(div|p|tr|li)>/g, '\n').replace(/<[^>]*>/g, ' ').replace(/[ \t]+/g, ' ').replace(/\n\s*\n/g, '\n')));
}
