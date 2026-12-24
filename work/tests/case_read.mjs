// node tests/case_read.mjs [件数] [舞台id]  本編：読み上げ用の説明（aria-label）に、解き方や答えが出ていないか／破れた紙・灯りのボタンが、決まりを使わないと決まらないか
import { readFileSync } from 'node:fs';
import { makeCtx, EXTRA_DICTS as EX } from '../src/core/data.js';
import { CASES, generateCase, caseBody, tagsHtml } from '../src/cases/index.js';
import { PIC } from '../src/cases/mech.js';
const J = f => JSON.parse(readFileSync(new URL('../data/' + f, import.meta.url), 'utf8'));
const ctx = makeCtx({ dict: J('dict_words.json'), tables: J('tables_kana.json'), story: J('story_parts.json'), extra: Object.fromEntries(EX.map(n => [n, J('dicts/dict_' + n + '.json')])) }, { k: false, env: { sense: process.env.SENSE === 'sit' ? 'it' : !!process.env.SENSE } });
const N = +process.argv[2] || 30, only = process.argv[3], NG = /番目に|文字目|段目が|いちばん大き|大きいジャンプ|つま先|指\d|回またたく|\d時|時の向き|をさして|伸びて|まわりに|深い|浅い|長い矢印|短い矢印|さかさ|鏡の中/, names = new Set(PIC.map(([k]) => k));
let bad = 0, torn = 0, two = 0, bulbs = 0, one = 0; const seen = new Set();
const sorted = w => [...w].sort().join('');
for (const C of Object.values(CASES)) { if (only && C.id !== only) continue;
  const words = new Set(ctx.dict.list.map(e => e.kana).concat(C.rooms.flatMap(r => r.words.split(' '))));
  for (const d of ['intro', 'easy', 'normal', 'hard', 'master']) for (let i = 0; i < N; i++) {
    const G = generateCase(C, 'r' + i, ctx, { d }); if (!G) { bad++; continue; }
    const A = { G, S: { solved: Object.fromEntries(G.puzzles.map(p => [p.id, true])) }, esc: x => String(x) };
    for (const p of G.puzzles) {
      // 話し相手の名前（th.nm）と、番号の絵の名前（ろうそくなど）は、そのまま出してよい
      const html = caseBody(A, p) + (p.tier === 'big' ? tagsHtml(A, true) : '');
      for (const [, l] of html.matchAll(/aria-label="([^"]*)"/g)) if (NG.test(l) || (names.has(l.replace(/の絵$/, '')) && p.tier !== 'mid' && l !== (p.room && p.room.th && p.room.th.nm)) || (p.tier !== 'mid' && l.includes(p.answer))) { bad++; const k = p.typeId + l; if (!seen.has(k)) { seen.add(k); console.log(C.id, d, p.typeId, l); } }
      if (d !== 'intro' && p.typeId === 'case_torn') { torn++; const cs = p.data.ps.map(x => x.c), L = [...p.answer].length; if ([...words].some(w => w !== p.answer && [...w].length === L && new Set(w).size === L && [...w].every(c => cs.includes(c)))) two++; }
      if (d !== 'intro' && p.typeId === 'case_bulbs') { bulbs++; if (p.data.keys.filter(k => k.p.length === 1).map(k => k.c).join('').length === [...p.answer].length && sorted(p.data.keys.filter(k => k.p.length === 1).map(k => k.c).join('')) === sorted(p.answer)) one++; }
    }
  } }
console.log(`読み上げ文の問題 ${bad}　破れた紙 ${torn}問のうち、別の言葉も作れる ${two}問　灯りのボタン ${bulbs}問のうち、1つだけつく字で解ける ${one}問`); process.exit(bad || one ? 1 : 0);
