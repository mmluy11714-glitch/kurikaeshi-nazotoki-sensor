// 1ファイル版を jsdom で開き、通しプレイを自動で回す（node tests/ui_flow.cjs [件数] [jsdomの場所]）
// むずかしさ3段階：easy・normal は大謎の答えで真のクリア。hard は大謎の答えを「こたえ」に出すと不正解、手帳の「ひとこと」をつないだ隠し謎の答えで真のクリア
const path = require('path'), fs = require('fs');
const { JSDOM, VirtualConsole } = require(process.argv[3] || 'jsdom');
const html = fs.readFileSync(path.join(__dirname, '..', 'play_bundle.html'), 'utf8');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const KATA = s => s.replace(/[ぁ-ん]/g, c => String.fromCharCode(c.charCodeAt(0) + 0x60));
const G46 = 'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん';
(async () => {
  const { makeCtx, EXTRA_DICTS } = await import('../src/core/data.js');
  const { generate, flowOf, hiddenSources, mixD } = await import('../src/core/engine.js');
  const { pickStory } = await import('../src/story/composer.js');
  const { TYPE } = await import('../src/puzzles/index.js');
  const STAGES = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'stages.json'), 'utf8')).stages.filter(s => !s.draft);
  const J = f => JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', f), 'utf8'));
  const data = { dict: J('dict_words.json'), tables: J('tables_kana.json'), story: J('story_parts.json'), extra: Object.fromEntries(EXTRA_DICTS.map(n => [n, J('dicts/dict_' + n + '.json')])) };
  const ctxs = [makeCtx(data, { k: false }), makeCtx(data, { k: true })];
  const N = +process.argv[2] || 30, errs = [], stat = { flow: {}, H: {}, mode: {}, d: {}, f: {}, k: 0, types: {} };
  for (let k = 0; k < N; k++) {
    const mode = ['solo', 'race', 'coop'][k % 3], seed = 'UI' + k, n = mode === 'solo' ? 1 : 2 + (k % 3), p = mode === 'coop' ? 1 + (k % n) : 1;
    const memoOn = mode === 'solo' && k % 6 === 3, memoT = memoOn ? ['はわい', 'さくら', 'ひかりの'][k % 3] : '';
    const d = memoOn ? 'hard' : ['intro', 'easy', 'normal', 'hard', 'master'][k % 5];
    const kk = k % 4 === 3, f0 = ['explore', 'page', '', 'room', 'explore', 'page'][k % 6];
    // 物語の回（src/cases）は tests/case_flow.cjs で見る。ここでは寄せ集めの回（f=mix）を通す
    const mix = mode !== 'coop' && !kk && !memoOn && f0 !== 'page', f = mix ? '' : f0;
    const q = `?seed=${seed}${mode !== 'solo' ? `&mode=${mode}&n=${n}&p=${p}` : ''}${d !== 'normal' ? '&d=' + d : ''}${kk ? '&k=1' : ''}${mix ? '&f=mix' : f ? '&f=' + f : ''}`;
    const vc = new VirtualConsole(); vc.on('jsdomError', e => errs.push(seed + ' jsdom ' + e.message));
    const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'https://example.test/' + q, virtualConsole: vc, pretendToBeVisual: true,
      beforeParse(w) { if (memoOn) w.localStorage.setItem('nazo.v5.memo', JSON.stringify(k % 12 === 3 ? { n1: 'たろう', n2: 'はなこ', place: 'ハワイ', word: memoT, useT: true } : { names: ['たろう', 'はなこ', 'じろう'], place: '夏の海', word: memoT, useT: true })); w.scrollTo = () => {}; w.scrollBy = () => {}; w.Element.prototype.scrollIntoView = function () {}; const st = w.setTimeout; w.setTimeout = (f, ms, ...a) => st(f, ms === 900 ? 1 : ms, ...a); } });
    const w = dom.window, doc = w.document, $ = s => doc.querySelector(s), app = () => doc.getElementById('app').textContent;
    await sleep(30);
    const fl = flowOf(seed, { d: mixD(d).d, f });
    const stList = f === 'room' ? STAGES.filter(s => s.kind === 'room') : f === 'explore' ? STAGES.filter(s => s.kind !== 'room') : STAGES;
    const base = pickStory(fl === 'explore' ? stList : data.story.stories, seed, null);
    const g = generate(seed, ctxs[kk ? 1 : 0], { ...mixD(d), coop: mode === 'coop', f, T: memoT, prefer: base.prefer || [] });
    if (memoOn && g.T !== memoT) errs.push(seed + ' 思い出の言葉が答えにならない');
    if (kk) stat.k++; g.puzzles.forEach(x => { stat.types[x.typeId] = (stat.types[x.typeId] || 0) + 1; });
    stat.flow[g.flow] = (stat.flow[g.flow] || 0) + 1; stat.H[g.H] = (stat.H[g.H] || 0) + 1; stat.mode[mode] = (stat.mode[mode] || 0) + 1; stat.d[d] = (stat.d[d] || 0) + 1; stat.f[f || '-'] = (stat.f[f || '-'] || 0) + 1;
    const click = s => { const el = $(s); if (!el) throw new Error(seed + ' no ' + s); el.click(); };
    const submit = (id, v) => { const i = $('#in-' + id); if (!i) throw new Error(seed + ' no input ' + id); i.value = v; $(`form[data-id="${id}"]`).dispatchEvent(new w.Event('submit', { cancelable: true, bubbles: true })); };
    const bb = pz => { if (pz.typeId !== 'bbox') return; const c = $('#c-' + pz.id); c.querySelector('.bbin').value = pz.answer; c.querySelector('[data-bb]').click(); if (c.querySelector('.bbout').textContent !== pz.data.target) errs.push(seed + ' 変換機 ' + c.querySelector('.bbout').textContent); };
    // 謎の画面の補助：五十音の番号を使う型は番号つきの五十音表、塗る型はマスを押すと塗れる
    const aids = pz => {
      const c = $('#c-' + pz.id); if (!c) return;
      const ty = TYPE[pz.typeId];
      if (ty && ty.gojuon && !c.querySelector('.gtab')) errs.push(seed + ' 五十音表がない ' + pz.typeId);
      if (pz.tier === 'big' && pz.data.variant === 'shift' && !c.querySelector('.gtab')) errs.push(seed + ' 大謎のずらしに五十音表がない');
      if (ty && ty.paint && ['nonogram','uwagaki','wall','starbattle','akari','mine','ship','snake','tile','sky','abc'].includes(pz.typeId)) { const box = c.querySelector('[data-paint]'); if (box && box.querySelector('[data-toy]')) return; /* 触れる部品（data-toy）に置き換わった型は、そちらで印をつける */ const cell = box && box.querySelector('.ch, td, .kgrid > span, div[style*="display:grid"] > :is(div, span):not([style*="#cde"]), svg rect:not([fill="#22262e"])'); if (!cell && !['nonogram','uwagaki','wall','starbattle','akari','mine','ship','snake','tile','sky','abc'].includes(pz.typeId)) { /* 字のない型は印をつける所がなくてもよい */ } else if (!cell) errs.push(seed + ' 塗れるマスがない ' + pz.typeId); else { cell.dispatchEvent(new w.MouseEvent('click', { bubbles: true })); if (!cell.classList.contains('painted')) errs.push(seed + ' 塗れない ' + pz.typeId); } }
      if (pz.typeId === 'qwerty' && mode !== 'coop' && !c.querySelector('.kana-kb .key b')) errs.push(seed + ' キーボードにかなの刻印がない');
    };
    const document_n = (el, sel) => (el ? el.querySelectorAll(sel).length : -1);
    const final = async v => { $('#in-final').value = v; const b = $('#bFinal'); b.dispatchEvent(new w.Event('pointerdown', { cancelable: true })); await sleep(15); };
    try {
      // 共有の URL から来たとき：むずかしさは固定で、ヒントの数だけを選ぶ窓が出る
      if (!$('#stGo') || w.document.querySelectorAll('#sh-start [data-d]').length !== 1) errs.push(seed + ' 始める前の窓');
      else { $('#stGo').click(); for (let i = 0; i < 100 && !$('#c-final'); i++) await sleep(50); }
      if (w.__nazo) errs.push(seed + ' debug なしで __nazo が出ている');
      if (!$('#c-final')) errs.push(seed + ' 答え欄が最初からない');
      // 最後の扉のヒントは隠し謎の回だけ。3回押すと3段階そろい、そのあと答え欄の窓が出る
      if ($('[data-hint="final"]')) { click('[data-hint="final"]'); for (let q = 0; q < 2; q++) { click('[data-hintnext="final"]'); await sleep(20); } if (document_n($('#c-final'), '.hint li') !== 3) errs.push(seed + ' 最後の扉のヒントが3段階出ない'); }
      if (mode === 'coop' && !$('.badge')) errs.push(seed + ' 協力のしばりがない');
      // 参照の小窓（ひょう）
      click('#bRef'); if (!$('#sh-ref .gtab') || !$('#sh-ref .kana-kb') || !$('#sh-ref .flickpad') || !$('#sh-ref .alpha')) errs.push(seed + ' ひょうの中身'); click('#sh-ref [data-close]'); if ($('#sh-ref')) errs.push(seed + ' ひょうが閉じない');
      const order = g.puzzles.slice().sort((a, b) => a.unlockGroup - b.unlockGroup);
      const EX = g.flow === 'explore';
      const firstVis = EX ? 0 : order.filter(x => x.unlockGroup === order[0].unlockGroup).length;
      if (doc.querySelectorAll('.card:not(.final)').length !== firstVis) errs.push(seed + ' 最初に見える謎の数');
      if (EX && (!$('.map') || !$('.announce') || !$('.inv'))) errs.push(seed + ' 探索の部品がない');
      if (f === 'room' && !$('.roomstage')) errs.push(seed + ' 部屋の舞台になっていない');
      await final('てきとう'); if (!/動かない/.test($('#fb-final').textContent)) errs.push(seed + ' WRONG');
      await final(order[0].answer); if (!/別の場所/.test($('#fb-final').textContent)) errs.push(seed + ' SUB_HINT');
      // 探索：すごろくの道をたどって歩き、扉に道具を差し、部屋の家具を調べて解き、小箱から道具を拾う
      if (EX) {
        const cells = g.map.cells, adjL = {}; cells.forEach(c => { adjL[c.i] = []; }); g.map.edges.forEach(([a, b]) => { adjL[a].push(b); adjL[b].push(a); });
        let pos = 0, guard = 0, wrongTried = false;
        const walk = to => {
          const prev = { [pos]: -1 }, qu = [pos];
          while (qu.length) { const x = qu.shift(); for (const y of adjL[x]) if (prev[y] === undefined) { prev[y] = x; qu.push(y); } }
          const path = []; for (let x = to; x !== pos; x = prev[x]) path.unshift(x);
          for (const st of path) { click(`[data-go="${st}"]`); pos = st; }
        };
        const looks = () => [...doc.querySelectorAll('[data-look]')];
        const npc = cells.find(c => c.kind === 'npc');
        if (npc) { walk(npc.i); click('[data-cmd="talk"]'); if (!$('.msgwin .say')) errs.push(seed + ' メッセージ窓'); const t1 = $('.msgwin .say').textContent; click('.msgwin .next'); if ($('.msgwin .say').textContent === t1 && g.H !== 'HD') errs.push(seed + ' つぎへ'); }
        click('[data-night]');
        if (g.H === 'HD') {
          for (const c of cells) walk(c.i);
          const got = [...doc.querySelectorAll('.board .tileM')].filter(b => b.querySelector('.nightch')).map(b => b.querySelector('.nightch').textContent).join('');
          if (got !== g.T) errs.push(seed + ' 夜の文字 ' + got);
        } else if (doc.querySelector('.nightch')) errs.push(seed + ' 夜の文字が出てしまう');
        click('[data-night]');
        const done = new Set();
        while (done.size < g.puzzles.length && guard++ < 50) {
          const pz = g.puzzles.find(x => !done.has(x.id) && (x.lock || []).every(id => done.has(id)));
          if (!pz) { errs.push(seed + ' 次に開ける扉がない'); break; }
          walk(pz.cell);
          if (pz.lock) {
            if (!$('#door')) errs.push(seed + ' 扉がない ' + pz.id);
            const bad = [...done].find(id => !pz.lock.includes(id) && doc.querySelector(`[data-sel="${id}"]`));
            if (bad && !wrongTried) { wrongTried = true; click(`[data-sel="${bad}"]`); click('[data-use]'); if (!/合わない/.test($('#fb-door').textContent)) errs.push(seed + ' 合わない道具'); click(`[data-sel="${bad}"]`); }
            for (const id of pz.lock) { if (!doc.querySelector(`[data-sel="${id}"]`)) { errs.push(seed + ' 持ち物にない ' + id); break; } click(`[data-sel="${id}"]`); click('[data-use]'); }
          }
          for (const b of looks()) { if ($('#c-' + pz.id)) break; b.click(); }
          if (!$('#c-' + pz.id)) { errs.push(seed + ' 部屋に謎がない ' + pz.id); break; }
          if (pz.typeId === 'sakasa') { click('[data-flip]'); if (!$('.sakasa.flipped')) errs.push(seed + ' 逆さが回らない'); }
          bb(pz); aids(pz);
          submit(pz.id, done.size % 2 ? KATA(pz.answer) : pz.answer);
          if ($('#c-' + pz.id)) errs.push(seed + ' 解けない ' + pz.id + ' ' + pz.typeId);
          done.add(pz.id);
          if (pz.tier !== 'big') {
            for (const b of looks()) { if ($('[data-take]')) break; b.click(); }
            if (!$('[data-take]')) { errs.push(seed + ' 小箱が開かない ' + pz.id); break; }
            click('[data-take]');
            if (!doc.querySelector(`[data-sel="${pz.id}"]`)) errs.push(seed + ' 拾えない ' + pz.id);
          }
        }
      }
      // 解く順：open の回は逆順で解く
      const groups = EX ? [] : [...new Set(order.map(x => x.unlockGroup))];
      for (const gr of groups) {
        const ps = order.filter(x => x.unlockGroup === gr); if (g.flow === 'open') ps.reverse();
        for (const [i, pz] of ps.entries()) {
          if (!$('#c-' + pz.id)) { errs.push(seed + ' 見えない ' + pz.id); continue; }
          if (i === 0) { submit(pz.id, 'あいう'); if (!/ちがう/.test($('#fb-' + pz.id).textContent)) errs.push(seed + ' wrongfb'); }
          bb(pz); aids(pz);
          submit(pz.id, i % 2 ? KATA(pz.answer) : pz.answer);
          if ($('#c-' + pz.id)) errs.push(seed + ' 解けない ' + pz.id + ' ' + pz.typeId);
        }
      }
      if (!g.hidden) {
        // easy・normal：大謎を解いたところで真のクリア
        if ($('.end h2')?.textContent !== '真の結末') errs.push(seed + ' 大謎でクリアにならない');
      } else {
        if ($('.end')) errs.push(seed + ' hard なのに大謎で終わった');
        if (doc.querySelectorAll('.card:not(.final):not(.zoom)').length) errs.push(seed + ' 謎が残る');
        if (/小謎|中謎|大謎|隠し謎|最後の回答|全\d+問|残り|見落として/.test(app())) errs.push(seed + ' 段の言葉や知らせが出ている');
        // 大謎の答えを持っていくと、素っ気なく不正解
        await final(g.B); if ($('.end h2')?.textContent !== '偽りの結末') errs.push(seed + ' 大謎の答えで偽りの結末にならない'); else { click('#bRetry'); await sleep(15); if ($('.end') || !$('#in-final')) errs.push(seed + ' 解き直せない'); }
        // 手帳：解いた謎に「ひとこと」（残り物）が残る。それをつなぐと隠し謎の答え
        click('#bBook');
        const src = hiddenSources(g);
        const notes = src.filter(id => $('#b-' + id + ' .note')).length;
        if (notes !== src.length) errs.push(seed + ' ひとことの数 ' + notes + '/' + src.length);
        if (doc.querySelectorAll('.card .note').length !== src.length) errs.push(seed + ' 余計なひとこと');
        const sm = g.puzzles.filter(x => x.tier === 'small');
        if (g.H === 'HA') { const s = sm.map(x => $('#b-' + x.id + ' h3').textContent[0]).join(''); if (s !== g.T) errs.push(seed + ' HA ' + s); }
        if (g.H === 'HC') { const s = sm.map(x => G46[+$('#b-' + x.id + ' .pg').textContent.slice(2) - 1]).join(''); if (s !== g.T) errs.push(seed + ' HC ' + s); }
        if (g.H === 'HB' && !doc.querySelectorAll('.card .dia').length) errs.push(seed + ' HB ◇なし');
        if (g.H === 'HE') {
          const fr = src.map(id => ({ pg: +$('#b-' + id + ' .pg').textContent.slice(2), w: ($('#b-' + id + ' .note').textContent.match(/「(.+)」/) || [])[1] || '?' }));
          fr.sort((a, b) => (g.heDir === 'desc' ? b.pg - a.pg : a.pg - b.pg));
          const s = fr.map(x => [...x.w][0]).join(''); if (s !== g.T) errs.push(seed + ' HE ' + s);
        }
        // ピン留め（3枚目で古い方が外れる）
        const ids = order.slice(0, 3).map(x => x.id);
        for (const id of ids) click(`[data-pin="${id}"]`);
        if (doc.querySelectorAll('.compare .pane').length !== 2) errs.push(seed + ' ピンの数');
        click('#bBack');
        await final(KATA(g.T));
        if ($('.end h2')?.textContent !== '真の結末') errs.push(seed + ' 真');
        if ($('.stats div:nth-child(3) b')?.textContent !== `${1 + groups.length}回`) errs.push(seed + ' 不正解の回数 ' + d + ' ' + g.H + ' ' + $('.stats div:nth-child(3) b')?.textContent) /* 適当な答え1回と、章ごとのわざとの間違い1回ずつ。表の答えは、物語の一歩なので数えない */;
        if (!/隠されていたしかけ/.test(app())) errs.push(seed + ' しかけの説明がない');
      }
      const share = $('#shareTxt') ? $('#shareTxt').textContent : '';
      if (memoOn) { if (share.includes('http') || share.includes('たろう') || share.includes(memoT)) errs.push(seed + ' 共有カードに思い出'); if (!app().includes(k % 12 === 3 ? 'たろうとはなこ' : 'たろう、はなことじろう')) errs.push(seed + ' 思い出の一文がない'); }
      else if (!share.includes(seed) || !share.includes('mode=race') || (kk && !share.includes('k=1')) || (f && !share.includes('f=' + f)) || (d !== 'normal' && !share.includes('d=' + d))) errs.push(seed + ' 共有カード');
      if (!/そろうと、表紙で「周回の謎」になる/.test(app())) errs.push(seed + ' 周回の文字'); if (/真の結末にたどり着くたび/.test(html)) errs.push(seed + ' 表紙で周回の謎を先に知らせている');
      if (!g.hidden && /満足しなかった|表の答えでは/.test(app())) errs.push(seed + ' 隠し謎のない回に隠し謎の文');
      { const m = app().match(/.{30}(\{\{|\}\}|undefined|NaN|null).{30}/); if (m) errs.push(seed + ' 差し込み残り ' + m[0]); }
    } catch (e) { errs.push(seed + ' 例外 ' + e.message); }
    w.close();
  }
  // debug=1 のときだけ確かめ用の window.__nazo が出る
  { const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'https://example.test/?seed=DBG&debug=1', pretendToBeVisual: true, beforeParse(w) { w.scrollTo = () => {}; } }); await sleep(30); if (!dom.window.__nazo) errs.push('debug=1 で __nazo が出ない'); dom.window.close(); }
  console.log(JSON.stringify(stat)); console.log('ERRORS', errs.length, errs.slice(0, 25)); process.exit(0);
})();
