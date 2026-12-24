// node tests/memo_use_check.mjs … 覚えておく型（memo_use.js）を、辞書の言葉で300種ずつ gen→solve→view 検算する
// 確かめること：答えが1つに決まる／ヒントが3つ／view に答えが出ない／持ち主の文 memo(d) が作れる
import { readFileSync } from 'node:fs';
import { makeCtx } from '../src/core/data.js';
import { createRng } from '../src/core/prng.js';
import memoUse from '../src/puzzles/memo_use.js';
const here = new URL('.', import.meta.url);
const J = f => JSON.parse(readFileSync(new URL('../data/' + f, here), 'utf8'));
const EX = ['emoji_words', 'homophones', 'associations', 'categories', 'goro', 'opposites'];
const data = { dict: J('dict_words.json'), tables: J('tables_kana.json'), story: J('story_parts.json'), extra: Object.fromEntries(EX.map(n => [n, J('dicts/dict_' + n + '.json')])) };
const N = 300; let errs = 0;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const hira = s => s.replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
const plain = h => hira(h.replace(/<[^>]*>/g, '').replace(/\s+/g, ''));
for (const k of [false, true]) {
  const ctx = makeCtx(data, { k });
  for (const ty of memoUse) {
    if (process.argv[2] && ty.id !== process.argv[2]) continue;
    if (ty.lv !== 2 || !ty.useOnly) { errs++; console.log('  型の印が不正 ' + ty.id); }
    const words = ctx.dict.list.filter(e => ty.ok(e.kana, ctx)).map(e => e.kana);
    let made = 0, bad = 0;
    for (let i = 0; i < N && words.length; i++) {
      const w = words[i % words.length];
      let d = null; for (let r = 0; r < 3 && !d; r++) d = ty.gen(w, createRng(`M${i}:${ty.id}:${r}`), ctx);
      if (!d) continue; made++;
      const s = ty.solve(d, ctx);
      if (s.length !== 1 || s[0] !== w) { bad++; if (bad < 4) console.log(`  NG ${ty.id} ${w} → ${s}`); continue; }
      const hs = ty.hints(d, w, ctx);
      if (!Array.isArray(hs) || hs.length !== 3 || hs.some(x => typeof x !== 'string' || !x)) { bad++; console.log('  ヒント不正 ' + ty.id); continue; }
      const memo = ty.memo(d);
      if (typeof memo !== 'string' || !memo || /undefined|NaN/.test(memo)) { bad++; console.log('  持ち主の文が不正 ' + ty.id); continue; }
      const h = { esc, story: false, n: 1, share: () => true, other: () => '' };
      d.ownerPage = 3;
      let v; try { v = ty.view(d, h); } catch (e) { v = ''; console.log('  view例外 ' + ty.id + ' ' + e.message); }
      if (!v || /NaN|undefined|null/.test(v)) { bad++; console.log('  view不正 ' + ty.id); continue; }
      if (plain(v).includes(w)) { bad++; console.log('  答えが画面に出ている ' + ty.id + ' ' + w); continue; }
      if (!v.includes('ページ 3 の『覚えておく』')) { bad++; console.log('  ページの指示がない ' + ty.id); }
    }
    if (made === 0 && words.length) bad++;
    errs += bad;
    console.log(`${k ? 'k=1' : 'k=0'} ${ty.id.padEnd(12)} 対象語 ${String(words.length).padStart(3)}  生成 ${made}/${N}  エラー ${bad}${made === 0 ? '  ※作れず' : ''}`);
  }
}
console.log('エラー合計 ' + errs);
if (errs) process.exitCode = 1;
