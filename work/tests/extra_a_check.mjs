// node tests/extra_a_check.mjs [件数=300]  … 担当aの型を、各300種で gen→solve（答えが1つだけ）と view を確かめる
import { readFileSync } from 'node:fs';
import { makeCtx } from '../src/core/data.js';
import { createRng } from '../src/core/prng.js';
import types from '../src/puzzles/extra_a.js';
const here = new URL('.', import.meta.url);
const J = f => JSON.parse(readFileSync(new URL('../data/' + f, here), 'utf8'));
const EX = ['emoji_words', 'homophones', 'associations', 'categories', 'goro', 'opposites', 'onomatopoeia_scales', 'symbol_names'];
const data = { dict: J('dict_words.json'), tables: J('tables_kana.json'), story: J('story_parts.json'), extra: Object.fromEntries(EX.map(n => [n, J('dicts/dict_' + n + '.json')])) };
const N = +process.argv[2] || 300;
const h = { esc: s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), story: false, n: 1, share: () => true, other: () => '' };
const h2 = { ...h, n: 3, share: i => i % 3 === 0, other: () => '<p>他</p>' };
let bad = 0; const lines = [];
const ids = new Set();
for (const k of [true]) {
  const ctx = makeCtx(data, { k });
  const words = ctx.dict.list.map(e => e.kana);
  for (const ty of types) {
    if (ids.has(ty.id)) { console.log('id重複 ' + ty.id); bad++; } ids.add(ty.id);
    if (!ty.name || ty.tier !== 'small' || typeof ty.ok !== 'function' || typeof ty.gen !== 'function' || typeof ty.solve !== 'function' || typeof ty.view !== 'function') { console.log('形がちがう ' + ty.id); bad++; continue; }
    const R = createRng('chk:' + ty.id), cand = R.shuffle(words.filter(w => ty.ok(w, ctx)));
    let made = 0, nul = 0, err = 0, t0 = Date.now(), maxLen = 0, tried = 0;
    for (const w of cand) {
      if (made >= N || tried >= N * 4) break; tried++;
      let d = null;
      try { for (let r = 0; r < 3 && !d; r++) d = ty.gen(w, createRng(`chk:${ty.id}:${w}:${r}`), ctx); } catch (e) { err++; if (err < 3) console.log(ty.id, w, 'gen例外', e.stack.split('\n').slice(0, 3).join(' ')); continue; }
      if (!d) { nul++; continue; }
      try {
        const d2 = JSON.parse(JSON.stringify(d));
        const s = ty.solve(d2, ctx);
        if (s.length !== 1 || s[0] !== w) { err++; if (err < 4) console.log(ty.id, w, '検算ちがい', JSON.stringify(s)); continue; }
        const hs = ty.hints(d, w, ctx); if (!Array.isArray(hs) || hs.length !== 3 || hs.some(x => typeof x !== 'string' || !x)) { err++; if (err < 4) console.log(ty.id, 'ヒント3段でない'); continue; }
        for (const hh of [h, h2]) { const v = ty.view(d, hh); if (typeof v !== 'string' || /undefined|NaN|\[object/.test(v)) { err++; if (err < 4) console.log(ty.id, w, 'viewがおかしい', String(v).slice(0, 200)); break; } maxLen = Math.max(maxLen, v.length); }
        if (ty.knowledge && ty.knowledge !== true) err++;
        made++;
      } catch (e) { err++; if (err < 4) console.log(ty.id, w, '例外', e.stack.split('\n').slice(0, 3).join(' ')); }
    }
    const ok = made >= Math.min(N, 20) && err === 0;
    if (!ok) bad++;
    lines.push(`${ok ? 'OK ' : 'NG '} ${ty.id.padEnd(12)} 作れた${String(made).padStart(4)}/${tried}　gen null ${nul}　エラー ${err}　対象語 ${cand.length}　${Math.round((Date.now() - t0) / Math.max(1, tried) * 10) / 10}ms/語　view最大${maxLen}字${ty.knowledge ? '　知識' : ''}`);
  }
}
console.log(lines.join('\n'));
console.log(`型 ${types.length}　エラー型 ${bad}`);
if (bad) process.exitCode = 1;
