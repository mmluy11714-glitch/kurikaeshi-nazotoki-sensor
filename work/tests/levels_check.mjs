// node tests/levels_check.mjs  levels.js の id が実在する型かを確かめる（打ち間違いは黙って無視されるため）
import { LV, GOJUON, PAINT, HIRA, PARTS } from '../src/puzzles/levels.js';
import { TYPE } from '../src/puzzles/index.js';
const errs = [];
const chk = (name, ids) => [...ids].forEach(id => { if (!TYPE[id]) errs.push(`${name} に存在しない型 ${id}`); });
chk('LV', Object.keys(LV)); [['GOJUON', GOJUON], ['PAINT', PAINT], ['HIRA', HIRA], ['PARTS', PARTS]].forEach(([n, s]) => chk(n, s));
console.log(`エラー ${errs.length}`); errs.slice(0, 30).forEach(e => console.log(' ', e));
process.exit(errs.length ? 1 : 0);
