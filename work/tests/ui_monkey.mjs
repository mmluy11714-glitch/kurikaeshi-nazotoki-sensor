// でたらめな操作の検査：node tests/ui_monkey.mjs <ゲームのURL> <puppeteer-coreの場所> [種] [舞台,舞台…] [1回のミリ秒]
// 見えているボタンや入力欄を、種つきの乱数で押し続ける。JavaScriptのエラー・画面が空・横のはみ出し・差し込み口の残りを見る。
// 最後に、そのままの状態から正しい操作で最後まで解けるか（進行不能になっていないか）を確かめる
const [url, pp, seed0 = 'm1', only, MS = '5000'] = process.argv.slice(2); const p = (await import(pp)).default;
const b = await p.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--mute-audio', '--disable-sync', '--disable-background-timer-throttling', '--disable-renderer-backgrounding'] });
const ST = only ? only.split(',') : 'cafe space museum school station ship library park mansion study atelier aquarium lighthouse onsen shotengai'.split(' '), J = ST.flatMap(s => ['intro', 'easy', 'normal', 'hard', 'master'].map(d => [s, d])), ng = [], count = {}; let nx = 0, acts = 0;
const lim = (q, ms, t) => Promise.race([q, new Promise((_, n) => setTimeout(() => n(new Error(t)), ms))]), T0 = Date.now(), times = [];
const one = async ([st, d]) => {
  const c = await b.createBrowserContext(), g = await c.newPage(), tag = `${st} ${d} ${seed0}`, bad = t => { ng.push(tag + '：' + t); };
  g.on('pageerror', e => bad('エラー ' + e.message.split('\n')[0] + ' ' + ((e.stack || '').match(/at (\S+)/) || [])[1])); g.on('framenavigated', f => { if (f === g.mainFrame() && loaded && !f.url().startsWith(url)) left = true; }); g.on('dialog', x => { bad('ブラウザの確認窓 ' + x.message()); x.accept(); });
  let loaded = false, left = false; const wide = d === 'normal'; await g.setViewport(wide ? { width: 1280, height: 720 } : { width: 375, height: 667 });
  await g.goto(`${url}?seed=${seed0}&d=${d}&st=${st}&debug=1`); await g.waitForFunction('window.__nazo', { timeout: 30000 }); loaded = true;
  const t1 = Date.now(); const r = await lim(g.evaluate(async (sd, MS) => {
    let h = 7; for (const ch of sd) h = (h * 31 + ch.charCodeAt(0)) >>> 0; const rnd = () => { h = (Math.imul(h ^ (h >>> 15), 2246822507) + 0x9e3779b9) >>> 0; return (h >>> 0) / 4294967296; }, pick = a => a[Math.floor(rnd() * a.length)], slp = ms => new Promise(r => setTimeout(r, ms));
    const JUNK = ['', ' ', 'あ', 'アイウ', 'ＡＢＣ', '１２３４５', '99999', '😀😀', '<b>x</b>', '"\'&`', 'あ'.repeat(300), 'ー', 'ゃゅょ', '\n', 'null', '{B}'], log = [], bad = new Set(), app = document.getElementById('app'); let n = 0; const t0 = Date.now();
    const vis = e => { const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2 || e.disabled) return false; const x = r.left + r.width / 2, y = r.top + r.height / 2; if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) return false; const t = document.elementFromPoint(x, y); return t && (t === e || e.contains(t) || t.contains(e)); };
    while (Date.now() - t0 < MS) {
      const es = [...document.querySelectorAll('button,summary,input,select,textarea,[data-act],[data-toy],[data-go],[role=button],.msgwin')]; let e = null; for (let q = 0; q < 40 && es.length && !e; q++) { const c = pick(es); if (vis(c)) e = c; } if (!e) { await slp(60); if (![...document.querySelectorAll('button,.msgwin,.opening')].length) bad.add('押せる物が無い画面'); continue; }
      const lab = (e.id || '') + '.' + e.className + ' ' + (e.textContent || '').trim().slice(0, 14); log.push(lab); if (log.length > 12) log.shift(); n++; window.__last = log;
      if (e.matches('input:not([type=checkbox]):not([type=radio]):not([type=range]),textarea')) { e.focus(); e.value = pick(JUNK); e.dispatchEvent(new Event('input', { bubbles: true })); const f = e.closest('form'); if (f && rnd() < 0.7) f.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })); }
      else { const k = rnd() < 0.15 ? 3 : 1; for (let q = 0; q < k; q++) { if (!e.isConnected) break; e.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })); e.click ? e.click() : e.dispatchEvent(new MouseEvent("click", { bubbles: true })); } }
      if (rnd() < 0.04) document.body.dispatchEvent(new KeyboardEvent('keydown', { key: pick(['Escape', 'Enter', ' ', 'ArrowLeft', 'ArrowRight', 'Tab', 'h', '1']), bubbles: true, cancelable: true }));
      if (rnd() < 0.02) { history.back(); await slp(40); }
      if (n % 15 === 0) { await slp(rnd() < 0.2 ? 60 : 0); if (!app.textContent.trim()) bad.add('画面が空'); const tx = app.innerText.match(/undefined|\bNaN\b|\{\{|\[object|\{[BT]\}/); if (tx && !document.querySelector('input:focus')) bad.add('変な字 ' + tx[0] + ' ← ' + log.slice(-3).join(' > ')); if (document.documentElement.scrollWidth > innerWidth + 1) bad.add('横にはみ出す ' + document.documentElement.scrollWidth + ' ← ' + log.slice(-2).join(' > ')); }
    }
    return { n, bad: [...bad] };
  }, seed0 + st + d, +MS), +MS + 8000, '固まった（操作中）').catch(e => ({ n: 0, bad: ['止まった ' + e.message.split('\n')[0]] }));
  if (r.bad.some(t => /context was destroyed/.test(t))) { await new Promise(q => setTimeout(q, 500)); if (g.url() !== 'about:blank' && !left) bad('ページが読み直された ' + g.url().slice(-80)); left = true; } // 表紙で「戻る」を押すと、ふつうにページを離れる
  acts += r.n; if (left) { await lim(c.close(), 4000, '').catch(() => {}); return; } r.bad.forEach(bad);
  // そのまま正しい操作で最後まで進めるか
  const t2 = Date.now(); const e = await lim(g.evaluate(async (st, d) => {
    const slp = ms => new Promise(r => setTimeout(r, ms)), $ = s => document.querySelector(s); if (!window.__nazo) return 'ページが離れた';
    const A = window.__nazo.A || window.__nazo, talk = () => { for (let q = 0; q < 60; q++) { const n = $('#msgwin .next'); if (!n) return; n.click(); } }; for (let i = 0; i < 6; i++) document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })), await slp(30);
    if (A.S && A.S.paused) $('#pauseOv')?.click(); $('#opSkip')?.click(); await slp(700);
    if (!$('.game')) { if ($('.endv')) return ''; const c = $('#bCont'); if (!c) return ''; c.click(); await slp(500); $('#opSkip')?.click(); await slp(700); } if (A.S.paused) { $('#pauseOv')?.click(); await slp(50); }
    if (!A.G || !A.G.case) return ''; if (A.S.view === 'book') $('#bBook')?.click(); const G = A.G; if (A.S.result) return ''; talk();
    for (let k = 0; k < 30 && G.puzzles.some(p => !A.S.solved[p.id]); k++) for (const p of G.puzzles) {
      if (A.S.solved[p.id]) { if (!A.S.taken[p.id] && G.puzzles.some(q => q.lock && q.lock.includes(p.id) && !A.S.solved[q.id])) { for (let q = 0; q < 14 && A.S.pos !== p.cell; q++) { $('[data-pane=map]')?.click(); const m = $(`[data-go="${p.cell}"]`); if (m) m.click(); await slp(10); } const t = $('[data-take]'); if (t) t.click(); else { const f = [...document.querySelectorAll('.room .furn')]; for (const x of f) { x.click(); await slp(10); const t2 = $('[data-take]'); if (t2) { t2.click(); break; } } } } continue; }
      if (p.lock && !p.lock.every(x => A.S.taken[x])) continue;
      for (let q = 0; q < 14 && A.S.pos !== p.cell; q++) { const m = $(`[data-go="${p.cell}"]`); if (m) m.click(); else { const un = [...document.querySelectorAll('.tileM.fog')].filter(x => !x.querySelector('.mk.lk')); if (!un.length) return '行けない ' + p.id; un[q % un.length].click(); } await slp(10); }
      $('[data-useall]')?.click(); await slp(20); talk(); let i = $('#in-' + p.id); if (!i) for (const x of [...document.querySelectorAll('.room .furn')]) { x.click(); await slp(10); i = $('#in-' + p.id); if (i) break; } if (!i) { continue; }
      i.value = p.answer; $(`form[data-id="${p.id}"]`).dispatchEvent(new Event('submit', { cancelable: true, bubbles: true })); await slp(20); $('[data-take]')?.click(); talk();
    }
    const un = G.puzzles.filter(p => !A.S.solved[p.id] && !p.noans).map(p => p.id + (p.lock ? '(' + p.lock.filter(x => !A.S.taken[x]).join() + ')' : '')); if (un.length) return '進めない：' + un.join(' ');
    for (let i = 0; i < 15; i++) $('.msgwin:not(.closed)')?.click(); [...document.querySelectorAll('.cmds button,.dock button')].find(x => /こたえ/.test(x.textContent))?.click(); await slp(200); const f = $('#in-final'); if (!f) return '最後の欄が無い'; f.value = G.inner ? G.inner.U : G.T; $('#bFinal').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })); await slp(1000); return A.S.result === 'true' ? '' : '正しい答えで終わらない ' + ($('#fb-final')?.textContent || '');
  }, st, d), 25000, '固まった（解くとき）').catch(e => '最後に止まった ' + e.message.split('\n')[0]);
  if (e) bad(e + ' ← ' + ((await g.evaluate(() => (window.__last || []).slice(-4).join(' > ')).catch(() => '')) || '')); times.push([st + ' ' + d, t2 - t1, Date.now() - t2, r.n]); await lim(c.close(), 4000, '').catch(() => {});
};
await Promise.all([...Array(+process.env.PAR || 4)].map(async () => { while (nx < J.length && Date.now() - T0 < 80000) { const j = J[nx++]; try { await one(j); } catch (e) { ng.push(j.join(' ') + '：' + e.message.split('\n')[0]); } } }));
const kill = b.process(); await lim(b.close(), 4000, '').catch(() => kill && kill.kill()); if (nx < J.length) ng.push('時間切れ：まだの回 ' + J.slice(nx).map(j => j.join(' ')).join('、')); console.log('時間（操作・解く・手数）', times.map(t => t.join('/')).join(' ')); ng.forEach(t => { const k = t.replace(/^.*?：/, '').replace(/←.*/, '').trim(); (count[k] = count[k] || []).push(t); });
console.log(`でたらめ操作 ${J.length}回 ${acts}手 エラー ${ng.length}`); Object.entries(count).slice(0, 25).forEach(([k, v]) => console.log(` ${v.length}件 ${k}｜例 ${v[0].slice(0, 200)}`)); process.exit(ng.length ? 1 : 0);
