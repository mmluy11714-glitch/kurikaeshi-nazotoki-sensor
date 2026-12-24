// node tests/story_check.mjs [--print N] … 物語の部品の組み合わせを全部作り、破綻しないかを確かめる
// ・前提の事柄（gives/needs/bans）が合う組み合わせだけが選ばれるか ・差し込み口が全部埋まるか ・ほかの舞台の人物名や道具名が混ざらないか
// ・関係を決めつける言葉がないか ・真の結末に {{true}} {{false}}、偽の結末に {{submitted}} があるか ・最後の場面に違和感の一文があるか
import { readFileSync, writeFileSync } from 'node:fs';
import { composeStory, storyPicks, storyOk, withForeshadow, fill, memoLine, memoOpen } from '../src/story/composer.js';
import { FORESHADOW } from '../src/core/engine.js';
import { createRng } from '../src/core/prng.js';
const J = f => JSON.parse(readFileSync(new URL('../data/' + f, import.meta.url), 'utf8'));
const story = J('story_parts.json'), stages = J('stages.json').stages, parts = story.parts;
const errs = []; const n = { page: 0, explore: 0 }; const samples = [];
const g = { T: 'ほんとう', B: 'おもて', puzzles: [{ tier: 'big', data: { k: 3 } }] };
const ALLOWED = /\{\{(true|false|submitted|windows)\}\}/g;
const all = story.stories.concat(stages);
for (const [flow, list] of [['page', story.stories], ['explore', stages]]) for (const base of list) {
  if (!base.intros || base.intros.length < 2) errs.push(base.id + ' 導入が2つない');
  if (!base.numLine || !base.numLine.includes('{{k}}')) errs.push(base.id + ' 大謎で使う数の一文がない');
  if (!base.prefer || !base.prefer.length) errs.push(base.id + ' 舞台に合う言葉の分類がない');
  if (!/表|あわてんぼう/.test(base.finalScene)) errs.push(base.id + ' 最後の場面に違和感の一文がない');
  const others = all.filter(o => o.id !== base.id).flatMap(o => [o.vars.keeper, o.vars.lock, o.vars.place]).filter(w => !Object.values(base.vars).some(v => v.includes(w)));
  const picks = storyPicks(base, parts); n[flow] += picks.length;
  if (picks.length < 24) errs.push(base.id + ' 組み合わせが少ない ' + picks.length);
  for (const p of picks) {
    const st = composeStory(base, parts, 'x', p), key = `${base.id}:${p.i}:${p.inc}:${p.tw}:${p.end}`;
    const texts = [...st.prologue, st.midIntro, ...st.good, ...st.bad, st.finalScene];
    for (const t of texts) {
      const left = t.replace(ALLOWED, '');
      const left2 = left.replace(/\{\{k\}\}/g, '');
      if (/\{\{|\}\}|undefined/.test(left2)) errs.push(key + ' 埋まらない差し込み口: ' + t);
      if (/二人|ふたり|夫婦/.test(t)) errs.push(key + ' 関係を決めつける言葉: ' + t);
      for (const w of others) if (t.includes(w)) errs.push(key + ' ほかの舞台の言葉「' + w + '」: ' + t);
    }
    // 人物：始まりで人物を出したと印をつけた部品は、本文にも人物の名前（呼び名）があること。始まりに出ない人物は、途中や結末に出ないこと
    const names = [base.vars.keeper].concat(base.keeperAlias || []), hasName = t => names.some(w => t.includes(w));
    const gk = [base.intros[p.i], base.clue].some(x => (x.gives || []).includes('keeper') && !hasName(x.text));
    if (gk) errs.push(key + ' 人物を出すはずの部品に名前がない');
    if (!st.prologue.some(hasName) && texts.slice(3).some(hasName)) errs.push(key + ' 始まりに出ない人物が後で出る');
    if (st.prologue.join('').includes('姿を消した') && texts.some(t => t.includes('静かに待っている'))) errs.push(key + ' 人物がいるのにいない');
    if (!st.good.join('').includes('{{true}}') || !st.good.join('').includes('{{false}}')) errs.push(key + ' 真の結末の差し込み口');
    if (!st.bad.join('').includes('{{submitted}}')) errs.push(key + ' 偽の結末の差し込み口');
    if (/\{\{/.test([...st.prologue, ...st.good, ...st.bad].map(t => fill(t, g, 'おもて')).join(''))) errs.push(key + ' fill後に残る');
    if (!st.prologue.map(t => fill(t, g)).join('').includes('三')) errs.push(key + ' はじめの物語に数が出ない');
    // 伏線と回収（必須）：どの隠しの仕掛けでも、始まりに伏線、真の結末に回収、偽の結末に思い出させる一文が入る
    for (const H of ['HA', 'HB', 'HC', 'HD', 'HF', 'HG', 'HK']) {
      const f = withForeshadow(st, FORESHADOW[H]);
      if (f.prologue[f.prologue.length - 1] !== FORESHADOW[H].plant || !f.good.includes(FORESHADOW[H].recall) || !f.bad.includes(FORESHADOW[H].retry) || !f.good.join('').includes('{{true}}')) errs.push(key + ' 伏線回収 ' + H);
    }
    samples.push({ flow, base, st: withForeshadow(st, FORESHADOW[['HA', 'HB', 'HC', 'HD', 'HF', 'HG', 'HK'][p.end % 7]]), key });
  }
  // 合わないと決めた組み合わせが本当に除かれているか（例：人物が待っている導入＋置き手紙）
  const T = (parts.twists || [null]).length;
  for (let i = 0; i < base.intros.length; i++) for (let inc = 0; inc < parts.incidents.length; inc++) for (let tw = 0; tw < T; tw++) for (let end = 0; end < parts.endings.length; end++) {
    const p = { i, inc, tw, end }; if (storyOk(base, parts, p)) continue;
    const st = composeStory(base, parts, 'x', p);
    if (!st.prologue) errs.push('除外の確認に失敗');
  }
}
// 思い出の設定と並べても崩れない
for (const m of [{ names: ['たろう'] }, { names: ['たろう', 'はなこ', 'じろう', 'さぶろう'], place: '夏の海' }, { n1: 'a', n2: 'b' }, {}]) { const l = memoLine(m), o = memoOpen(m); if (/\{\{|undefined/.test(l + o)) errs.push('思い出の文: ' + l + o); }
const k = process.argv.indexOf('--print');
if (k > 0) {
  const R = createRng('print'), N = +process.argv[k + 1] || 6, out = [];
  for (let i = 0; i < N; i++) { const s = samples[R.int(0, samples.length - 1)]; out.push(`■ ${s.base.title}（${s.st.sub}）[${s.key}]\n${s.st.prologue.join('\n')}\n…（途中）${s.st.midIntro}\n…（最後）${s.st.finalScene}\n【真】${s.st.good.map(t => fill(t, g)).join('\n')}\n【偽】${s.st.bad.map(t => fill(t, g, 'おもて')).join('\n')}\n`); }
  writeFileSync('/tmp/story_samples.txt', out.join('\n'));
}
console.log(`組み合わせ：ページ ${n.page}通り（${story.stories.length}舞台）・探索 ${n.explore}通り（${stages.length}舞台）　合わせて ${n.page + n.explore}通り　部品：導入${all.reduce((a, b) => a + b.intros.length, 0)}・事件${parts.incidents.length}・転機${parts.twists.length}・結末${parts.endings.length}組　エラー ${errs.length}`);
if (errs.length) { console.log([...new Set(errs)].slice(0, 25).join('\n')); process.exitCode = 1; }
