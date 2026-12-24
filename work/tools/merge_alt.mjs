// node tools/merge_alt.mjs … data/stages_alt/<id>.json の別案（場所の説明・台詞）を data/stages.json に取り込む（何度流しても同じ結果）
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
const P = new URL('../data/stages.json', import.meta.url), J = JSON.parse(readFileSync(P, 'utf8'));
const dir = new URL('../data/stages_alt/', import.meta.url); let n = 0; const errs = [];
for (const f of readdirSync(dir).filter(f => f.endsWith('.json'))) {
  const id = f.replace('.json', ''), st = J.stages.find(s => s.id === id), alt = JSON.parse(readFileSync(new URL(f, dir), 'utf8'));
  if (!st) { errs.push(id + ' 舞台がない'); continue; }
  const put = (a, x, who) => {
    if (!x || x.descAlt.length < 1 || x.linesAlt.length < 1) { errs.push(id + ' ' + who + ' 候補がない'); return; }
    if (x.descAlt.some(t => typeof t !== 'string' || !t.trim())) errs.push(id + ' ' + who + ' descAlt');
    if (x.linesAlt.some(l => !Array.isArray(l) || l.length !== a.npc.lines.length || l.some(t => typeof t !== 'string' || !t.trim()))) errs.push(`${id} ${who} 台詞の行数が元（${a.npc.lines.length}行）と違う`);
    a.descAlt = x.descAlt; a.npc.linesAlt = x.linesAlt; n++;
  };
  put(st.start, alt.start, '入口');
  for (const a of st.areas) put(a, alt.areas && alt.areas[a.name], a.name);
}
if (errs.length) { console.log('エラー', errs.length); errs.forEach(e => console.log(' ', e)); process.exit(1); }
writeFileSync(P, JSON.stringify(J, null, 1)); console.log('取り込んだ場所', n);
