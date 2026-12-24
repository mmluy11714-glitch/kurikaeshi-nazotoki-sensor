// node tests/tier_check.mjs … 難度ごとの型の中身（ひらがなだけ／部品の組み立て／むずかしい謎／隠し謎）を数える
import { readFileSync } from 'node:fs';
import { makeCtx } from '../src/core/data.js';
import { generate } from '../src/core/engine.js';
import { TYPE } from '../src/puzzles/index.js';
const here = new URL('.', import.meta.url);
const J = f => JSON.parse(readFileSync(new URL('../data/' + f, here), 'utf8'));
const EX = ['emoji_words', 'homophones', 'associations', 'categories', 'goro', 'opposites'];
const ctx = makeCtx({ dict: J('dict_words.json'), tables: J('tables_kana.json'), story: J('story_parts.json'), extra: Object.fromEntries(EX.map(n => [n, J('dicts/dict_' + n + '.json')])) }, { k: false });
for (const d of ['easy', 'normal', 'hard']) {
  let n = 0, nh = 0, np = 0, n3 = 0, hid = 0, g0 = 0, mg = 0, mp = 0;
  for (let i = 0; i < 100; i++) {
    const g = generate('T' + i, ctx, { d }); if (!g) { g0++; continue; }
    const sm = g.puzzles.filter(p => p.tier === 'small'); n += sm.length;
    nh += sm.filter(p => TYPE[p.typeId].hira).length; np += sm.filter(p => TYPE[p.typeId].parts).length; n3 += sm.filter(p => (TYPE[p.typeId].lv || 2) === 3).length; if (g.hidden) hid++;
    const mu = g.puzzles.filter(p => TYPE[p.typeId] && TYPE[p.typeId].useOnly); if (mu.length) { mg++; mp += mu.length; }
  }
  console.log(`${d.padEnd(6)} 小謎${n}問：ひらがなだけ ${(100 * nh / n).toFixed(0)}%／部品の型 ${(np / 100).toFixed(1)}問/回／むずかしい謎 ${(n3 / 100).toFixed(1)}問/回／隠し謎 ${hid}%／作れず ${g0}`+(d === 'hard' ? `／覚えておく組 ${(100 * mg / 100).toFixed(0)}%の回（${mp}組）` : ''));
}
