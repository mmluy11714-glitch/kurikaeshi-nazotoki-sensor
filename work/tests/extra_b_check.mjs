// node tests/extra_b_check.mjs [件数]  … 追加の型（担当b）を gen→solve で検算し、viewが文字列で返ることを確かめる
import { readFileSync } from 'node:fs';
import { makeCtx } from '../src/core/data.js';
import { createRng } from '../src/core/prng.js';
import exB from '../src/puzzles/extra_b.js';
const here = new URL('.', import.meta.url);
const J = f => JSON.parse(readFileSync(new URL('../data/' + f, here), 'utf8'));
const EX = ['emoji_words', 'homophones', 'associations', 'categories', 'goro', 'opposites', 'onomatopoeia_scales', 'symbol_names'];
const data = { dict: J('dict_words.json'), tables: J('tables_kana.json'), story: J('story_parts.json'), extra: Object.fromEntries(EX.map(n => [n, J('dicts/dict_' + n + '.json')])) };
const ctx = makeCtx(data, { k: true });
const N = +process.argv[2] || 300;
const HEAVY = new Set(['abc', 'push', 'hanoi', 'wall']);
const h = { esc: s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), n: 1, share: () => true, other: () => '', story: false };
let errs = 0;
for (const ty of exB) {
  const n = HEAVY.has(ty.id) ? Math.min(N, 100) : N; const L = ctx.dict.list; let made = 0, fail = 0, nogen = 0; const t0 = Date.now(); let maxms = 0, maxh = 0;
  const R0 = createRng('chk:' + ty.id);
  for (let i = 0; i < n * 6 && made < n; i++) {
    const w = R0.pick(L).kana; let ok = false; try { ok = ty.ok(w, ctx); } catch (e) { console.log(ty.id, 'ok例外', e.message); errs++; break; }
    if (!ok) continue;
    const t1 = Date.now();
    let d; try { d = ty.gen(w, createRng(`s${i}:${ty.id}`), ctx); } catch (e) { console.log(ty.id, 'gen例外', e.stack.split('\n').slice(0, 2).join(' ')); errs++; continue; }
    maxms = Math.max(maxms, Date.now() - t1);
    if (!d) { nogen++; continue; }
    made++;
    try {
      const s = ty.solve(d, ctx); if (s.length !== 1 || s[0] !== w) { fail++; if (fail < 4) console.log(ty.id, 'NG', w, s); }
      const hs = ty.hints(d, w, ctx); if (!Array.isArray(hs) || hs.length !== 3) { fail++; console.log(ty.id, 'ヒント'); }
      const v = ty.view(d, h); if (typeof v !== 'string' || !v) { fail++; console.log(ty.id, 'view'); }
      JSON.stringify(d);
    } catch (e) { fail++; console.log(ty.id, '例外', e.stack.split('\n').slice(0, 2).join(' ')); }
  }
  errs += fail; console.log(`${ty.id.padEnd(9)} 作成${made}/${n} 作れず${nogen} NG${fail} 最大${maxms}ms 計${Date.now() - t0}ms`);
  if (made < Math.min(n, 20)) { console.log(ty.id, '作れた数が少ない'); errs++; }
}
console.log('エラー', errs); if (errs) process.exitCode = 1;
