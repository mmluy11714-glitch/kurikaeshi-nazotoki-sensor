// 操作の作法の確認（node tests/ui_ops.cjs [jsdomの場所]）：窓の外を押す・Esc・「戻る」・一時停止が、ふつうのWEBゲームと同じに動くか
const path = require('path'), fs = require('fs');
const { JSDOM, VirtualConsole } = require(process.argv[2] || 'jsdom');
const html = fs.readFileSync(path.join(__dirname, '..', 'play_bundle.html'), 'utf8'), sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const ng = [], ok = (c, t) => { console.log((c ? 'OK ' : 'NG ') + t); if (!c) ng.push(t); };
  const vc = new VirtualConsole(); vc.on('jsdomError', e => { if (!/Not implemented/.test(e.message)) ng.push(e.message); });
  const dom = new JSDOM(html, { url: 'http://localhost/?seed=OPS&d=normal&st=park&debug=1', runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc });
  const w = dom.window, d = w.document, $ = s => d.querySelector(s);
  await sleep(1500); if ($('#opSkip')) $('#opSkip').click(); await sleep(1000);
  const tap = el => { el.dispatchEvent(new w.MouseEvent('pointerdown', { bubbles: true, cancelable: true })); el.click(); };
  const key = k => d.body.dispatchEvent(new w.KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));
  const back = async () => { const p = new Promise(r => { w.addEventListener('popstate', r, { once: true }); setTimeout(r, 3000); }); w.history.back(); await p; await sleep(120); };   // 混んでいると「戻る」が遅れて届くので、届くまで待つ
  const snd = () => $('details.snd');
  snd().open = true; tap($('#sSe')); ok(snd().open && $('#sSe').checked, '音の窓の中を押しても閉じない・効果音が切り替わる');
  ok($('.snd summary svg').dataset.on === '1', '音の印が、切り替えに合わせて変わる');
  const pane = w.__nazo.pane, other = $('.cmds [data-pane]:not([aria-pressed=true])') || $('#bBook');
  tap(other); ok(!snd().open, '音の窓は、外を押すと閉じる'); ok(w.__nazo.pane === pane && w.__nazo.S.view !== 'book', '閉じるための押しで、下のボタンは動かない');
  await sleep(20); snd().open = true; key('Escape'); ok(!snd().open && !$('#pauseOv'), 'Esc で音の窓が閉じる');
  $('#bRef').click(); ok(!!$('#sh-ref'), '文字表が開く'); key('Escape'); ok(!$('#sh-ref'), 'Esc で文字表が閉じる');
  $('#bRef').click(); tap($('#sh-ref')); ok(!$('#sh-ref'), '文字表は、外を押すと閉じる');
  key('Escape'); ok(!!$('#pauseOv'), '何も開いていないときの Esc は一時停止'); tap($('#pauseOv')); ok(!$('#pauseOv') && !w.__nazo.S.paused, '一時停止は、どこを押しても再開する');
  $('#bRef').click(); await back(); ok(!$('#sh-ref') && !!$('.game'), '「戻る」で文字表だけ閉じる');
  $('#bBook').click(); ok(w.__nazo.S.view === 'book', '手帳が開く'); await back(); ok(w.__nazo.S.view === 'page' && !!$('.game'), '「戻る」で手帳だけ閉じる');
  await back(); ok(!$('.game') && !!$('.cover'), '「戻る」で表紙へ（ページは離れない）'); ok(!!$('#bCont'), '表紙に「つづきから」がある');
  $('#bCont').click(); await sleep(200); ok(!!$('.game'), 'つづきから再開できる');
  console.log('操作の確認 エラー ' + ng.length, ng); w.close(); process.exit(ng.length ? 1 : 0);
})();
