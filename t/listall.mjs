import { readFileSync } from 'node:fs';
import { makeCtx, EXTRA_DICTS as EX } from '../work/src/core/data.js';
import { CASES, generateCase, lookOf } from '../work/src/cases/index.js';
import { MECH } from '../work/src/cases/mech.js';
import { ANY } from '../work/src/cases/mech7.js';
import { TOUCH_MIN } from '../work/src/cases/touch.js';
const J = f => JSON.parse(readFileSync(new URL('../work/data/' + f, import.meta.url), 'utf8'));
const ctx = makeCtx({ dict: J('dict_words.json'), tables: J('tables_kana.json'), story: J('story_parts.json'), extra: Object.fromEntries(EX.map(n => [n, J('dicts/dict_' + n + '.json')])) }, { k: false });
const seen = {};
for (const C of Object.values(CASES)) for (const d of ['easy','normal','hard','master']) for (let i=0;i<60;i++){ const g=generateCase(C,'z'+i,ctx,{d}); if(!g) continue; g.puzzles.filter(p=>p.tier==='small').forEach(p=>{const m=p.typeId.slice(5); const s=seen[m]=seen[m]||{n:0,d:new Set(),h:p.hints,nm:p.title,ask:(p.room.th||{}).ask||''}; s.n++; s.d.add(d);}); }
const all=Object.keys(MECH).filter(m=>!(m in ANY)&&!(m in TOUCH_MIN)&&!MECH[m].sense);
for(const m of all){const s=seen[m]; console.log(`${m} [${lookOf(m)}] ${s?s.n+' '+[...s.d].join('/'):'未出'} ${s?s.nm+'｜'+s.ask+'｜H1 '+s.h[0]+'｜H2 '+s.h[1].slice(0,120):''}`);}
console.log(all.length);
