// node tests/spots_check.mjs  挿絵スプライトの順序（spots.js の ORDER）と tools/spots.txt の一致、全型が実在すること、素材シートがあることを確かめる
import { readFileSync, existsSync } from 'node:fs';
import { ORDER } from '../src/puzzles/spots.js';
import { TYPE } from '../src/puzzles/index.js';
const txt = readFileSync(new URL('../tools/spots.txt', import.meta.url), 'utf8').split('\n').filter(Boolean).map(l => l.split('|')[0]);
const errs = [];
if (txt.length !== ORDER.length) errs.push(`数が違う spots.txt=${txt.length} ORDER=${ORDER.length}`);
txt.forEach((id, i) => { if (ORDER[i] !== id) errs.push(`${i + 1}番目：spots.txt=${id} ORDER=${ORDER[i]}`); });
ORDER.forEach(id => { if (!TYPE[id]) errs.push('存在しない型 ' + id); });
if (new Set(ORDER).size !== ORDER.length) errs.push('ORDER に重複');
const src = readFileSync(new URL('../src/puzzles/spots.js', import.meta.url), 'utf8');
const ready = +src.match(/const READY = (\d+)/)[1];
for (let n = 1; n <= ready; n++) if (!existsSync(new URL(`../assets/art/spot/s${n}.webp`, import.meta.url))) errs.push(`s${n}.webp が無い`);
console.log(`型 ${ORDER.length}・READY=${ready}・エラー ${errs.length}`); errs.slice(0, 20).forEach(e => console.log(' ', e));
process.exit(errs.length ? 1 : 0);
