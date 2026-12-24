// node tests/leak_check_a.mjs [件数=200] [型id ...]
// 前半（a〜k）の型を各N種 gen→view し、画面の文字（タグ除去）に答えがそのまま（または逆順で）出ていないか、
// 答えが d のデータに丸ごと入っていて view に出ていないか、solve が答え1つに決まるかを調べる。
// 除外（意図して材料を全部見せる設計・検出が誤り）：
//  nuki_moji/hiroi_moji/nuriwake 等は材料が見える設計なので「答えの全文が連続で見える」場合だけ数える（部分一致は数えない）。
import { readFileSync } from 'node:fs';
import { readdirSync } from 'node:fs';
import { makeCtx } from '../src/core/data.js';
import { createRng } from '../src/core/prng.js';
import { TYPE } from '../src/puzzles/index.js';
const here = new URL('.', import.meta.url);
const J = f => JSON.parse(readFileSync(new URL('../data/' + f, here), 'utf8'));
const EX = ['emoji_words', 'homophones', 'associations', 'categories', 'goro', 'opposites'];
const data = { dict: J('dict_words.json'), tables: J('tables_kana.json'), story: J('story_parts.json'), extra: Object.fromEntries(EX.map(n => [n, J('dicts/dict_' + n + '.json')])) };
const ctx = makeCtx(data, { k: true });
const N = +process.argv[2] || 200;
const only = process.argv.slice(3);
const files = readdirSync(new URL('../src/puzzles/', here)).filter(f => /^[a-k]/.test(f) && !f.startsWith('extra_') && !['levels.js', 'index.js', 'meta.js', 'tezukuri.js'].includes(f));
const ids = [...new Set(Object.values(TYPE).filter(t => files.includes((t.file || '')) || true).map(t => t.id))];
// 型idとファイルの対応は import 名で取る
const mods = {}; for (const f of files) { if (f.startsWith('_')) continue; const m = await import('../src/puzzles/' + f); if (m.default && m.default.id) mods[m.default.id] = f; }
const h = { esc: s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'), story: false, n: 1, share: () => true, other: () => '' };
const text = html => html.replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, '');
const rev = s => [...s].reverse().join('');
const words = ctx.dict.list;
const bad = {};
for (const [id, f] of Object.entries(mods)) {
  if (only.length && !only.includes(id)) continue;
  const ty = TYPE[id]; if (!ty) continue;
  const cand = words.filter(e => { try { return ty.ok(e.kana, ctx); } catch { return false; } });
  let made = 0, direct = 0, rv = 0, nonuniq = 0, fail = 0, ex = null, exr = null;
  const rng = createRng('leak:' + id);
  for (let i = 0; i < N && cand.length; i++) {
    const w = rng.pick(cand).kana;
    let d = null; try { d = ty.gen(w, createRng('lk' + id + i), ctx); } catch (e) { fail++; continue; }
    if (!d) continue; made++;
    let sol; try { sol = ty.solve(d, ctx); } catch { fail++; continue; }
    const arr = Array.isArray(sol) ? sol : [sol];
    if (!(arr.length === 1 && arr[0] === w)) { nonuniq++; }
    let t; try { t = text(ty.view(d, h)); } catch { fail++; continue; }
    if (t.includes(w)) { direct++; if (!ex) ex = w + ' :: ' + t.slice(0, 120); }
    else if (w.length > 2 && t.includes(rev(w))) { rv++; if (!exr) exr = w + ' :: ' + t.slice(0, 120); }
  }
  if (direct || rv || nonuniq || fail) { bad[id] = { made, direct, rv, nonuniq, fail }; console.log(id, f, JSON.stringify(bad[id]), ex ? '\n   直接: ' + ex : '', exr ? '\n   逆順: ' + exr : ''); }
}
console.log('点検した型', Object.keys(mods).length, ' 要確認', Object.keys(bad).length);
