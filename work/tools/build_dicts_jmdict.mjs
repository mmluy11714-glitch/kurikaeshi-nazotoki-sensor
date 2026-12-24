// JMdict（よく使う語だけの版）で辞書を作り直す
// 使い方：node tools/build_dicts_jmdict.mjs <jmdict-eng-common-*.json> <jmdict-eng-*.json（全部入り）>
// よく使う語だけの版（common）から新しい語を作り、全部入りの版で「辞書にある語か」を確かめる
// （common は新聞・基本語の印がある語だけなので、しまうま・もやし のような身近な語も入っていない。存在の確認には全部入りを使う）
// 元データは jmdict-simplified（https://github.com/scriptin/jmdict-simplified）の配布ファイル。中身はデータとして読むだけ
// 何度実行しても同じ結果になるよう、前回この道具が足した分（src:'jmdict'／add:'jm'）と印（nojm）は先に消してから作り直す
import { readFileSync, writeFileSync } from 'node:fs';
const root = new URL('..', import.meta.url);
const P = f => new URL('data/' + f, root);
const src = process.argv[2];
if (!src) { console.error('JMdict の JSON の場所を指定してください'); process.exit(1); }
const JM = JSON.parse(readFileSync(src, 'utf8'));
const FULL = process.argv[3] ? JSON.parse(readFileSync(process.argv[3], 'utf8')) : JM;
const CREDIT = 'This file includes material from the JMdict dictionary files in accordance with the licence provisions of the Electronic Dictionaries Research Group (EDRDG). JMdict is licensed under CC BY-SA 4.0. See https://www.edrdg.org/edrdg/licence.html ／ この辞書ファイルは EDRDG の JMdict を CC BY-SA 4.0 のもとで使っている。';
const meta = { source: 'JMdict via jmdict-simplified ' + JM.version + ' (new entries from common entries; existence checked against the full file)', dictDate: JM.dictDate, license: 'CC BY-SA 4.0', attribution: 'Electronic Dictionaries Research Group (EDRDG)' };
const arr = v => Array.isArray(v) ? v : (v && v.items) || [];
const rd = f => arr(JSON.parse(readFileSync(P(f), 'utf8')));
const wr = (f, items) => writeFileSync(P(f), JSON.stringify({ _credit: CREDIT, _meta: meta, items }, null, 1) + '\n');
const hira = s => s.replace(/[\u30a1-\u30f6]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
const SEION = new Set([...'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん']);
const seion = s => [...s].every(c => SEION.has(c));
const HAN = /^[\p{Script=Han}々]+$/u;
const DARK = new Set(['vulg', 'X', 'derog', 'sens']);
const RARE = new Set(['arch', 'obs', 'rare', 'obsc']);

// 読み（ひらがな）→ 項目
const byYomi = new Map();
const entries = JM.words.map(w => {
  const misc = new Set(w.sense.flatMap(s => s.misc));
  const pos = new Set(w.sense.flatMap(s => s.partOfSpeech));
  const e = {
    id: w.id,
    kanjiC: w.kanji.filter(k => k.common && !k.tags.some(t => ['rK', 'sK', 'oK', 'iK', 'ateji'].includes(t))).map(k => k.text),
    kanjiAll: w.kanji.map(k => k.text),
    kana: w.kana.filter(k => k.common).map(k => ({ text: k.text, h: hira(k.text), to: k.appliesToKanji })),
    kanaAll: w.kana.map(k => hira(k.text)),
    noun: pos.has('n'),
    dark: [...misc].some(m => DARK.has(m)),
    rare: [...misc].some(m => RARE.has(m)),
    yoji: misc.has('yoji'),
    uk: w.sense.every(s => s.misc.includes('uk'))
  };
  for (const k of e.kana) { if (!byYomi.has(k.h)) byYomi.set(k.h, []); byYomi.get(k.h).push(e); }
  return e;
});
// 全部入りの版：読み → 項目（存在の確認用）
const byYomiF = new Map();
const entriesF = FULL.words.map(w => {
  const e = { kanjiAll: w.kanji.map(k => k.text), kanaAll: w.kana.map(k => hira(k.text)), dark: w.sense.flatMap(s => s.misc).some(m => DARK.has(m)) };
  for (const y of new Set(e.kanaAll)) { if (!byYomiF.has(y)) byYomiF.set(y, []); byYomiF.get(y).push(e); }
  return e;
});
const has = y => byYomiF.has(y);
const common = y => byYomi.has(y);
const kanjiOK = (y, kanji) => (byYomiF.get(y) || []).some(e => e.kanjiAll.includes(kanji) || e.kanaAll.includes(hira(kanji)) || hira(kanji) === y);
const stat = {};

// ── 1. 確認済みの語（data/dicts/dict_words.json）：JMdict に無い語に印 ──
const words = rd('dicts/dict_words.json').map(({ nojm, nojmk, uncommon, ...e }) => e);
for (const e of words) { if (!has(e.yomi)) e.nojm = true; else { if (!kanjiOK(e.yomi, e.kanji)) e.nojmk = true; if (!common(e.yomi)) e.uncommon = true; } }
stat.words = { 件数: words.length, JMdictに無い: words.filter(e => e.nojm).length, 読みはあるが表記が違う: words.filter(e => e.nojmk).length, よく使う語の印なし: words.filter(e => e.uncommon).length };
wr('dicts/dict_words.json', words);

// ── 2. 謎に使う語（data/dict_words.json）：印をつけ、確認済みの語から清音だけの語を足す ──
const TAG = { 食べ物: '食べ物', 動物: '動物', 日用品: 'もの', 道具: 'もの', 服: 'もの', 乗り物: 'もの', 音楽: 'もの', 場所: '場所', 自然: '自然', 植物: '自然', 季節: '時間', 時間: '時間', ことば: 'ことば', 学校: 'ことば', 方位: 'ことば', 体: '体', 行動: '行動', 気持ち: '気持ち', 人: '人', スポーツ: 'スポーツ', 仕事: '仕事', 行事: '行事', 色: '色', 素材: '素材', 形: '形' };
const before = rd('dict_words.json').filter(e => e.add !== 'jm').map(({ nojm, uncommon, ...e }) => e);
const known = new Set(before.map(e => e.kana));
const darkY = y => (byYomiF.get(y) || []).length > 0 && (byYomiF.get(y) || []).every(e => e.dark);
for (const e of before) { if (!has(e.kana)) e.nojm = true; else if (!common(e.kana)) e.uncommon = true; }
const added = [];
for (const w of words) {
  if (w.nojm || w.nojmk || known.has(w.yomi) || !seion(w.yomi) || darkY(w.yomi)) continue;
  const n = [...w.yomi].length; if (n < 2 || n > 5) continue;
  const tag = TAG[w.genre]; if (!tag) continue;
  known.add(w.yomi); added.push({ kana: w.yomi, len: n, tags: [tag], level: w.level || 1, add: 'jm' });
}
const eng = before.concat(added);
stat.engine = { 前: before.length, JMdictに無い語: before.filter(e => e.nojm).length, 足した語: added.length, 後: eng.length, 答えに使える語: eng.filter(e => !e.nojm && (e.level || 1) === 1).length, 答えに使える語_前: before.filter(e => (e.level || 1) === 1).length };
wr('dict_words.json', eng);

// ── 3. 同じ読み（dict_homophones.json）：JMdict の名詞から作り、確認済みの分と合わせる ──
const homoJM = new Map();
for (const [y, es] of byYomi) {
  const n = [...y].length; if (n < 2 || n > 5) continue;
  const ms = []; const seen = new Set();
  for (const e of es) {
    if (!e.noun || !e.kanjiC.length || e.uk) continue;
    const k = e.kanjiC.find(t => { const ka = e.kana.find(x => x.h === y); return !ka || ka.to.includes('*') || ka.to.includes(t); });
    if (!k || seen.has(k)) continue; seen.add(k);
    ms.push({ kanji: k, src: 'jmdict', ...(e.dark ? { dark: true } : {}), ...(e.rare ? { rare: true } : {}) });
  }
  if (ms.length >= 2) homoJM.set(y, ms);
}
const homoOld = rd('dicts/dict_homophones.json').map(g => ({ ...g, meanings: g.meanings.filter(m => m.src !== 'jmdict').map(({ nojm, ...m }) => m) })).filter(g => g.src !== 'jmdict');
let flagged = 0, addM = 0;
for (const g of homoOld) {
  for (const m of g.meanings) if (!kanjiOK(g.yomi, m.kanji)) { m.nojm = true; flagged++; }
  const have = new Set(g.meanings.map(m => m.kanji));
  for (const m of homoJM.get(g.yomi) || []) if (!have.has(m.kanji)) { g.meanings.push(m); addM++; }
}
const oldY = new Set(homoOld.map(g => g.yomi));
const homoNew = [...homoJM].filter(([y]) => !oldY.has(y)).map(([yomi, meanings]) => ({ yomi, src: 'jmdict', meanings }));
const homo = homoOld.concat(homoNew);
stat.homophones = { 前: homoOld.length, JMdictに無い表記: flagged, 既存の読みに足した表記: addM, 新しい読み: homoNew.length, 後: homo.length, 絵つきで謎に使える読み_前: homoOld.filter(g => !g.dark && g.meanings.filter(m => m.emoji && !m.dark).length >= 2).length, 絵つきで謎に使える読み_後: homo.filter(g => !g.dark && g.meanings.filter(m => m.emoji && !m.dark && !m.nojm).length >= 2).length };
wr('dicts/dict_homophones.json', homo);

// ── 4. 熟語（dict_jukugo.json）：JMdict の二字・四字の漢字表記から作り、確認済みの分と合わせる ──
const jkOld = rd('dicts/dict_jukugo.json').filter(e => e.src !== 'jmdict').map(({ nojm, ...e }) => e);
const jkHave = new Set(jkOld.map(e => e.kanji));
for (const e of jkOld) { const ok = entriesF.some(x => x.kanjiAll.includes(e.kanji) && x.kanaAll.includes(e.yomi)); if (!ok) e.nojm = true; }
const jkNew = [];
for (const e of entries) for (const k of e.kanjiC) {
  const n = [...k].length; if ((n !== 2 && n !== 4) || !HAN.test(k) || jkHave.has(k)) continue;
  const ka = e.kana.find(x => x.to.includes('*') || x.to.includes(k)); if (!ka) continue;
  jkHave.add(k);
  jkNew.push({ kanji: k, yomi: ka.h, type: n === 2 ? '二字' : '四字', src: 'jmdict', ...(e.yoji ? { yoji: true } : {}), ...(e.dark ? { dark: true } : {}), ...(e.rare ? { rare: true } : {}) });
}
const jk = jkOld.concat(jkNew);
stat.jukugo = { 前: jkOld.length, JMdictに無い: jkOld.filter(e => e.nojm).length, 足した: jkNew.length, 後: jk.length, 二字: jk.filter(e => e.type === '二字').length, 四字: jk.filter(e => e.type === '四字').length, うち四字熟語の印: jk.filter(e => e.yoji).length };
wr('dicts/dict_jukugo.json', jk);
console.log(JSON.stringify({ JMdict: { 版: JM.version, 日付: JM.dictDate, 項目: JM.words.length }, ...stat }, null, 1));
