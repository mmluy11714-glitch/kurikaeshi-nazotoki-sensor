// node tests/coop_share.mjs [件数] … 協力のとき、手がかりが人ごとに分かれる小謎の割合
import { readFileSync } from 'node:fs';
import { makeCtx, EXTRA_DICTS } from '../src/core/data.js';
import { generate } from '../src/core/engine.js';
import { SMALL_TYPES } from '../src/puzzles/index.js';
const here = new URL('.', import.meta.url), J = f => JSON.parse(readFileSync(new URL('../data/' + f, here), 'utf8'));
const ctx = makeCtx({ dict: J('dict_words.json'), tables: J('tables_kana.json'), story: J('story_parts.json'), extra: Object.fromEntries(EXTRA_DICTS.map(n => [n, J('dicts/dict_' + n + '.json')])) }, { k: false });
const sh = new Set(SMALL_TYPES.filter(t => String(t.view).includes('.share(')).map(t => t.id)); const N = +process.argv[2] || 100;
for (const coop of [false, true]) for (const d of ['easy', 'normal', 'hard']) { let a = 0, b = 0; for (let i = 0; i < N; i++) { const g = generate('c' + i, ctx, { d, coop }); if (!g) continue; g.puzzles.filter(p => p.tier === 'small').forEach(p => { a++; if (sh.has(p.typeId)) b++; }); } console.log(coop ? '協力' : 'ふつう', d, Math.round(100 * b / a) + '%'); }
