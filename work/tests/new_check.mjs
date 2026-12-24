// node tests/new_check.mjs <しかけのid,…> [語数]  新しい系統の謎：作れる・答えが1つ・盤に答えが出ない・ヒントに答えが出ない・時間
import { readFileSync } from 'node:fs';
import { makeCtx, EXTRA_DICTS as EX } from '../src/core/data.js';
import { createRng } from '../src/core/prng.js';
import { CASES, lookOf } from '../src/cases/index.js';
import { MECH } from '../src/cases/mech.js';
import { ANY, GRP, FREE } from '../src/cases/mech7.js';
import { TOUCH_MIN } from '../src/cases/touch.js';
const J = f => JSON.parse(readFileSync(new URL('../data/' + f, import.meta.url), 'utf8'));
const ctx = makeCtx({ dict: J('dict_words.json'), tables: J('tables_kana.json'), story: J('story_parts.json'), extra: Object.fromEntries(EX.map(n => [n, J('dicts/dict_' + n + '.json')])) }, { k: false, env: { sense: true } });
const words = [...new Set(Object.values(CASES).flatMap(c => c.rooms.flatMap(r => r.words.split(' '))))].filter(w => ctx.K.ok(w)); ctx.words = new Set(words);
const ids = process.argv[2] && process.argv[2] !== 'all' ? process.argv[2].split(',') : Object.keys(ANY).concat(Object.keys(TOUCH_MIN)), N = +process.argv[3] || 300; let bad = 0;
const NG = /番目に|文字目|段目が|いちばん大き|大きいジャンプ|つま先|指\d|回またたく|\d時|時の向き|をさして|伸びて|まわりに|深い|浅い|長い矢印|短い矢印|さかさ|鏡の中/;
for (const id of ids) {
  const m = MECH[id]; if (!m) { bad++; console.log(id, '登録が無い'); continue; } const e = {}, E = k => { e[k] = (e[k] || 0) + 1; bad++; }; let ok = 0, nul = 0, no = 0, mx = 0; const R0 = createRng('nc:' + id), ls = new Set();
  if (m.sense && !GRP[m.sense] && !FREE.has(m.sense)) E('機能の区分が無い ' + m.sense);
  for (let i = 0; i < N; i++) for (const lv of [3, 4, 5]) { const w = R0.pick(words); if (!m.ok(w, ctx)) { no++; continue; } const t = Date.now(); let d = null; for (let r = 0; r < 14 && !d; r++) d = m.gen(w, createRng(`${id}:${i}:${lv}:${r}`), ctx, lv, {}); mx = Math.max(mx, Date.now() - t); if (!d) { nul++; continue; } ok++; ls.add([...w].length);
    const s = m.solve(JSON.parse(JSON.stringify(d)), ctx); if (s.length !== 1 || s[0] !== w) E('答えが1つでない'); const th = (ANY[id] || {}).th || {}, hs = m.hints(d, w, th), v = m.view(d, { esc: String }, th); if (hs.length !== 3 || hs.some(x => !x || /undefined|NaN/.test(x))) E('ヒントの数'); if (hs.slice(0, 2).some(x => x.includes(w)) || hs[2].includes(w)) E('ヒントに答え'); if (/undefined|NaN|\[object/.test(v)) E('表示にundefined');
    const b = v.replace(/<p class="cs-say">.*?<\/p>/g, ''), one = [...b.replace(/<[^>]*>/g, ' ').matchAll(/(?<=^|\s)[ぁ-ん](?=\s|$)/g)].join(''); if (b.replace(/<[^>]*>/g, '').replace(/\s+/g, '').includes(w) || one.includes(w)) E('盤に答え（作り直される）'), bad--; for (const [, l] of v.matchAll(/aria-label="([^"]*)"/g)) if (NG.test(l) || l.includes(w)) E('読み上げで分かる ' + l); if (d && m.near) { const q = m.near(d); if (q && q[0] === w) E('near が答え'); } }
  console.log(id.padEnd(10), '段', (ANY[id] || {}).up || TOUCH_MIN[id], '系統', lookOf(id), '作れた', ok, '作れず', nul, '使えない語', no, '字数', [...ls].sort().join(''), `最大${mx}ms`, JSON.stringify(e)); if (nul > ok * 0.05 || ok < N * 0.6) { bad++; console.log('  ↑作れる割合が低い'); }
}
console.log('エラー', bad); process.exit(bad ? 1 : 0);
