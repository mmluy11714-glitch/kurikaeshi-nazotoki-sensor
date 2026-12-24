// node tests/dump_views.mjs > dump.txt … 全ての型の「画面に出る文」とヒント1を1例ずつ書き出す（ヒントなしで解けるかの点検用）
import { readFileSync } from 'node:fs';
import { makeCtx } from '../src/core/data.js';
import { createRng } from '../src/core/prng.js';
import * as IDX from '../src/puzzles/index.js';
const here = new URL('.', import.meta.url);
const J = f => JSON.parse(readFileSync(new URL('../data/' + f, here), 'utf8'));
const EX = ['emoji_words', 'homophones', 'associations', 'categories', 'goro', 'opposites'];
const data = { dict: J('dict_words.json'), tables: J('tables_kana.json'), story: J('story_parts.json'), extra: Object.fromEntries(EX.map(n => [n, J('dicts/dict_' + n + '.json')])) };
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const ctx = makeCtx(data, { k: true });
const types = IDX.SMALL_TYPES || Object.values(IDX.TYPE || {});
const strip = v => v.replace(/<(br|\/p|\/div|\/li|\/tr)[^>]*>/g, '\n').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\n\s*\n+/g, '\n').trim();
for (const ty of types) {
  const words = ctx.dict.list.filter(e => ty.ok(e.kana, ctx)).map(e => e.kana);
  let d = null, w = null;
  for (let i = 0; i < 60 && !d && words.length; i++) { w = words[(i * 7) % words.length]; d = ty.gen(w, createRng('D' + i + ty.id), ctx); }
  if (!d) { console.log(`## ${ty.id} ${ty.name}  (作れず)\n`); continue; }
  const h = { esc, story: false, n: 1, share: () => true, other: () => '' };
  let v; try { v = strip(ty.view(d, h)); } catch (e) { v = '(view例外)'; }
  const hs = ty.hints(d, w, ctx);
  console.log(`## ${ty.id} ${ty.name} [${ty.tier} lv${ty.lv}] 答え=${w}\n${v}\nヒント1：${hs[0]}\n`);
}
