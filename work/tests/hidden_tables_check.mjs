// node tests/hidden_tables_check.mjs … 隠し謎のしかけ（FORESHADOW のキー）すべてに、結末の説明（HOW）と最後の扉の一言（SCENE_NUDGE）があるか
import { readFileSync } from 'node:fs';
import { FORESHADOW } from '../src/core/engine.js';
const here = new URL('.', import.meta.url), T = f => readFileSync(new URL('../src/ui/' + f, here), 'utf8');
const app = T('app.js'), board = T('board.js');
const how = app.slice(app.indexOf('const HOW = {'), app.indexOf('};', app.indexOf('const HOW = {'))), nud = board.slice(board.indexOf('const SCENE_NUDGE = {'), board.indexOf('};', board.indexOf('const SCENE_NUDGE = {')));
let err = 0;
for (const k of Object.keys(FORESHADOW)) { const re = new RegExp('\\b' + k + ':'); if (!re.test(how)) { err++; console.log('HOW なし', k); } if (!re.test(nud)) { err++; console.log('SCENE_NUDGE なし', k); } }
console.log(`しかけ ${Object.keys(FORESHADOW).length}種　漏れ ${err}`);
