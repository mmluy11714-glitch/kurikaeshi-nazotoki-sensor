// node tests/case_flow.cjs [件数か tales] [jsdomの場所] [舞台id] [段のずらし]  tales＝その舞台の話を1話ずつ全部（段は順に替える）。本編を画面の操作だけで通す（扉・小箱・日誌・箱・正面扉）
const path = require('path'), fs = require('fs');
const { JSDOM, VirtualConsole } = require(process.argv[3] || 'jsdom');
const html = fs.readFileSync(path.join(__dirname, '..', 'play_bundle.html'), 'utf8'), sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const { CASES } = await import('../src/cases/index.js'), { taleList, pickTale } = await import('../src/cases/tale.js');
  const N = +process.argv[2] || 3, errs = []; let runs = 0;
  for (const id of Object.keys(CASES)) { if (process.argv[4] && !process.argv[4].split(',').includes(id)) continue;
    const DS = ['intro', 'easy', 'normal', 'hard', 'master'], C0 = CASES[id], jobs = process.argv[2] === 'tales' ? taleList(C0).map((V, i) => { let k = 0; while ((pickTale(C0, 'T' + k).tale || 'base') !== (V.tale || 'base')) k++; return ['T' + k, DS[(i + (+process.argv[5] || 0)) % 5], V.tale || 'base']; }) : [...Array(N).keys()].flatMap(k => DS.map(d => ['F' + k, d]));
    for (const [seed, d, want] of jobs) {
      const tag = `${id} ${seed} ${d}`, vc = new VirtualConsole(); vc.on('jsdomError', e => { if (!/navigation|Not implemented/.test(e.message)) errs.push(tag + ' ' + e.message); });
      const dom = new JSDOM(html, { runScripts: 'dangerously', url: `https://example.test/?seed=${seed}&d=${d}&st=${id}&debug=1${process.env.SENSE ? (process.env.SENSE === "sit" ? "&e=s_it" : "&e=cam") : ""}`, virtualConsole: vc, pretendToBeVisual: true, beforeParse(w) { w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = () => {}; } });
      const w = dom.window, doc = w.document, $ = s => doc.querySelector(s); runs++;
      try {
        await sleep(40); const A = w.__nazo && (w.__nazo.A || w.__nazo), G = A.G, S = () => A.S; if (!G.case) throw new Error('本編になっていない');
        const click = s => { const e = $(s); if (!e) throw new Error('no ' + s); e.click(); };
        const sub = (pid, v) => { $('#in-' + pid).value = v; $(`form[data-id="${pid}"]`).dispatchEvent(new w.Event('submit', { cancelable: true, bubbles: true })); };
        const talk = () => { for (let q = 0; q < 60; q++) { const n = $('#msgwin .next'); if (!n) return; n.click(); } }; // 一度しか出ない話を、終わりまで送る
        const fin = async v => { $('#in-final').value = v; $('#bFinal').dispatchEvent(new w.Event('pointerdown', { cancelable: true })); await sleep(950); };
        // 4段目から上：扉の彫り字は、箱の部屋を見るまで読めない
        const carved = () => { click('[data-pane="final"]'); return [/刷毛でほこり/.test($('#c-final .scene').textContent), /こびりついて/.test($('#c-final .scene').textContent), !!$('.carve svg')].join(); }, dm = ['hard', 'master'].includes(d); talk(); { const c = carved(); if (c !== (dm ? 'false,true,false' : 'false,false,false')) throw new Error('彫り字が先に読める ' + c); }
        talk(); for (let g = 0; g < 40 && G.puzzles.some(p => !S().solved[p.id] && !(p.noans && S().read && S().read[p.id])); g++) {
          for (const p of G.puzzles) { if (S().solved[p.id] || (p.noans && S().read && S().read[p.id])) continue; if (p.lock && !p.lock.every(x => S().taken[x])) continue;
            const goal = p.cell; for (let q = 0; q < 12 && S().pos !== goal; q++) { const b = $(`[data-go="${goal}"]`); if (b) b.click(); else { const un = [...doc.querySelectorAll('.tileM.fog')].filter(x => !x.querySelector('.mk.lk')); // 錠の印の付いた部屋は、まだ開けられない
               if (!un.length) throw new Error('行けない'); un[q % un.length].click(); } }
            if (S().pos !== goal) throw new Error('着かない ' + p.id);
            if ($('#door')) { if (!p.lock.every(x => S().taken[x])) throw new Error('鍵が無いのに進めた'); const b = $('[data-useall]'); if (!b) throw new Error('鍵が差せない ' + p.id); b.click(); talk(); }
            { click(`[data-hint="${p.id}"]`); for (let q = 0; q < 2; q++) click(`[data-hintnext="${p.id}"]`); if (doc.querySelectorAll('.hpop li').length !== 3) throw new Error('ヒントが3段出ない'); click('[data-hintclose]'); click(`[data-hint="${p.id}"]`); if (doc.querySelectorAll('.hpop li').length !== 3 || S().hint[p.id] !== 3) throw new Error('ヒントを読み返せない'); click('[data-hintclose]'); }
            if (p.tier === 'mid') { [...doc.querySelectorAll(`#c-${p.id} [data-dig]`)].forEach((b, i) => { b.value = p.answer[i]; b.dispatchEvent(new w.Event('input', { bubbles: true })); }); if ($('#in-' + p.id).value !== p.answer) throw new Error('番号のボタンが答え欄に入らない'); }
            if (p.noans) { if ($('#in-' + p.id) || !S().read[p.id] || !$('#c-' + p.id + ' [data-pane="final"]')) throw new Error('箱に答え欄がある'); if ($('.furn .mk')) throw new Error('答える前の箱に印'); const c = carved(); if (c !== 'true,false,' + (d === 'master')) throw new Error('刷毛のあとも彫り字が読めない ' + c); continue; }
            sub(p.id, 'ちかう'); if (S().solved[p.id]) throw new Error('誤答で解けた'); sub(p.id, p.answer); if (!S().solved[p.id]) throw new Error('正答で解けない ' + p.id);
            const t = $('[data-take]'); if (t) t.click(); talk(); }
        }
        if (G.puzzles.some(p => !S().solved[p.id] && !p.noans)) throw new Error('全部は解けない');
        // 全部の場所に入れる（入れないままの場所が残らない）
        for (const c of G.map.cells) { const b = $(`[data-go="${c.i}"]`); if (!b) throw new Error('地図に出ない場所 ' + c.i); b.click(); if (S().pos !== c.i) throw new Error('入れない場所 ' + c.i); }
        click('#bBook'); if (doc.querySelectorAll('.kizuki .cs-tag').length !== G.n) throw new Error('手帳の札'); click('#bBook');
        const fh = doc.querySelectorAll('[data-hint="final"]').length; if (['hard', 'master'].includes(d) !== (fh === 0)) throw new Error('最後のヒントの有無');
        const hid = ['hard', 'master'].includes(d), wrongEnd = async v => { await fin(v); if (S().result !== 'bad' || !/偽りの結末/.test(doc.getElementById('app').textContent) || /[{}]|undefined/.test($('.story').textContent) || !$('.story').textContent.includes(v)) throw new Error('偽りの結末にならない ' + v); click('#bRetry'); if (S().result || !$('#in-final')) throw new Error('解き直せない'); };
        if (hid) await wrongEnd(G.B); else { await fin(G.B); if (S().result) throw new Error('表の答えで終わった'); if (!/^不正解/.test($('#fb-final').textContent) || !doc.getElementById('app').textContent.includes(G.C.near.slice(0, 6))) throw new Error('違和感の一文が出ない'); if (!w.location.search.includes('st=' + id)) throw new Error('URLに舞台が残らない'); }
        if (G.inner) { if (!$('.carve svg')) throw new Error('飾り彫りが無い'); await fin(G.T); /* 伝説：偽りの結末は1回だけ。2つ目の途中の答えは、不正解と、次に見る所の一言 */ if (S().result) throw new Error('途中の答えで終わった ' + G.T); if (!/^不正解/.test($('#fb-final').textContent) || !doc.getElementById('app').textContent.includes('飾り彫り') || !S().falses.includes(G.T)) throw new Error('次に見る所が出ない'); await fin(G.inner.U); } else await fin(G.T);
        if ((d === 'master') !== !!G.inner) throw new Error('もう一段先の答えの有無');
        if (S().result !== 'true') throw new Error('裏の答えで終わらない');
        // 不正解の数：謎で1回ずつまちがえた分だけ。4段目から上は、偽りの結末になった答えも足す（名探偵1・伝説2）
        const ms = ($('.stats').textContent.match(/不正解(\d+)回/) || [])[1]; const want = G.puzzles.length - (hid ? 1 : 0) + Math.max(0, G.lv - 3); if (+ms !== want) throw new Error('不正解の数 ' + ms + '/' + G.puzzles.length);
        if (/\{\{|\{[BTa-z]+\}|undefined/.test(doc.getElementById('app').textContent)) throw new Error('結末に差し込み口が残る');
      } catch (e) { errs.push(tag + ' ' + e.message); }
      if (want && w.__nazo && w.__nazo.G && (w.__nazo.G.C.tale || 'base') !== want) errs.push(tag + ' 話がちがう ' + want);
      w.close();
    } }
  console.log(`本編の通し ${runs}回 エラー ${errs.length}`); errs.slice(0, 20).forEach(e => console.log(' ', e)); process.exit(errs.length ? 1 : 0);
})();
