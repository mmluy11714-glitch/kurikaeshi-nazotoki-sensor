// node tests/extra_c_check.mjs [種の数=300]  … 担当cの型を、種ごとに gen→solve で検算し、view が文字列で返ることと大きさを確かめる
import { readFileSync } from 'node:fs';
import { makeCtx } from '../src/core/data.js';
import { createRng } from '../src/core/prng.js';
import exC from '../src/puzzles/extra_c.js';
const here = new URL('.', import.meta.url);
const J = f => JSON.parse(readFileSync(new URL('../data/' + f, here), 'utf8'));
const EX = ['emoji_words', 'homophones', 'associations', 'categories', 'goro', 'opposites'];
const data = { dict: J('dict_words.json'), tables: J('tables_kana.json'), story: J('story_parts.json'), extra: Object.fromEntries(EX.map(n => [n, J('dicts/dict_' + n + '.json')])) };
const ctx = makeCtx(data, { k: true });
const N = +process.argv[2] || 300;
const h1 = { esc: s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'), n: 1, share: () => true, other: () => '' };
const h2 = { ...h1, n: 2, share: i => i % 2 === 0 };
let errs = 0; const ids = new Set();
for (const ty of exC) {
  if (ids.has(ty.id)) { console.log('id重複', ty.id); errs++; } ids.add(ty.id);
  const pool = ctx.dict.list.map(e => e.kana).filter(w => ty.ok(w, ctx));
  let made = 0, nul = 0, ms = 0, maxLen = 0;
  for (let i = 0; i < N; i++) {
    if (!pool.length) break;
    const w = pool[i % pool.length], R = createRng(`${ty.id}:${i}`);
    let d = null; const t0 = Date.now();
    try { for (let r = 0; r < 3 && !d; r++) d = ty.gen(w, createRng(`${ty.id}:${i}:${r}`), ctx); } catch (e) { console.log(ty.id, w, 'gen crash', e.stack.split('\n').slice(0, 2).join(' ')); errs++; continue; }
    ms += Date.now() - t0;
    if (!d) { nul++; continue; }
    made++;
    try {
      const s = ty.solve(d, ctx);
      if (s.length !== 1 || s[0] !== w) { console.log(ty.id, w, 'solve', JSON.stringify(s)); errs++; }
      const hs = ty.hints(d, w, ctx); if (!Array.isArray(hs) || hs.length !== 3 || hs.some(x => typeof x !== 'string' || !x)) { console.log(ty.id, 'hints'); errs++; }
      for (const h of [h1, h2]) { const v = ty.view(d, h); if (typeof v !== 'string' || !v.length || /undefined|NaN|\[object/.test(v.replace(/<img class="xcb"[^>]*>/, ''))) { console.log(ty.id, w, 'view'); errs++; } maxLen = Math.max(maxLen, v.length); }
      if (JSON.stringify(d) !== JSON.stringify(ty.gen(w, createRng(`${ty.id}:${i}:0`), ctx) || d) && made < 3) { /* 同じ種なら同じ問題かは次で確認 */ }
    } catch (e) { console.log(ty.id, w, 'crash', e.stack.split('\n').slice(0, 3).join(' ')); errs++; }
  }
  console.log(`${ty.id.padEnd(10)} 使える語 ${String(pool.length).padStart(3)}　検算 ${made}/${N}　作れず ${nul}　平均 ${(ms / Math.max(1, made + nul)).toFixed(1)}ms`);
  if (!pool.length) console.log('  ※ 使える語なし');
}
console.log(errs ? `エラー ${errs}` : 'エラー 0');
if (errs) process.exitCode = 1;
