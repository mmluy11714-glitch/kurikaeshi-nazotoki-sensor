// node tests/type_check.mjs [型id] [回数]  … 全型を、辞書の言葉で gen→solve 検算し、作れない率・検算のずれ・ヒントに答えがそのまま出る率を数える
import { readFileSync } from 'node:fs';
import { makeCtx, EXTRA_DICTS } from '../src/core/data.js';
import { createRng } from '../src/core/prng.js';
import { SMALL_TYPES as TYPES } from '../src/puzzles/index.js';
const here = new URL('.', import.meta.url);
const J = f => JSON.parse(readFileSync(new URL('../data/' + f, here), 'utf8'));
const data = { dict: J('dict_words.json'), tables: J('tables_kana.json'), story: J('story_parts.json'), extra: Object.fromEntries(EXTRA_DICTS.map(n => [n, J('dicts/dict_' + n + '.json')])) };
const N = +process.argv[3] || 100, only = process.argv[2] && process.argv[2] !== 'all' ? process.argv[2] : null;
const ctx = makeCtx(data, { k: true }); let tot = 0; const rows = [];
for (const ty of TYPES) {
  if (only && ty.id !== only) continue;
  const words = ctx.dict.list.filter(e => { try { return ty.ok(e.kana, ctx); } catch { return false; } }).map(e => e.kana);
  let made = 0, bad = 0, leak = 0, crash = 0;
  for (let i = 0; i < N && words.length; i++) {
    const w = words[(i * 7919) % words.length]; let d = null;
    try { d = ty.gen(w, createRng(`T${i}:${ty.id}`), ctx); } catch (e) { crash++; continue; }
    if (!d) continue; made++;
    try { const s = ty.solve(d, ctx); if (s.length !== 1 || s[0] !== w) bad++; const h = (ty.hints ? ty.hints(d, w, ctx) : []).slice(0, 2); if (h.some(t => String(t).includes(w) && w.length >= 3)) leak++; } catch (e) { crash++; }
  }
  tot += bad + crash; rows.push([ty.id, words.length, made, N, bad, leak, crash]);
}
const worst = rows.filter(r => r[3] && (r[2] / r[3] < 0.7 || r[4] || r[6])).map(r => `${r[0]} 作成${r[2]}/${r[3]} ずれ${r[4]} 漏れ${r[5]} 例外${r[6]}`);
console.log(`型 ${rows.length}　検算ずれ+例外 ${tot}　ヒントに答え漏れ型 ${rows.filter(r => r[5]).length}\n作成率70%未満・ずれのある型：\n` + worst.join('\n'));
console.log('ヒント漏れ：' + rows.filter(r => r[5]).map(r => r[0] + ':' + r[5]).join(' '));
if (process.argv[4]) { const ty = TYPES.find(t => t.id === only); const words = ctx.dict.list.filter(e => ty.ok(e.kana, ctx)).map(e => e.kana); for (let i = 0, n = 0; i < N && n < 4; i++) { const w = words[(i * 7919) % words.length]; const d = ty.gen(w, createRng(`T${i}:${ty.id}`), ctx); if (!d) continue; const s = ty.solve(d, ctx); if (s.length !== 1 || s[0] !== w) { n++; console.log(w, JSON.stringify(d), '→', s); } } }
