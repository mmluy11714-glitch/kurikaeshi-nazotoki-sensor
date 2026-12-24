// node tests/cv_dist.mjs [件数]  中謎「言葉をかえる」の答えの偏りを数える
import { readFileSync } from 'node:fs';
import { makeCtx, EXTRA_DICTS } from '../src/core/data.js';
import { generate } from '../src/core/engine.js';
const here = new URL('.', import.meta.url);
const J = f => JSON.parse(readFileSync(new URL('../data/' + f, here), 'utf8'));
const data = { dict: J('dict_words.json'), tables: J('tables_kana.json'), story: J('story_parts.json'), extra: Object.fromEntries(EXTRA_DICTS.map(n => [n, J('dicts/dict_' + n + '.json')])) };

const ctx = makeCtx(data, { k: false }); const N = +process.argv[2] || 500; const c = {}; let n = 0;
for (const d of ['normal', 'hard']) for (let i = 0; i < N; i++) { const g = generate('cv' + i, ctx, { d }); if (!g) continue; g.puzzles.filter(p => p.typeId === 'convert').forEach(p => { const a = Array.isArray(p.answer) ? p.answer[0] : p.answer; n++; c[a] = (c[a] || 0) + 1; }); }
console.log('件数', n, Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => k + ':' + v).join(' '));
