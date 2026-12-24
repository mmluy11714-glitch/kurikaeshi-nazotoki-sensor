import { readdirSync } from 'node:fs';
const dir = new URL('../src/puzzles/', import.meta.url);
const SKIP = new Set(['levels.js', 'index.js', '_util.js', 'meta.js', 'tezukuri.js']);
const files = readdirSync(dir).filter(f => f.endsWith('.js') && !SKIP.has(f) && !/_(util|lib)\.js$/.test(f) && !/^extra_[a-e]\.js$/.test(f) && (/^extra_[a-e]_/.test(f) || /^[l-z]/.test(f)));
const ids = [];
for (const f of files) { const m = await import(new URL(f, dir)); for (const t of [].concat(m.default)) if (t && t.id) ids.push(t.id + ':' + f); }
console.log(ids.join(' '));
