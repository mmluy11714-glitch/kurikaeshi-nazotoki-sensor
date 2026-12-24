// 足した話の、部屋の人のひとこと（src/cases/voices/）の点検：部屋名のまちがい・抜け・重複・答えの言いすぎ
import { CASES } from '../src/cases/index.js';
import { taleList } from '../src/cases/tale.js';
import { VOICE } from '../src/cases/voices/index.js';
let bad = 0, n = 0; const ng = m => { bad++; console.log('NG', m); }, seen = new Map();
for (const C of Object.values(CASES)) {
  const V = VOICE[C.id]; if (!V) { ng(C.id + '：台詞のファイルが無い'); continue; }
  const names = C.rooms.map(r => r.short), ids = taleList(C).slice(1).map(t => t.tale);
  names.forEach(s => V.plain[s] || ng(`${C.id}：plain に「${s}」が無い`));
  for (const [k, o] of Object.entries(V)) {
    if (k !== 'plain' && !ids.includes(k)) ng(`${C.id}：話「${k}」は無い`);
    for (const [s, v] of Object.entries(o)) {
      n++; if (!names.includes(s)) ng(`${C.id} ${k}：部屋「${s}」は無い`);
      if (seen.has(v)) ng(`同じ文：${v}`); seen.set(v, 1);
      if (v.length > 62) ng(`${C.id} ${k} ${s}：長い（${v.length}字）`);
    }
  }
  for (const t of taleList(C).slice(1)) {
    if (!V[t.tale]) { ng(`${C.id} ${t.tale}：台詞が無い`); continue; }
    const words = [t.B, t.T].flatMap(o => Object.values(o).flat()).filter(w => w !== 'わたしの');
    for (const v of Object.values({ ...V.plain, ...V[t.tale] })) for (const w of words) if (v.includes(w)) ng(`${C.id} ${t.tale}：答え「${w}」を言っている：${v}`);
  }
}
console.log(`台詞 ${n}本・NG ${bad}`); process.exit(bad ? 1 : 0);
