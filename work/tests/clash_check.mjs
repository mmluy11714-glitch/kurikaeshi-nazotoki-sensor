// node tests/clash_check.mjs  名前の衝突：あとから足した部品（mech6〜・fx.js）が、元からある謎・動き・見た目を上書きしていないか
import { readFileSync, readdirSync } from 'node:fs';
const R = new URL('..', import.meta.url), T = f => readFileSync(new URL(f, R), 'utf8'); let bad = 0; const ng = (...a) => { bad++; console.log('×', ...a); };
// 謎と動き：1つのファイルを読むたびに、前にあった名前が別の物に替わっていないか
const { MECH } = await import('../src/cases/mech.js'), { TOYS } = await import('../src/ui/toy.js'), was = [{ ...MECH }, { ...TOYS }];
const files = readdirSync(new URL('src/cases', R)).filter(f => /^mech\d+\.js$/.test(f)).sort((a, b) => parseInt(a.slice(4)) - parseInt(b.slice(4)));
for (const f of files) { await import('../src/cases/' + f); [MECH, TOYS].forEach((o, i) => { for (const k in o) { if (was[i][k] && was[i][k] !== o[k]) ng(f, i ? '動き' : '謎', k); was[i][k] = o[k]; } }); }
// 見た目：「節目の演出」から下の決まりは、先頭のクラスが、演出と新しい謎のファイルの中だけで使われていること
const css = T('styles/main.css'), add = css.slice(css.indexOf('節目の演出（fx.js）')).replace(/\/\*[\s\S]*?\*\//g, ''), NEW = /mech([6-9]|\d\d)\.js$|ui\/fx\.js$/;
const old = ['src/cases', 'src/ui', 'src/puzzles'].flatMap(d => readdirSync(new URL(d, R)).filter(f => f.endsWith('.js')).map(f => d + '/' + f)).filter(f => !NEW.test(f)), names = new Map();
for (const f of old) { const t = T(f); for (const [, m] of t.matchAll(/class="([^"]*)"/g)) for (const [c] of m.replace(/\$\{[^}]*\}/g, ' ').matchAll(/[A-Za-z_][\w-]*/g)) names.set(c, f); for (const [, c] of t.matchAll(/classList\.\w+\('([\w-]+)'/g)) if (!names.has(c)) names.set(c, f); }
for (const [, sels] of add.replace(/@keyframes[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, '').replace(/@media[^{]*\{/g, '').matchAll(/([^{}]+)\{/g)) for (const s of sels.split(',')) { const m = s.trim().match(/^\.([\w-]+)/); if (!m || /^(startwin|stpl|plic|nosense|cs-tilt|cs-svg)$/.test(m[1])) continue; if (names.has(m[1])) ng('見た目', s.trim().slice(0, 60), '元の使い先', names.get(m[1])); }
// 前から（2026-12-24 の公開版 4f2c3a5 で）ある謎が、元の作りのままか
for (const [k, l] of [['lamp', '色の光'], ['turn', '']]) if (!MECH[k] || MECH[k].sense !== undefined) ng('元の謎が別物に', k, l);
console.log('衝突', bad); process.exit(bad ? 1 : 0);
