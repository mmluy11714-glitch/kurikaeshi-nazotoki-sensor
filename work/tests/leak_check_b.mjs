// node tests/leak_check_b.mjs [型id] … 後半担当の型（l〜z と extra_a〜e）を各200種 gen→view し、
// 画面の文字（タグ除去・カタカナ→ひらがな・空白除去）に答えがそのまま出ていないかを調べる。
// 出た率が 5% を超えた型を「漏れ」として表示する（1〜2文字の答えは偶然一致が多いので 3文字以上の語だけ数える）。
// 除外（EXCL）：答えが画面にある型の理由
//  選択肢型（答えは候補の1つ）：odd_one shibori shimei shogen shoukyo
//  見た目で隠す型（文字は画面にあるが読めない/重なって読めない）：anamorph moire parallax yohaku stack tile kageblock
//  字の盤に答えの字が並ぶのは偶然一致（盤の文字を拾う型）：hashi abc lcs mojishu naihou nuki_moji overlap sakasa shiji tenkai tsuchi uwagaki word_search maze pickline
// 除外した型は `LEAK_ALL=1` で全部表示できる。除外していない型で率が 5% を超えたものだけを漏れとして出す。
import { readFileSync, readdirSync } from 'node:fs';
import { makeCtx } from '../src/core/data.js';
import { createRng } from '../src/core/prng.js';
const here = new URL('.', import.meta.url);
const J = f => JSON.parse(readFileSync(new URL('../data/' + f, here), 'utf8'));
const EX = ['emoji_words', 'homophones', 'associations', 'categories', 'goro', 'opposites'];
const data = { dict: J('dict_words.json'), tables: J('tables_kana.json'), story: J('story_parts.json'), extra: Object.fromEntries(EX.map(n => [n, J('dicts/dict_' + n + '.json')])) };
const dir = new URL('../src/puzzles/', here);
const SKIP = new Set(['levels.js', 'index.js', '_util.js', 'meta.js', 'tezukuri.js']);
const files = readdirSync(dir).filter(f => f.endsWith('.js') && !SKIP.has(f) && !/_(util|lib)\.js$/.test(f) && !/^extra_[a-e]\.js$/.test(f) && (/^extra_[a-e]_/.test(f) || /^[l-z]/.test(f)));
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const unesc = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');
const hira = s => s.replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
const plain = h => hira(unesc(h.replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]*>/g, '')).replace(/\s+/g, ''));
const EXCL = new Set('odd_one shibori shimei shogen shoukyo anamorph moire parallax yohaku stack tile kageblock hashi abc lcs mojishu naihou nuki_moji overlap sakasa shiji tenkai tsuchi uwagaki word_search maze pickline'.split(' '));
const N = 200, TH = +(process.env.TH || 0.05);
let bad = 0;
for (const k of [false, true]) {
  const ctx = makeCtx(data, { k });
  for (const f of files) {
    const m = await import(new URL(f, dir)); const tys = [].concat(m.default);
    for (const ty of tys) {
      if (!ty || !ty.id || !ty.gen) continue;
      if (process.argv[2] && ty.id !== process.argv[2]) continue;
      if (ty.knowledge && !k) continue;
      if (EXCL.has(ty.id) && !process.env.LEAK_ALL) continue;
      const words = ctx.dict.list.filter(e => [...e.kana].length >= 3 && ty.ok(e.kana, ctx)).map(e => e.kana);
      let made = 0, leak = 0, ex = null;
      for (let i = 0; i < N && words.length; i++) {
        const w = words[(i * 7919 + (i >> 2) * 31) % words.length];
        let d = null; for (let r = 0; r < 3 && !d; r++) { try { d = ty.gen(w, createRng(`L${i}:${ty.id}:${r}`), ctx); } catch (e) { d = null; } }
        if (!d) continue; made++;
        const h = { esc, story: false, n: 1, share: () => true, other: () => '' };
        let v; try { v = ty.view(d, h); } catch (e) { continue; }
        if (plain(v).includes(w)) { leak++; if (!ex) ex = w + ' :: ' + plain(v).slice(0, 80); }
      }
      const r = made ? leak / made : 0;
      if (r > TH) { bad++; console.log(`漏れ ${k ? 'k1' : 'k0'} ${ty.id.padEnd(16)} ${leak}/${made}  例 ${ex}`); }
    }
  }
}
console.log('漏れ型 ' + bad);
