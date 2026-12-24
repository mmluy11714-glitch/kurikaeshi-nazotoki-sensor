// node tests/extra_g_check.mjs … 担当gの型を、辞書の言葉で300種ずつ gen→solve→view 検算する
import { readFileSync } from 'node:fs';
import { makeCtx } from '../src/core/data.js';
import { createRng } from '../src/core/prng.js';
import exG from '../src/puzzles/extra_g.js';
const here = new URL('.', import.meta.url);
const J = f => JSON.parse(readFileSync(new URL('../data/' + f, here), 'utf8'));
const EX = ['emoji_words', 'homophones', 'associations', 'categories', 'goro', 'opposites'];
const data = { dict: J('dict_words.json'), tables: J('tables_kana.json'), story: J('story_parts.json'), extra: Object.fromEntries(EX.map(n => [n, J('dicts/dict_' + n + '.json')])) };
const N = 300; let errs = 0;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
for (const k of [false, true]) {
  const ctx = makeCtx(data, { k });
  for (const ty of exG) {
    if (process.argv[2] && ty.id !== process.argv[2]) continue;
    if (ty.knowledge && !k) continue;
    const words = ctx.dict.list.filter(e => ty.ok(e.kana, ctx)).map(e => e.kana);
    let made = 0, bad = 0, tries = 0;
    for (let i = 0; i < N && words.length; i++) {
      const w = words[i % words.length];
      let d = null; for (let r = 0; r < 3 && !d; r++) d = ty.gen(w, createRng(`T${i}:${ty.id}:${r}`), ctx);
      tries++;
      if (!d) continue; made++;
      const s = ty.solve(d, ctx);
      if (s.length !== 1 || s[0] !== w) { bad++; if (bad < 4) console.log(`  NG ${ty.id} ${w} → ${s}`); continue; }
      const hs = ty.hints(d, w, ctx);
      if (!Array.isArray(hs) || hs.length !== 3 || hs.some(x => typeof x !== 'string' || !x)) { bad++; console.log('  ヒント不正 ' + ty.id); continue; }
      for (const coop of [false, true]) {
        const h = { esc, story: false, n: coop ? 2 : 1, share: j => !coop || j % 2 === 0, other: () => '<p class="small">他</p>' };
        let v; try { v = ty.view(d, h); } catch (e) { v = null; console.log('  view例外 ' + ty.id + ' ' + e.message); }
        if (typeof v !== 'string' || !v.length) { bad++; break; }
        if ([...v.matchAll(/<b[^>]*>([^<])<\/b>/g)].map(m => m[1]).join('').includes(w)) { bad++; console.log('  答えが画面に出ている ' + ty.id + ' ' + w); break; }
        if (/NaN|undefined|null/.test(v)) { bad++; console.log('  NaN等 ' + ty.id); break; }
      }
    }
    if (made === 0 && words.length) bad++;
    errs += bad;
    console.log(`${k ? 'k=1' : 'k=0'} ${ty.id.padEnd(14)} 対象語 ${String(words.length).padStart(3)}  生成 ${made}/${tries}  エラー ${bad}${made === 0 ? '  ※作れず' : ''}`);
  }
}
console.log('エラー合計 ' + errs);
if (errs) process.exitCode = 1;
