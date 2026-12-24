// 探索の詰み検査：鍵の関係だけで、全部の謎を解いて最後に着けるかを、種ごとに確かめる（道具は何度でも使える）
import { readFileSync } from 'node:fs';
import { makeCtx } from '../src/core/data.js';
import { generate } from '../src/core/engine.js';
import { worldOf } from '../src/ui/explore.js';
const J = f => JSON.parse(readFileSync(new URL('../data/' + f, import.meta.url), 'utf8'));
const EX = ['emoji_words', 'homophones', 'associations', 'categories', 'goro', 'opposites'];
const data = { dict: J('dict_words.json'), tables: J('tables_kana.json'), story: J('story_parts.json'), extra: Object.fromEntries(EX.map(n => [n, J('dicts/dict_' + n + '.json')])) };
const ctx = makeCtx(data, { k: false });
const stages = J('stages.json').stages.filter(s => !s.draft);
const N = +process.argv[2] || 60; let bad = 0, n = 0;
for (let i = 0; i < N; i++) for (const d of ['normal', 'hard']) {
  const st = stages[i % stages.length], g = generate('SV' + i, ctx, { d, f: st.kind === 'room' ? 'room' : 'explore' });
  if (!g || g.flow !== 'explore') continue; n++;
  let W; try { W = worldOf(g, st); } catch (e) { console.log('worldOf失敗', i, st.id, e.message); bad++; continue; }
  const have = new Set(), solved = new Set(), used = {};
  const open = p => !p.lock || p.lock.every(id => have.has(id));
  let prog = true;
  while (prog) { prog = false; for (const p of g.puzzles) { if (solved.has(p.id) || !open(p)) continue; solved.add(p.id); if (W.items[p.id]) have.add(p.id); prog = true; } }
  const left = g.puzzles.filter(p => !solved.has(p.id));
  // 道具の取り違え（鍵が指す道具が存在しない）も検査
  const noItem = g.puzzles.flatMap(p => (p.lock || []).filter(id => !W.items[id]));
  if (left.length || noItem.length) { bad++; console.log('詰み', i, d, st.id, '残り', left.map(p => p.id + ':' + (p.lock || []).join('+')).join(' '), '道具なし', noItem.join(',')); }
}
console.log('検査', n, '回　詰み', bad);
