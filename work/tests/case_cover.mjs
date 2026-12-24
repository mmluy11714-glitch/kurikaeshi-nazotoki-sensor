// node tests/case_cover.mjs [舞台id]  裏の答えごとに、各番号の札に使える言葉の数（共通の言葉を含む）（少ない所に言葉を足す目安）
import { CASES, noOf, chOf } from '../src/cases/index.js';
import { BANK } from '../src/cases/words.js';
import { PIC } from '../src/cases/mech.js';
const ends = new Set(PIC.flatMap(([k]) => [[...k][0], [...k].pop()]));
for (const C of Object.values(CASES)) { if (process.argv[2] && C.id !== process.argv[2]) continue;
  for (const n of [4, 5]) for (const T of C.T[n]) for (const rule of Object.keys(C.rules)) {
    const B = C.B[n].find(b => !C.rules[rule].needB || C.rules[rule].needB([...b]));
    const R1 = C.rules[rule], o = [...T].map((ch, k) => C.rooms.map((r, i) => { const L = r.words.split(' ').concat(BANK).filter(w => [...w].length <= 6 && chOf(C, rule, w, R1.sort ? 1 : noOf(C, rule, k, B)) === ch && w !== T && (r.mech !== 'frames' || [...w].every(c => ends.has(c))) && (!['strings', 'price'].includes(r.mech) || new Set(w).size >= 3)); return L.length ? i + ':' + L.length : ''; }).filter(Boolean));
    let cnt = 0; const go = (k, u) => { if (k === n) { cnt++; return; } o[k].forEach(x => { const i = x.split(':')[0]; if (!u.includes(i)) go(k + 1, u.concat(i)); }); }; go(0, []);
    console.log(C.id, T, rule, '割り当て' + cnt, [...T].map((c, k) => c + '[' + o[k].reduce((s, x) => s + +x.split(':')[1], 0) + '語' + o[k].length + '部屋]').join(' '));
  } }
