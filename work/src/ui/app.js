// 画面全体の進行（表紙・ページ・手帳・結末）
// 画面は 100dvh の枠に収める：上の帯（状態）／舞台（謎の札・地図。大きい盤は .fit で縮める）／下の窓（メッセージ窓とコマンド窓）
import { markLoaded } from './scene.js';
import { createRng } from '../core/prng.js';
import { normalize, plain } from '../core/kana.js';
import { makeCtx, senseOf } from '../core/data.js';
import { parseParams, buildQuery, newSeedString } from '../core/params.js';
import { generate, flowOf, foreshadowOf, diffOf, mixD } from '../core/engine.js';
import { refBody } from './ref.js';
import { judgeFinal } from '../core/judge.js';
import { pickStory, composeStory, varyStage, withForeshadow, fill, memoLine, memoOpen, memoNames as memoNamesOf } from '../story/composer.js';
import { makeMeta } from './meta.js';
import { makeSound } from './audio.js';
import { makeAI } from '../ai/client.js';
import { TYPE } from '../puzzles/index.js';
import { ICON, COVER_ART } from './art.js';
import { carveBigHtml, titleOf, pageHtml, remaining, ORDER, DIFF_NAME, DIFF_OPTS, finalHints, lines } from './board.js';
import { initExplore, exploreAct, keyName, keyNo, USE_MSG, worldOf, isOpen, arriveHtml, preloadWorld } from './explore.js';
import { bookHtml } from './notebook.js';
import { showOpening } from './opening.js';
import { initAI, aiOn, makeStory, talk } from './ai.js';
import { softWrap } from './fit.js';
import { wrapText } from './phrase.js';
import { pickTale } from '../cases/tale.js';
import { caseOf, generateCase, caseStory, nearLine, falseLines, falseClue, mechOf, putNo, noState } from '../cases/index.js';
import { installToys } from './toy.js';
import { installDrag } from '../cases/mech6.js';
import { installSense, pastBack, pastOpen } from '../cases/mech7.js';
import { FX } from './fx.js';
import { bindLongPress, bindConfirm, hintBtn, hintList, hintPop } from './hint.js';

const KEY_SAVE = 'nazo.v5.save', KEY_LAST = 'nazo.v5.lastStory', KEY_LASTST = 'nazo.v5.lastStage', KEY_HIST = 'nazo.v5.history', KEY_MEMO = 'nazo.v5.memo', KEY_ENV = 'nazo.v6.env';
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* 保存できない環境でも遊べる */ } }
};
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = id => document.getElementById(id);
const fmt = ms => { const s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0'); };
const MODE_NAME = { solo: 'ひとり', race: '早解き対戦', coop: '協力' };
const FLOW_NAME = { '': '物語', mix: '寄せ集めの謎', explore: '広い舞台を歩く', room: '部屋を調べる', page: '謎だけ解く' };
const KEY_CASEH = 'nazo.v6.caseHist'; // 物語の回で出た「本当の答え｜読み方」（舞台ごとに新しい10件。同じ物を続けて出さないため）
const KEY_HINT = 'nazo.v6.hintMax'; // ヒントの数（0〜3。設定で選ぶ。むずかしさには関係なく効く）
const KEY_DIFF = 'nazo.v6.diff'; // 表紙の「新しく始める」で使うむずかしさ（設定で選ぶ）
const TW = 32; // 文字送りの速さ（1字あたりのミリ秒）
const mq = q => (typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(q).matches : false);
const reduceMotion = () => mq('(prefers-reduced-motion: reduce)');
const isWide = () => mq('(min-width: 900px) and (min-aspect-ratio: 5/4) and (min-height: 481px)');
// 遊ぶ環境：端末（自動判定・スマホ・PC）とイヤホン。端末に保存する
const detectDevice = () => { try { const touch = 'ontouchstart' in window || (navigator.maxTouchPoints || 0) > 0; const small = Math.min(screen.width || 9999, screen.height || 9999) < 820; return touch && small ? 'phone' : 'pc'; } catch (e) { return 'pc'; } };
// 端末が実際にできること（機種の名前は見ない）。b＝充電の合図、k＝キーボード、f＝2つに折れる（一度折れたのを見たか、開いた画面がほぼ真四角）
const KEY_FOLD = 'nazo.fold', KEY_DAWN = 'nazo.dawn'; // 夜明けを一度見たら、次からは短い版
const capsOf = () => { try { const ph = detectDevice() === 'phone', a = screen.width || 1, b = screen.height || 1, touch = 'ontouchstart' in window || (navigator.maxTouchPoints || 0) > 0;
  if (mq('(device-posture: folded)') || mq('(horizontal-viewport-segments: 2)') || mq('(vertical-viewport-segments: 2)') || (navigator.devicePosture && navigator.devicePosture.type === 'folded')) store.set(KEY_FOLD, 1);
  return (ph && navigator.getBattery ? 'b' : '') + (ph ? '' : 'k') + (store.get(KEY_FOLD, 0) || (touch && Math.min(a, b) >= 500 && Math.max(a, b) / Math.min(a, b) < 1.25) ? 'f' : ''); } catch (e) { return ''; } };
const envKey = e => (e && e.device || '') + (e && e.earphone ? '+ear' : '') + (e && e.sense ? '+' + senseOf(e.sense) : '');
const ENV_NAME = e => `${e.device === 'phone' ? 'スマホ' : e.device === 'pc' ? 'PC' : '指定なし'}${e.earphone ? '・イヤホンあり' : ''}${senseOf(e.sense) ? '・' + SENSE.filter(x => senseOf(e.sense).includes(x[0])).map(x => x[2]).join('・') : ''}`;

// 開始画面で選ぶ機能：文字（mech7.js の GRP）・絵・名前
const SENSE = [['i', 'cam', '内カメラ'], ['o', 'color', '外カメラ'], ['m', 'mic', 'マイク'], ['s', 'shake', '振る'], ['t', 'tilt', '傾き'], ['c', 'turn', '向き']];
const PLI = { cam: 'M7.500 2h9a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM11 4.800h2M12 8.500a4.200 4.200 0 1 0 .1 0M10.500 11.800v.3M13.500 11.800v.3M10.300 14.200q1.700 1.500 3.400 0', tilt: 'M9.500 4.500l8 2.200a1.500 1.500 0 0 1 1 1.900l-2.700 9.500a1.500 1.500 0 0 1-1.900 1l-8-2.200a1.500 1.500 0 0 1-1-1.900l2.700-9.500a1.500 1.500 0 0 1 1.900-1zM21 13a9 9 0 0 1-2.500 6',
  shake: 'M9 5h6a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM5 8v8M2 10v4M19 8v8M22 10v4', mic: 'M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5.500 11a6.500 6.500 0 0 0 13 0M12 17.500V21M8.500 21h7', turn: 'M12 3a9 9 0 1 0 .1 0M15.500 8.500l-2 5-5 2 2-5z', color: 'M4 7.500h3.500L9 5h6l1.500 2.500H20a1 1 0 0 1 1 1V18a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8.500a1 1 0 0 1 1-1zM12 9.500a3.500 3.500 0 1 0 .1 0' };
const PL = k => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${PLI[k]}"/></svg>`;

export function startApp(data, root) {
  if (window.claude && window.claude.use) document.documentElement.classList.add('nosense'); // claude.ai の中では、カメラ・マイク・動きのセンサーが使えない
  const ctxs = {}; const ctxOf = (k, env) => { const key = (k ? 1 : 0) + ':' + envKey(env); return ctxs[key] || (ctxs[key] = makeCtx(data, { k: !!k, env })); };
  const stages = (data.stages && data.stages.stages) || [];
  const AI = makeAI(store);
  // Claude（artifact で開いたときだけ）：設定「AI」で「なし」にすれば使わない
  const claudeOn = () => aiOn() && AI.cfg().use === 'claude';
  const META = makeMeta(store, ctxOf(false));
  const SND = makeSound(store);
  const memo = () => store.get(KEY_MEMO, {});
  const envSet = () => store.get(KEY_ENV, { device: 'auto', ear: false });
  // 使う機能：はじめは、どこでもできる内カメラと傾きだけ。選んだものは端末に保存する
  const feat = () => { const v = envSet().sense; return typeof v === 'string' ? senseOf(v) : 'it'; };
  const envNow = () => { const s = envSet(); return { device: !s.device || s.device === 'auto' ? detectDevice() : s.device, earphone: !!s.ear, sense: (document.documentElement.classList.contains('nosense') ? '' : feat()).replace(/[bkf]/g, '') + capsOf() }; };
  const A = { esc, S: null, G: null, ST: null, P: null, icon: '', glow: [], pane: null, msg: null, ev: {}, V: null, closedMsg: new Set(), arrive: null };
  A.hintMax = () => { const v = store.get(KEY_HINT, 3); return [0, 1, 2, 3].includes(v) ? v : 3; };
  let timer = 0, nudge = 0, evN = 0;

  function save() { if (A.S) store.set(KEY_SAVE, A.S); window.claude?.hot?.snapshot?.(() => A.S); }
  const hintTotal = () => Object.values(A.S.hint).reduce((a, b) => a + b, 0) + A.S.finalHint;

  // P.env：URL に e= があればそれ（複数台でそろえる）。表紙から始めるときは設定の環境。どちらも無ければ指定なし
  // 新しく始めるとき：先に「組み立て中」を描いてから作る（作るのに数秒かかる種があるので、固まって見えないように）
  function beginSoon(P) {
    root.innerHTML = '<div class="loadnote" role="status"><div class="spin" aria-hidden="true"></div><p>謎を組み立て中…</p></div>';
    setTimeout(async () => {
      if (!claudeOn()) return begin(P, true);
      // AI の物語：書き上がるまで待つ。「待たずに始める」か20秒で、物語なしで始める
      const note = root.querySelector('.loadnote'), ac = new AbortController();
      note.querySelector('p').textContent = '今回の物語を書いています…';
      let done = false; const go = () => { if (done) return; done = true; ac.abort(); begin(P, true); };
      note.insertAdjacentHTML('beforeend', '<button type="button" id="aiSkip">待たずに始める</button>');
      note.querySelector('#aiSkip').onclick = go;
      const timeout = setTimeout(go, 20000);
      begin(P, true, ac.signal, story => { clearTimeout(timeout); if (done) return false; done = true; return true; });
    }, 40);
  }
  // gate があるときは、舞台を組み立てたあと画面を出さずに AI の物語を待つ
  // 保存データが壊れているとき・知らない舞台のものは、無いものとして扱う（「つづきから」を出さない）
  function savedOk(v) {
    const obj = x => !!x && typeof x === 'object' && !Array.isArray(x);
    if (!obj(v) || typeof v.seed !== 'string' || !v.seed || typeof v.start !== 'number' || !['solved', 'hint', 'tries'].every(k => obj(v[k]))) return null;
    if (v.st && !stages.some(s => s.id === v.st)) return null;
    return v;
  }
  function begin(P, fresh, signal, gate) {
    const saved = savedOk(store.get(KEY_SAVE, null)), env = P.env || {};
    if (!fresh && saved && !saved.memoT && saved.seed === P.seed && saved.mode === P.mode && saved.p === P.p && saved.d === P.d && !!saved.k === !!P.k && (saved.f || '') === (P.f || '') && (saved.st || '') === (P.st || '') && JSON.stringify(saved.plan || null) === JSON.stringify(P.plan || null) && envKey(saved.env) === envKey(env)) A.S = saved;
    else {
      const mm = memo(), memoT = P.mode === 'solo' && mm.useT && mm.word ? mm.word : '';
      A.S = { seed: P.seed, mode: P.mode, n: P.n, p: P.p, d: P.d, k: !!P.k, f: P.f || '', st: P.st || '', auto: !!P.auto && P.mode === 'solo', plan: P.plan || null, env: { device: env.device || '', earphone: !!env.earphone, sense: env.sense || '' }, memoT, storyId: null, solved: {}, hint: {}, tries: {}, wrong: 0, fails: 0, finalHint: 0, start: Date.now(), end: 0, result: null, view: 'page', pins: [], late: false };
    }
    load(gate ? signal : null, gate);
  }
  function load(signal, gate) {
    const S = A.S;
    A.P = { plan: S.plan || null, seed: S.seed, mode: S.mode, n: S.n, p: S.p, d: S.d, k: !!S.k, f: S.f || '', st: S.st || '', env: S.env || {}, debug: !!(typeof location !== 'undefined' && /[?&]debug=1/.test(location.search)) };
    A.pane = null; A.back = null; A.msg = null; A.ev = {}; A.closedMsg = new Set(); A.arrive = null;
    // 舞台を先に決める（構成は種だけで決まる）。2台以上で遊ぶときは端末ごとの履歴を使わず、種だけで舞台を決める（全員が同じ謎になるように）
    // 舞台を指定したときは、舞台のある遊び方にする（stages.json の id）
    const stSel = stages.find(s => s.id === S.st); if (stSel && S.f === 'page') S.f = '';
    const fl = flowOf(S.seed, { d: mixD(S.d).d, f: S.f === 'mix' ? '' : S.f || '' });
    // 探索の舞台：f=room は部屋だけの舞台、f=explore は広い舞台、おまかせは全部から
    const open = stages.filter(s => !s.draft); // draft＝試作中の舞台。「舞台」で指定したときだけ出る
    const stList = stSel ? [stSel] : S.f === 'room' ? open.filter(s => s.kind === 'room') : S.f === 'explore' ? open.filter(s => s.kind !== 'room') : open;
    const ex = fl === 'explore' && stList.length, list = ex ? stList : data.story.stories, lk = ex ? KEY_LASTST : KEY_LAST;
    if (!S.storyId || !list.some(s => s.id === S.storyId)) { S.storyId = pickStory(list, S.seed, S.mode === 'solo' ? store.get(lk, null) : null).id; store.set(lk, S.storyId); }
    const base = list.find(s => s.id === S.storyId);
    // 小謎の答えは、舞台に合う分類の言葉を優先する
    // 本編がある舞台（物語と謎がひとつながりの回）は、そちらで組み立てる
    const CS = ex && !S.k && S.f !== 'mix' ? caseOf(base.id, { mode: S.mode, plan: S.plan, memoT: S.memoT }) : null;
    let CG = CS && !S.auto && generateCase(CS, S.seed, ctxOf(S.k, S.env), { d: S.d });
    // ひとりで、種をおまかせで始めた回だけ：この端末で最近出た答え・前回と同じ読み方なら、種を変えて選び直す
    // （選んだ種を保存して共有の文にも出すので、同じ種なら同じ謎になる約束は変わらない）
    if (CS && S.auto) {
      const all = store.get(KEY_CASEH, {}), past = all[CS.id] || [], tl = g => g.C.tale || 'base', last = (past[past.length - 1] || '').split('|')[1];
      const same = g => { const k = past.map(x => x.split('|')[0]).lastIndexOf(g.T); return (k < 0 ? 0 : k + 2) + (g.rule === last ? 1.5 : 0) + 20 * (past.map(x => x.split('|')[2]).lastIndexOf(tl(g)) + 1); }; // 最近出た話・答えほど大きい
      // 話は種だけで決まるので、先に話を選び、最近遊んでいない話の種から作る（作ってから捨てると、上の段で始まりが遅くなる）。答えまで変えたいときの作り直しは、0.3秒まで
      const told = s => past.map(x => x.split('|')[2]).lastIndexOf(pickTale(CS, s).tale || 'base') + 1, t0 = Date.now();
      const sd = [S.seed].concat([...Array(26).keys()].map(i => S.seed + String.fromCharCode(65 + i))).map(s => [s, told(s)]).sort((a, b) => a[1] - b[1]);
      for (const [s] of sd) { const g = generateCase(CS, s, ctxOf(S.k, S.env), { d: S.d }); if (g && (!CG || same(g) < same(CG))) CG = g; if (CG && (same(CG) <= 20 * sd[0][1] || Date.now() - t0 > 300)) break; }
      if (CG) S.seed = A.P.seed = CG.seed;
      if (CG) all[CS.id] = past.concat([CG.T + '|' + CG.rule + '|' + tl(CG)]).slice(-10); store.set(KEY_CASEH, all);
    }
    S.auto = false;
    A.G = CG || generate(S.seed, ctxOf(S.k, S.env), { ...mixD(S.d), coop: S.mode === 'coop', f: S.f === 'mix' ? '' : S.f || '', T: S.memoT || (S.plan && S.plan.T) || '', prefer: (S.plan && S.plan.prefer && S.plan.prefer.length ? S.plan.prefer : base.prefer) || [], plan: S.plan || null });
    // 作り直した結果、保存した進み具合と合わなくなったときは、進み具合だけをやり直す（詰み防止）
    if (A.G) {
      const sg = A.G.puzzles.map(p => p.id + p.typeId + (p.lock || []).join('.') + p.answer).join('|'); let h = 5381; for (const c of sg) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0;
      A.renew = !!(S.sig && S.sig !== h && Object.keys(S.solved || {}).length); // 進みを消したときは、始まりの文の前に、わけを言う
      if (S.sig && S.sig !== h) Object.assign(S, { solved: {}, nos: {}, nosOk: false, hint: {}, tries: {}, wrong: 0, fails: 0, finalHint: 0, pins: [], used: {}, taken: {}, look: {}, talk: {}, seen: null, pos: null, sel: null, first: null, lens: {}, stuck: 0, read: {}, result: null, end: 0, view: 'page', late: false, start: Date.now() });
      S.sig = h;
    }
    if (!A.G) { root.innerHTML = '<div class="game"><main class="stage"><p class="story">この種では謎を作れなかった。別の種で始めてほしい。</p></main></div>'; return; }
    // 物語は部品を種で組み合わせる。前の回と同じ事件が続かないようにし、選んだ部品は保存して読み直しても変えない
    if (!S.storyPick && data.story.parts) {
      const pk = composeStory(list.find(s => s.id === S.storyId), data.story.parts, S.seed, null, store.get('nazo.v5.lastInc', null)).pick;
      S.storyPick = pk; store.set('nazo.v5.lastInc', data.story.parts.incidents[pk.inc].id);
    }
    A.ST = composeStory(varyStage(list.find(s => s.id === S.storyId), S.seed), data.story.parts, S.seed, S.storyPick);
    A.ST = withForeshadow(A.ST, foreshadowOf(A.G)); // 伏線の一文は隠し謎のある回（hard）だけ
    if (A.G.case) A.ST = caseStory(A.ST, A.G);
    if (S.plan && S.plan.title) A.ST.title = S.plan.title;
    A.ST.prologue = (A.renew ? ['この回の謎は、新しく書き直されました。はじめのページから、もう一度どうぞ。'] : []).concat(S.plan && S.plan.intro ? S.plan.intro : []).concat(A.ST.prologue).map(t => fill(t, A.G));
    document.body.dataset.theme = A.ST.id;
    if (ex) initExplore(S);
    SND.scene(A.ST);
    A.icon = A.G && A.G.case ? '' : ICON[A.ST.mark] || '';
    try { history.replaceState(null, '', buildQuery(A.P) + location.hash); } catch (e) { /* 埋め込み表示では変えられないことがある */ }
    if (gate) { makeStory(A.ST, S.seed, signal).then(story => { if (A.S !== S || !gate(story)) return; if (story) S.ai = story; save(); render(); }); return; }
    save(); render();
    if (AI.on() && !S.extra && !Object.keys(S.solved).length) AI.extraStory(A.ST.title).then(t => { if (t && A.S === S) { S.extra = t; save(); if (S.view === 'page' && !Object.keys(S.solved).length) { A.msg = null; A.closedMsg.delete('pro'); render(); } } });
  }

  initAI(() => { if (A.S && A.G && !A.S.result && root.querySelector('.game')) render(); });

  // ---------- 表紙（タイトル画面）。設定・ヘルプは重ねて開く窓の中だけでスクロールする ----------
  function cover() {
    delete document.body.dataset.theme;
    SND.stop();
    clearInterval(timer); clearTimeout(nudge); nudge = 0;
    const sv = savedOk(store.get(KEY_SAVE, null)), hist = store.get(KEY_HIST, []).slice(-5).reverse(), ai = AI.cfg(), mm = memo(), es = envSet();
    const sheet = (id, title, body) => `<div class="sheet" id="sh-${id}" hidden role="dialog" aria-modal="true" aria-label="${title}"><div class="win sheetwin"><header><h2>${title}</h2><button class="close" data-close aria-label="閉じる">✕</button></header><div class="sheetbody">${body}</div></div></div>`;
    const help = `<div class="help"><ul>
          <li>「!」の部屋に、謎がひとつ。</li>
          <li>「…」の場所に、だれかがいる。</li>
          <li>最後の答えは、分かったときに。</li>
          <li>行きづまったら、手帳。</li></ul>
        <h4>種</h4><p>謎の番号。同じ種からは、同じ謎が生まれる。</p>
        <h4>早解き対戦</h4><p>みんなで同じ種。いちばん早く解いた人の勝ち。</p>
        <h4>協力</h4><p>みんなで同じ種、番号だけ別々。手がかりが、ひとりずつの画面に分かれる。</p></div>`;
    const envP = `<label>端末<select id="eDev"><option value="auto">自動（${detectDevice() === 'phone' ? 'スマホ' : 'PC'}）</option><option value="phone">スマホ</option><option value="pc">PC</option></select></label>
      <label>イヤホン<select id="eEar"><option value="0">なし</option><option value="1">あり</option></select></label>
      <div class="row"><button id="eTest">左右の音をたしかめる</button><span class="small" id="eMsg"></span></div>
      <label>むずかしさ<select id="eDiff">${DIFF_OPTS}</select></label>
      <label>ヒント<select id="eHint"><option value="3">3つ</option><option value="2">2つ</option><option value="1">1つ</option><option value="0">なし</option></select></label>`;
    const memoP = `<p class="small soft">物語のどこかに、そっと出てくる。残るのは、この端末の中だけ。</p>
        <div class="names">${[0, 1, 2, 3].map(i => `<input id="mN${i}" maxlength="10" placeholder="名前${i + 1}" value="${esc(memoNamesOf(mm)[i] || '')}">`).join('')}</div>
        <input id="mPl" maxlength="16" placeholder="場所や出来事" value="${esc(mm.place || '')}">
        <input id="mW" maxlength="8" placeholder="合言葉（ひらがな3〜5文字）" value="${esc(mm.word || '')}">
        <label class="chk"><input type="checkbox" id="mUse"${mm.useT ? ' checked' : ''}> 合言葉を本当の答えにする</label>
        <div class="row"><button id="mSave">保存</button><button id="mClear">消す</button></div><p class="small soft" id="mMsg"></p>`;
    const aiP = `<select id="aiUse"><option value="none">なし</option><option value="claude">Claude（claude.ai で開いたとき）</option><option value="gemini">Gemini</option></select>
        <p class="small soft">登場人物と、話ができるようになる。Claude の利用枠は、開いた人のもの。</p>
        <div id="aiMore"><p class="small soft">キーが残るのは、この端末の中だけ。</p>
        <input id="aiKey" type="password" autocomplete="off" placeholder="APIキー" value="${esc(ai.key || '')}">
        <div class="row"><button id="aiSave">保存</button><button id="aiTest">接続を確かめる</button></div><p class="small soft" id="aiMsg"></p></div>`;
    const creditP = `<div class="credit"><p>言葉の辞書の一部に JMdict（Electronic Dictionaries Research Group）を CC BY-SA 4.0 のもとで使っている。<a href="https://www.edrdg.org/edrdg/licence.html" target="_blank" rel="noopener">www.edrdg.org</a></p><p>文字：Zen Kaku Gothic New・Zen Old Mincho（SIL Open Font License 1.1）</p></div>`;
    const TABS = [['help', 'ヘルプ', help], ['env', '遊ぶ環境', envP], ['memo', '思い出', memoP], ['ai', 'AI', aiP], ['credit', 'クレジット', creditP]];
    root.innerHTML = `<div class="cover"><div class="covertop">${COVER_ART}
    <h1>くりかえしの<br>謎解き帖</h1>
    <p>めくるたび、ちがう謎。</p></div>
    <div class="win menu" role="menu">
      <button class="pri" id="bNew" role="menuitem">新しく始める</button>${sv && sv.result !== 'true' ? '<button id="bCont" role="menuitem">つづきから</button>' : ''}
      <button data-sheet="opt" role="menuitem">遊び方をえらぶ</button>
      <button data-sheet="set" role="menuitem">設定</button>
      ${hist.length ? '<button data-sheet="hist" role="menuitem">これまでの記録</button>' : ''}
    </div>
    ${metaHtml()}
    </div>
    ${sheet('opt', '遊び方をえらぶ', `<label>種<input id="fSeed" placeholder="おまかせ" maxlength="40"></label>
      <label>遊び方<select id="fMode"><option value="solo">ひとり</option><option value="race">早解き対戦</option><option value="coop">協力</option></select></label>
      <div class="row"><label>人数<select id="fN">${[1, 2, 3, 4].map(i => `<option>${i}</option>`).join('')}</select></label><label>自分の番号<select id="fP">${[1, 2, 3, 4].map(i => `<option>${i}</option>`).join('')}</select></label></div>
      <div class="row"><label>むずかしさ<select id="fD">${DIFF_OPTS}</select></label>
      <label>ヒント<select id="fH"><option value="3">3つ</option><option value="2">2つ</option><option value="1">1つ</option><option value="0">なし</option></select></label>
      <label>構成<select id="fF"><option value="">物語</option><option value="mix">謎の寄せ集め</option><option value="explore">寄せ集め・広い舞台</option><option value="room">寄せ集め・ひとつの部屋</option><option value="page">寄せ集め・謎だけ</option></select></label>
      <label>舞台<select id="fS"><option value="">おまかせ</option>${stages.map(s => `<option value="${esc(s.id)}">${esc(s.title)}${s.draft ? '（試作）' : ''}</option>`).join('')}</select></label></div>
      <label class="chk"><input type="checkbox" id="fK"> 知識の謎もまぜる</label>
      <p class="small soft" id="fEnv">${esc(ENV_NAME(envNow()))}</p>
      <button class="pri wide" id="bGo">はじめる</button>
      <p class="small soft" id="fMany" hidden>種と人数はみんな同じ、番号だけ別々に。</p>`)}
    ${sheet('set', '設定', `<div class="tabs" role="tablist">${TABS.map(([k, t], i) => `<button role="tab" data-tab="${k}" aria-selected="${i === 0}">${t}</button>`).join('')}</div>${TABS.map(([k, , b], i) => `<div class="tabp" data-tabp="${k}"${i ? ' hidden' : ''}>${b}</div>`).join('')}`)}
    ${hist.length ? sheet('hist', 'これまでの記録', `<div class="hist">${hist.map(h => `<p>${esc(h.date)}　${esc(h.title)}　${h.cleared ? 'クリア' : '失敗'}<br><span class="small">${fmt(h.ms)}・ヒント${h.hints}・偽の結末${h.fails || 0}</span></p>`).join('')}</div>`) : ''}`;
    // 重ねる窓の開け閉め
    let opener = null;
    const openSheet = id => { const s = $('sh-' + id); if (!s) return; opener = document.activeElement; s.hidden = false; guardBack(); (s.querySelector('[data-close]') || s).focus(); };
    root.querySelectorAll('[data-sheet]').forEach(b => b.onclick = () => openSheet(b.dataset.sheet));
    root.querySelectorAll('.sheet').forEach(s => s.addEventListener('click', e => { if (e.target === s || e.target.closest('[data-close]')) { s.hidden = true; if (opener) opener.focus(); } }));
    root.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => {
      root.querySelectorAll('[data-tab]').forEach(x => x.setAttribute('aria-selected', String(x === b)));
      root.querySelectorAll('[data-tabp]').forEach(p => { p.hidden = p.dataset.tabp !== b.dataset.tab; });
    });
    $('aiUse').value = ai.use || 'none';
    const aiShow = () => { $('aiMore').hidden = $('aiUse').value !== 'gemini'; };
    aiShow(); $('aiUse').onchange = () => { aiShow(); if ($('aiUse').value !== 'gemini') { AI.save({ use: $('aiUse').value, key: $('aiKey').value.trim() }); $('aiMsg').textContent = ''; } };
    // 遊ぶ環境（変えたらすぐ保存）
    $('eDev').value = es.device || 'auto'; $('eEar').value = es.ear ? '1' : '0';
    const envSave = () => { store.set(KEY_ENV, { ...envSet(), device: $('eDev').value, ear: $('eEar').value === '1' }); $('eMsg').textContent = '保存した。'; if ($('fEnv')) $('fEnv').textContent = ENV_NAME(envNow()); };
    $('eDev').onchange = envSave; $('eEar').onchange = envSave;
    const dNow = diffOf(store.get(KEY_DIFF, 'normal'));
    const manyShow = () => { $('fMany').hidden = $('fMode').value === 'solo'; }; manyShow(); $('fMode').addEventListener('change', manyShow);
    $('eDiff').value = dNow; $('fD').value = dNow; $('fH').value = String(A.hintMax());
    $('eDiff').onchange = () => { store.set(KEY_DIFF, $('eDiff').value); $('fD').value = $('eDiff').value; $('eMsg').textContent = '保存した。'; };
    $('eHint').value = String(A.hintMax()); $('eHint').onchange = () => { store.set(KEY_HINT, +$('eHint').value); $('fH').value = $('eHint').value; $('eMsg').textContent = '保存した。'; };
    $('eTest').onclick = () => { playTones('4L,4L,0R,0R'); $('eMsg').textContent = '左…　右…'; setTimeout(() => { if ($('eMsg')) $('eMsg').textContent = '左、右の順に聞こえたら「あり」。'; }, 2600); };
    $('bNew').onclick = () => pickStart(diffOf(store.get(KEY_DIFF, 'normal')), d => beginSoon({ seed: newSeedString(), auto: true, mode: 'solo', n: 1, p: 1, d, k: false, f: '', env: envNow() }));
    if ($('bCont')) $('bCont').onclick = () => { A.S = sv; if (sv.hiddenAt) { if (!sv.paused) sv.start += Date.now() - sv.hiddenAt; sv.hiddenAt = 0; } load(); };
    $('bGo').onclick = () => {
      const mode = $('fMode').value, n = mode === 'solo' ? 1 : Math.max(2, +$('fN').value), p = Math.min(n, +$('fP').value); store.set(KEY_HINT, +$('fH').value);
      beginSoon({ auto: !$('fSeed').value.trim(), seed: $('fSeed').value.trim().slice(0, 40) || newSeedString(), mode, n, p, d: $('fD').value, k: $('fK').checked, f: $('fF').value, st: $('fS').value, env: envNow() });
    };
    $('mSave').onclick = () => {
      const w = normalize($('mW').value), K = ctxOf(false).K;
      if (w && !(K.ok(w) && [...w].length >= 3 && [...w].length <= 5)) { $('mMsg').textContent = '使えるのは、濁点や小さい字のない、ひらがな3〜5文字。'; return; }
      store.set(KEY_MEMO, { names: [0, 1, 2, 3].map(i => $('mN' + i).value.trim()).filter(Boolean), place: $('mPl').value.trim(), word: w, useT: $('mUse').checked && !!w });
      $('mMsg').textContent = '保存した。';
    };
    $('mClear').onclick = () => { store.set(KEY_MEMO, {}); ['mN0', 'mN1', 'mN2', 'mN3', 'mPl', 'mW'].forEach(i => { $(i).value = ''; }); $('mUse').checked = false; $('mMsg').textContent = '消した。'; };
    if ($('bMeta')) {
      const go = () => { const ok = META.tryAnswer($('inMeta').value); $('metaMsg').textContent = ok ? '正解。次の周回が、もう始まっている。' : 'ちがうようだ。'; if (ok) setTimeout(cover, 1500); };
      bindLongPress($('bMeta'), 900, go); bindConfirm($('bMeta'), $('inMeta'), $('metaMsg'), go);
    }
    $('aiSave').onclick = () => { AI.save({ use: $('aiUse').value, key: $('aiKey').value.trim() }); $('aiMsg').textContent = '保存した。'; };
    $('aiTest').onclick = async () => { AI.save({ use: $('aiUse').value, key: $('aiKey').value.trim() }); $('aiMsg').textContent = '確かめている…'; $('aiMsg').textContent = await AI.test(); };
  }

  // 始める前に選ぶ窓：むずかしさとヒントの数（どちらも前回の選び方を覚えておく。設定と同じ保存先）。決めたら go(むずかしさ) を呼ぶ
  // fixD：むずかしさは決まっている（共有された謎。変えると別の謎になるため、名前だけを出す）
  function pickStart(d0, go, fixD = false) {
    const old = $('sh-start'); if (old) old.remove();
    const el = document.createElement('div'); el.className = 'sheet'; el.id = 'sh-start'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'はじめる前に');
    let d = DIFF_NAME[d0] ? d0 : 'normal', h = A.hintMax();
    el.innerHTML = `<div class="win sheetwin startwin"><header><h2>はじめる前に</h2><button class="close" data-close aria-label="閉じる">✕</button></header><div class="sheetbody">
      <h3 id="stD">むずかしさ</h3><div class="pickd" role="radiogroup" aria-labelledby="stD">${Object.keys(DIFF_NAME).map((k, i) => fixD && k !== d ? '' : `<button type="button" role="radio" data-d="${k}"><i aria-hidden="true">${'★'.repeat(i + 1)}</i><b>${DIFF_NAME[k]}</b></button>`).join('')}</div>
      <h3 id="stH">ヒント</h3><div class="pickh" role="radiogroup" aria-labelledby="stH">${[0, 1, 2, 3].map(n => `<button type="button" role="radio" data-h="${n}">${n ? n + 'つ' : 'なし'}</button>`).join('')}</div>
      ${fixD ? '' : `<div class="stpl"><h3 id="stP">使う機能</h3><div class="plic" role="group" aria-labelledby="stP">${SENSE.map(([k, ic, n]) => `<button type="button" role="switch" data-pl="${k}"><i aria-hidden="true">${PL(ic)}</i><span>${n}</span></button>`).join('')}</div></div>`}</div>
      <footer class="stft"><button class="pri wide" id="stGo">はじめる</button></footer></div>`;
    root.appendChild(el);
    const show = () => { el.querySelectorAll('[data-d]').forEach(b => b.setAttribute('aria-checked', String(b.dataset.d === d))); el.querySelectorAll('[data-h]').forEach(b => b.setAttribute('aria-checked', String(+b.dataset.h === h))); el.querySelectorAll('[data-pl]').forEach(b => b.setAttribute('aria-checked', String(feat().includes(b.dataset.pl)))); const pl = el.querySelector('.stpl'); if (pl) pl.classList.toggle('off', d === 'intro' || d === 'easy'); /* 機能を使う謎が出るのは、探偵から上 */ };
    show(); guardBack();
    el.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (e.target === el || (b && 'close' in b.dataset)) { el.remove(); return; }
      if (!b) return;
      if (b.dataset.d) { d = b.dataset.d; show(); } else if (b.dataset.h) { h = +b.dataset.h; show(); } else if (b.dataset.pl) { const f = feat(), k = b.dataset.pl; store.set(KEY_ENV, { ...envSet(), sense: senseOf(f.includes(k) ? f.replace(k, '') : f + k) }); show(); }
      else if (b.id === 'stGo') { if (!fixD) store.set(KEY_DIFF, d); store.set(KEY_HINT, h); el.remove(); go(d); }
    });
    $('stGo').focus({ preventScroll: true });
  }

  // ---------- 遊ぶ画面 ----------
  // 手帳の画面でも下の操作列を出したままにする（手帳の欄だけ「もどる」に変える）。ほかのボタンを押したら、謎の画面にもどってからそのボタンを押したことにする
  function bookCmds() {
    const c = pageHtml(A).cmds.replace(/<button class="cmd" id="bBook">手帳<small>\d*<\/small><\/button>/, '<button class="cmd pri" id="bBook">もどる</button>');
    return c;
  }
  function bookLeave() {
    root.querySelectorAll('.dock .cmds button:not(#bBook)').forEach(b => {
      b.onclick = e => {
        e.preventDefault(); e.stopImmediatePropagation();
        const sel = b.dataset.pane ? `.dock [data-pane="${b.dataset.pane}"]` : b.dataset.step ? `.dock [data-step="${b.dataset.step}"]` : b.dataset.cmd ? `.dock [data-cmd="${b.dataset.cmd}"]` : '';
        A.S.view = 'page'; A.glow = []; save(); render();
        const t = sel && root.querySelector(sel); if (t) t.click();
      };
    });
  }
  function render() {
    const { S, G, ST } = A;
    A.canAsk = claudeOn() && S.mode !== 'race';
    if (S.result) return ending();
    const solvedN = G.puzzles.filter(p => S.solved[p.id]).length;
    A.badge = S.mode === 'coop' ? `あなたは${S.p}番。しばり：${G.coopRule[(S.p - 1) % G.coopRule.length]}` : (S.mode === 'race' ? `早解き対戦（${S.n}人）。同じ種：${S.seed}` : '');
    // 開いた最初の1回だけ、序章を流す（解いた謎が無く、手帳でもないとき）
    A.introNow = !S.introSeen && !solvedN && S.view !== 'book' && !S.result;
    if (A.introNow) S.introSeen = true;
    const V = S.view === 'book'
      ? { html: `<section class="pane book" data-pane="book">${bookHtml(A)}</section>`, cmds: bookCmds(), msg: { key: 'book', lines: [{ who: '手帳', t: 'これまでの足あと。' }] }, panes: ['book'], labels: {}, def: 'book', wide: [] }
      : pageHtml(A);
    A.V = V; setMsg(V.msg);
    const scene = S.view + ':' + (S.pos ?? '');
    // まだ解いていない謎の数（0になったら出さない）
    const left = G.puzzles.filter(p => !S.solved[p.id] && !(p.noans && S.read && S.read[p.id])).length;
    const arr = A.arrive && G.flow === 'explore' && S.view !== 'book' ? arriveHtml(A, A.arrive.i) : '';
    keepDrafts();
    root.innerHTML = `<div class="game ${G.flow === 'explore' ? 'ex' : 'pg'}${S.view === 'book' ? ' bk' : ''}${A.scene !== scene && !arr ? ' fadein' : ''}">
      <header class="bar"><div class="tt"><b><span class="ti">${esc(ST.title)}</span>${V.place ? `<span class="where">　${esc(V.place)}</span>` : ''}</b><span class="st"><span id="st"></span><button type="button" class="stc pausebtn" id="bPause" aria-label="一時停止"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M8 5v14M16 5v14" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/></svg></button>${left ? `<span class="stc quest" title="残りの謎" aria-label="残りの謎 ${left}"><i class="mk q" aria-hidden="true">!</i><span class="qk">謎 </span>あと${left}</span>` : G.case ? `<span class="stc quest" title="残りは最後の扉" aria-label="残りは最後の扉"><i class="mk q" aria-hidden="true">!</i>扉</span>` : ''}${V.inv != null ? `<span class="stc dup" title="どうぐ">🎒${V.inv}</span>` : ''}<span class="stc dup" title="解いた謎">📕${solvedN}</span></span></div>
      ${A.badge ? `<button class="badge" id="bBadge" title="${esc(A.badge)}">${S.mode === 'coop' ? S.p + '番' : '対戦'}</button>` : ''}<button id="bRef" aria-label="文字表（五十音・キーボード・ABC・数字）">文字表</button>${sndHtml()}<button id="bMenu">表紙</button></header>
      <main class="stage" id="stage">${V.html}${arr}</main>
      <footer class="dock">${msgHtml()}${V.cmds}</footer></div>`;
    A.scene = scene; markLoaded(root); preloadWorld(A);
    wrapText(root); bind(); applyPanes(); softWrap(root); if (S.view === 'book') bookLeave();
    if (arr) {
      const ov = $('arrive'), tk = A.arrive.t, t = root.querySelector('.tileM.dest'), st = $('stage');
      if (ov) ov.onclick = () => finishArrive(tk);
      // 行き先の区画がカードに隠れないよう、区画が下半分ならカードを上に出す
      if (ov && t && st && t.getBoundingClientRect) { const a = t.getBoundingClientRect(), b = st.getBoundingClientRect(); if (a.top + a.height / 2 > b.top + b.height / 2) ov.classList.add('top'); }
    }
    if (A.introNow) { A.introNow = false; showOpening(A, () => { if (A.S === S && !Object.keys(S.solved).length) S.start = Date.now(); save(); }); }
    pauseUi(); guardBack(); tick(); clearInterval(timer); timer = setInterval(tick, 1000);
    putDrafts();
    void remaining; // 「まだ何かある」のような自動の知らせは出さない（隠し謎は気づいた人だけが解く）
  }
  function tick() { const el = $('st'); if (!el) return; const n = hintTotal(), ms = $('opening') ? 0 : (A.S.paused || Date.now()) - A.S.start; /* 序章のあいだは0のまま */ el.textContent = `⏰${fmt(ms)}${n ? ` 💡${n}` : ''}`; el.title = `使ったヒント ${n}`; el.setAttribute('role', 'timer'); el.setAttribute('aria-label', `経過時間 ${fmt(ms)}${n ? `、使ったヒント ${n}` : ''}`); } // 札の「ヒント あと3」と紛れないよう、使った数は印で出す
  // 一時停止：時間を止め、盤を隠す（連続で解けないとき用）。閉じていた間・画面を離れていた間の時間は数えない
  function pauseUi() {
    const S = A.S; let ov = document.getElementById('pauseOv');
    if (S.paused && !S.result) {
      if (!ov) { ov = document.createElement('div'); ov.id = 'pauseOv'; ov.className = 'pauseov'; root.appendChild(ov); }
      ov.innerHTML = `<div><p><b>一時停止中</b></p><p class="small">⏰${fmt(S.paused - S.start)}　時計は、止まっている。</p><button class="pri" id="bResume">再開する</button></div>`;
      ov.onclick = () => { // どこを押しても再開する
        S.start += Date.now() - S.paused; S.paused = 0; save(); pauseUi(); tick(); };
    } else if (ov) ov.remove();
  }
  if (!window.__visHook) {
    window.__visHook = true;
    const away = () => { const S = A.S; if (S && S.start && !S.result && !S.hiddenAt) { S.hiddenAt = Date.now(); save(); } };
    const back = () => { const S = A.S; if (S && S.hiddenAt) { if (!S.paused) S.start += Date.now() - S.hiddenAt; S.hiddenAt = 0; save(); } };
    document.addEventListener('visibilitychange', () => (document.hidden ? away() : back()));
    window.addEventListener('pagehide', away);
  }

  // 面の切り替え（描き直さないので、入れかけの答えは消えない）。PCの横長画面では面を並べる
  function shownPanes() {
    const V = A.V; if (!V) return [];
    if (!V.panes.includes(A.pane)) A.pane = V.def;
    if (!isWide() || !V.wide.length) return [A.pane];
    if (A.G.flow === 'explore' && A.S.view !== 'book') return ['map', A.pane === 'map' ? 'here' : A.pane];
    return [...new Set([A.pane === 'final' ? V.panes[0] : A.pane, 'final'])];
  }
  function applyPanes() {
    const show = shownPanes(), V = A.V, stage = $('stage'); if (!stage) return;
    stage.dataset.n = show.length;
    stage.querySelectorAll(':scope>.pane').forEach(p => {
      const on = show.includes(p.dataset.pane); p.style.order = show.indexOf(p.dataset.pane);
      const an = A.slide && p.dataset.pane === 'here' ? 'slide' : 'fade';
      if (on && (!p.classList.contains('on') || an === 'slide')) { p.classList.remove('fade', 'slide'); void p.offsetWidth; p.classList.add('on', an); setTimeout(() => p.classList.remove(an), 450); } else if (!on) p.classList.remove('on');
    });
    root.querySelectorAll('.cmds [data-pane]').forEach(b => b.setAttribute('aria-pressed', String(show.includes(b.dataset.pane) && (b.dataset.pane === A.pane || show.length > 1))));
    const lk = root.querySelector('[data-cmd="look"]'); if (lk) lk.setAttribute('aria-pressed', String(show.includes('here')));
    const it = root.querySelector('.cmds [data-cmd="items"]'); if (it) it.setAttribute('aria-pressed', String(show.includes('items')));
    const gd = root.querySelector('.say.guide'); if (gd && A.G) gd.textContent = guideText(); // 面を切り替えたら、下の案内も合わせる
    // ページの ◀ 題名 ▶
    const pl = root.querySelector('.pager .pl');
    if (pl) {
      const cards = pagerList(), cur = cards.includes(A.pane) ? A.pane : show.find(x => cards.includes(x)) || cards[0];
      pl.textContent = V.labels[cur] || ''; root.querySelector('.pager .pn').textContent = cards.length > 1 ? `${cards.indexOf(cur) + 1}/${cards.length}` : '';
      root.querySelectorAll('.pager .step').forEach(b => { b.disabled = cards.length < 2; });
    }
    // 最後の扉を見ているあいだは、上の場所の名前も扉の名前にし、地図の「いまここ」は消す
    const fin = A.pane === 'final', wh = root.querySelector('.bar .where'); if (wh && V.place) wh.textContent = '　' + (fin ? V.labels.final : V.place); root.querySelector('.game').classList.toggle('atfinal', fin);
    wrapText(stage); // 出したばかりの札は、ここで初めて幅が決まる
    placeHint(); fitAll();
  }
  // ヒントの窓を、下の窓（会話と命令）の場所に合わせる。画面の大きさが変わるたびに測り直す
  function placeHint() {
    const pop = root.querySelector('.pane.on .hpop'), dock = root.querySelector('.game .dock'); if (!dock) return;
    dock.style.minHeight = ''; if (!pop) return;
    // 下の窓が低いスマホでは、いちばん長い段が切れずに入る高さまで広げる（盤は、そのぶん縮めて収める）
    const w0 = dock.getBoundingClientRect(), li = [...pop.querySelectorAll('li')], on = li.map(l => l.classList.contains('new')); Object.assign(pop.style, { left: w0.left + 'px', width: w0.width + 'px' });
    let need = 0; li.forEach(l => { li.forEach(x => x.classList.toggle('new', x === l)); need = Math.max(need, l.offsetHeight); }); li.forEach((x, i) => x.classList.toggle('new', on[i]));
    need += pop.querySelector('.hpopf').offsetHeight + 28; // 28：窓と一覧の余白とふち
    if (need > w0.height) dock.style.minHeight = Math.min(need, innerHeight * 0.32) + 'px';
    const r = dock.getBoundingClientRect(); Object.assign(pop.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
  }
  const pagerList = () => { const V = A.V; return isWide() ? V.panes.filter(x => x !== 'final') : V.panes; };
  function step(d) {
    const V = A.V; if (!V || A.S.view === 'book' || lockTalk()) return;
    const list = A.G.flow === 'explore' ? V.panes : pagerList(); if (list.length < 2) return;
    const cur = list.includes(A.pane) ? A.pane : list[0];
    A.pane = list[(list.indexOf(cur) + d + list.length) % list.length]; applyPanes();
  }
  // 読みかけの話は、ほかの面へ移ったところで終わりにする（話を最後まで送らなくても、次のことができる）
  function endTalk() { const m = A.msg; if (!m || m.closed || !m.lines.length) return; m.closed = true; A.closedMsg.add(m.key); redrawMsg(); }
  function showPane(id) { if (id !== 'here') endTalk(); A.pane = id; applyPanes(); const p = root.querySelector(`.pane[data-pane="${id}"]`); const f = p && p.querySelector('input:not([type=checkbox]):not([data-no]):not([data-dig]),button:not([disabled])'); if (f && !('ontouchstart' in window)) f.focus({ preventScroll: true }); }

  // 大きい盤を枠に収める：CSS の zoom を二分探索で決める（0.35倍まで。幅360の迷路・大謎の枠もここで入る。それでも入らないときだけ枠の中でスクロール）
  function fitBox(box) {
    if (box.querySelector('.cs')) box.dataset.min = 0.76; // 本編の謎は字を小さくしすぎない
    const inn = box.firstElementChild; if (!inn) return;
    inn.style.zoom = ''; box.classList.remove('scroll', 'more');
    const W = box.clientWidth, H = box.clientHeight; if (!W || !H) return;
    const ok = () => box.scrollHeight <= H + 1 && box.scrollWidth <= W + 1;
    if (ok()) return;
    const min = +(box.dataset.min || 0.6); // これより小さくすると字が読めない。入りきらない分は、札の中でスクロールする
    inn.style.zoom = min; if (!ok()) { box.classList.add('scroll'); const more = () => box.classList.toggle('more', box.scrollHeight - box.clientHeight - box.scrollTop > 6); more(); box.onscroll = more; return; } // 下に続きがある間は「▼ つづき」を出す
    let lo = min, hi = 1;
    for (let k = 0; k < 7; k++) { const m = (lo + hi) / 2; inn.style.zoom = m; if (ok()) lo = m; else hi = m; }
    inn.style.zoom = lo;
  }
  function fitAll() { root.querySelectorAll('.pane.on .fit').forEach(b => { if (!b.closest('.book')) fitBox(b); }); }
  let fitQ = 0; const refit = () => { cancelAnimationFrame(fitQ); fitQ = requestAnimationFrame(() => { if (A.V && root.querySelector('.game')) applyPanes(); else fitAll(); seeNo(); }); };
  // 番号を打っている間は、その欄を枠の中ほどに見せておく（スマホのキーボードが出て枠が縮むと、下に隠れるため）
  function seeNo() { const f = document.activeElement, b = f && f.dataset && (f.dataset.no || f.dataset.dig) && f.closest('.fit'); if (!b) return; const r = f.getBoundingClientRect(), q = b.getBoundingClientRect(); b.scrollTop += (r.top + r.bottom - q.top - q.bottom) / 2; }
  root.addEventListener('toggle', e => { if (e.target.classList && e.target.classList.contains('tblmore')) refit(); }, true);

  // ---------- メッセージ窓（1こまずつ送る・文字送り・▼） ----------
  // 最後の行まで読んだら窓を閉じる（同じ場面の文は、閉じたあと描き直しても出し直さない。読み直すのは「はなす」などで新しく出たときだけ）
  function setMsg(m) {
    m = m || { key: '', lines: [] };
    if (!A.msg || A.msg.key !== m.key) A.msg = { ...m, i: 0, anim: true, closed: A.closedMsg.has(m.key) || !m.lines.length };
    else { A.msg.lines = m.lines; if (A.msg.i >= m.lines.length) A.msg.i = Math.max(0, m.lines.length - 1); }
  }
  // 閉じた窓は大きさを変えず、薄い案内だけ出す（押しても何も起きない）
  const guideText = () => !A.G ? '' : A.S && A.S.view === 'book' ? 'これまでの足あと。' : A.G.flow === 'explore' ? (A.pane === 'final' ? (A.S.falses ? 'さっき気づいたことは、手帳に書きとめた。' : '最後の答えは——') : A.pane === 'items' ? 'どこかの鍵穴に、合うはず。' : A.pane === 'here' ? (A.G.map && A.G.map.cells[A.S.pos].kind !== 'puzzle' ? 'さて、次はどこへ。' : 'ここには、何がある？') : 'さて、どこへ行こう。') : 'どれから解こう。';
  function msgHtml() {
    const m = A.msg || { lines: [], i: 0, closed: true };
    if (m.closed) return `<div class="msgwin win closed" id="msgwin" aria-live="off"><p class="say guide">${esc(guideText())}</p></div>`;
    const ln = m.lines[m.i] || { t: '' }, more = m.i < m.lines.length - 1;
    const anim = m.anim && !reduceMotion() && ln.t;
    if (m.anim) { m.t0 = anim ? Date.now() : 0; m.len = [...ln.t].length; m.anim = false; }
    const chars = anim ? [...ln.t].map((c, i) => `<span style="--i:${i}">${esc(c)}</span>`).join('') : esc(ln.t);
    return `<div class="msgwin win" id="msgwin" role="log" aria-live="polite">${ln.who ? `<b class="who">${esc(ln.who)}</b>` : ''}<p class="say${anim ? ' tw' : ''}" style="--tw:${TW}ms">${chars}</p><button class="next${more ? '' : ' last'}" aria-label="${more ? 'つぎへ' : 'とじる'}">${more ? '▼' : '✕'}</button>${m.lines.length > 1 ? `<span class="pgn">${m.i + 1}/${m.lines.length}</span>` : ''}</div>`;
  }
  const typing = () => A.msg && A.msg.t0 && Date.now() - A.msg.t0 < A.msg.len * TW;
  // 一度しか出ない話（始まり・謎を解いた後・鍵を開けたとき）は、最後の1こまが出るまで、ほかの面や場所へ移れない
  const lockTalk = () => { const m = A.msg; return !!(m && !m.closed && m.i < m.lines.length - 1 && A.G && A.G.case && /^(pro|solve|use|take|look)/.test(m.key)); };
  function markTalk() { const g = root.querySelector('.game'); if (g) g.classList.toggle('talking', lockTalk()); }
  root.addEventListener('click', e => {
    if (!lockTalk() || !e.target.closest || !e.target.closest('.cmds button,[data-go],[data-pane]:not(section)')) return;
    e.preventDefault(); e.stopPropagation();
    const w = $('msgwin'); if (w) { w.classList.remove('call'); void w.offsetWidth; w.classList.add('call'); }
  }, true);
  function msgAdvance(skip) {
    const m = A.msg; if (!m || m.closed) return;
    const say = $('msgwin') && $('msgwin').querySelector('.say.tw');
    if (!skip && say && typing()) { say.classList.remove('tw'); m.t0 = 0; return; }
    if (m.i < m.lines.length - 1) { m.i++; m.anim = true; redrawMsg(); return; }
    m.closed = true; A.closedMsg.add(m.key); redrawMsg();
  }
  function redrawMsg() { const el = $('msgwin'); if (!el) return; el.outerHTML = msgHtml(); bindMsg(); }
  // 最後の行は、読む時間（文字送り＋6秒）がたったら自動で閉じる（押して閉じなくてよい）
  let msgTimer = 0;
  function bindMsg() {
    const el = $('msgwin'); if (el) el.onclick = e => msgAdvance(!!e.target.closest('.next'));
    clearTimeout(msgTimer); const m = A.msg; markTalk();
    if (el && m && !m.closed && m.lines.length && m.i >= m.lines.length - 1) msgTimer = setTimeout(() => { if (A.msg === m && !m.closed && m.i >= m.lines.length - 1) { m.closed = true; A.closedMsg.add(m.key); redrawMsg(); } }, 6000 + ([...(m.lines[m.i].t || '')].length) * TW);
  }
  function say(lines, key) { A.msg = { key: key || 'say' + (++evN), lines, i: 0, anim: true, closed: false }; redrawMsg(); }

  // 参照の小窓（帯の「ひょう」）：五十音表・キーボード・フリック・アルファベット・数字。窓の中だけスクロールする
  function openRef() {
    const old = $('sh-ref'); if (old) old.remove();
    const g = root.querySelector('.game'); if (!g) return;
    const opener = document.activeElement;
    g.insertAdjacentHTML('beforeend', `<div class="sheet" id="sh-ref" role="dialog" aria-modal="true" aria-label="文字表"><div class="win sheetwin refwin"><header><h2>文字表</h2><button class="close" data-close aria-label="閉じる">✕</button></header><div class="sheetbody">${refBody(esc)}</div></div></div>`);
    const sh = $('sh-ref');
    sh.addEventListener('click', e => { if (e.target === sh || e.target.closest('[data-close]')) { sh.remove(); if (opener && opener.focus) opener.focus(); } });
    sh.querySelectorAll('[data-rtab]').forEach(b => b.onclick = () => {
      sh.querySelectorAll('[data-rtab]').forEach(x => x.setAttribute('aria-selected', String(x === b)));
      sh.querySelectorAll('[data-rtabp]').forEach(p => { p.hidden = p.dataset.rtabp !== b.dataset.rtab; });
    });
    sh.querySelector('[data-close]').focus();
  }
  function ev(k, extra) { A.ev = { k, n: ++evN, ...(extra || {}) }; }
  function finishArrive(tk) {
    if (!A.arrive || A.arrive.t !== tk) return;
    A.arrive = null;
    const ov = $('arrive'); if (ov) ov.remove();
    root.querySelectorAll('.tileM.dest').forEach(x => x.classList.remove('dest'));
    if (!A.V || A.S.view === 'book' || !root.querySelector('.game')) return;
    A.pane = 'here'; A.slide = true; applyPanes(); A.slide = false;
  }
  // 打ちかけの答え：場所を移ったり手帳を開いたりして描き直しても、消さずに戻す
  function keepDrafts() {
    if (A.draftOf !== A.S) { A.draft = {}; A.draftOf = A.S; return; } // 別の回に替わったら、前の回の分は捨てる
    root.querySelectorAll('input[id^="in-"]').forEach(i => { A.draft[i.id] = i.value; });
    root.querySelectorAll('[data-dig]').forEach(e => { A.draft['dig-' + e.dataset.dig] = e.value; });
  }
  function putDrafts() {
    root.querySelectorAll('input[id^="in-"]').forEach(i => {
      const v = A.draft[i.id]; if (!v || i.value) return;
      if (i.value !== v) i.value = v;
    });
    root.querySelectorAll('[data-dig]').forEach(e => { e.value = A.draft['dig-' + e.dataset.dig] || ''; }); // 途中まで打った日誌の番号
  }
  function doTalk() { if (!exploreAct(A, 'talk')) return; SND.play('talk'); ev('talk'); save(); render(); }

  function bind() {
    const S = A.S;
    $('bMenu').onclick = cover;
    bindSnd(); bindMsg();
    if ($('bBadge')) $('bBadge').onclick = () => say([{ who: '案内', t: A.badge }]);
    if ($('bRef')) $('bRef').onclick = openRef;
    // 塗る型：マスを押すたびに 塗る → × → もどす（答えの判定には使わない。紙の代わり）
    installToys(root); installDrag(root); installSense(root);
    // メモ欄：書くたびに S.memo へ保存（同じ謎の札が2か所にあっても同じ内容にそろえる）
    root.querySelectorAll('textarea[data-memo]').forEach(t => t.addEventListener('input', () => {
      (S.memo || (S.memo = {}))[t.dataset.memo] = t.value; save();
      root.querySelectorAll(`textarea[data-memo="${t.dataset.memo}"]`).forEach(o => { if (o !== t) o.value = t.value; });
    }));
    root.querySelectorAll('[data-paint]').forEach(box => {
      // 本文の字を1字ずつ押せる字にする（印は S.marks に残し、描き直しても消えない）
      const pid = ((box.closest('.card') || {}).id || '').replace(/^[cb]-/, '');
      const marks = (S.marks || (S.marks = {}))[pid] || (S.marks[pid] = {});
      let k = 0;
      const wk = document.createTreeWalker(box, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest('button, a, label, input, select, textarea, svg, script, style, .hint, .ans, [data-act], [data-toy], [onclick], .rule, .rules, .small, small, .note, .cap, .lbl, .setup, .intro, h3, [style*="font-size:12px"], [style*="font-size:13px"]') || !n.nodeValue.trim() ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
      const nodes = []; while (wk.nextNode()) nodes.push(wk.currentNode);
      for (const n of nodes) {
        const parts = [...n.nodeValue], frag = document.createDocumentFragment();
        parts.forEach(ch => {
          if (/[\u3041-\u309F\u30A0-\u30FF\u4E00-\u9FFF\uFF66-\uFF9F]/.test(ch)) { const sp = document.createElement('span'); sp.className = 'ch' + (marks[k] === 'p' ? ' painted' : marks[k] === 'x' ? ' crossed' : ''); sp.dataset.k = k++; sp.textContent = ch; frag.appendChild(sp); }
          else frag.appendChild(document.createTextNode(ch));
        });
        n.parentNode.replaceChild(frag, n);
      }
    });
    root.querySelectorAll('[data-paint]').forEach(box => box.addEventListener('click', e => {
      const ch = e.target.closest('.ch');
      if (ch && box.contains(ch)) {
        const pid = ((box.closest('.card') || {}).id || '').replace(/^[cb]-/, ''), m = S.marks[pid] || (S.marks[pid] = {}), k = ch.dataset.k;
        const st = ch.classList.contains('painted') ? 'x' : ch.classList.contains('crossed') ? '' : 'p';
        ch.classList.remove('painted', 'crossed'); if (st === 'p') ch.classList.add('painted'); if (st === 'x') ch.classList.add('crossed');
        if (st) m[k] = st; else delete m[k];
        return;
      }
      let c = e.target.closest('td, .kgrid > span, div[style*="display:grid"] > :is(div, span), svg rect');
      if (!c) { const b = e.target.closest('b, .tile'); if (b && [...b.textContent.trim()].length <= 2 && b.textContent.trim()) c = b; } // 言葉の中の字も印をつけられる
      if (!c || !box.contains(c) || c.closest('button, a, label, input, select, textarea, [data-act], [data-toy], [onclick], .hint, .ans, .cap, .rule, .setup') || Object.keys(c.dataset || {}).length || c.closest('th') || /background:#cde/.test(c.getAttribute('style') || '') || (c.tagName === 'rect' && /#22262e|#2/.test(c.getAttribute('fill') || ''))) return; // 絵（SVG）の盤は白いマスだけ、黒マスは塗れない
      const st = c.classList.contains('painted') ? 'x' : c.classList.contains('crossed') ? '' : 'p';
      c.classList.remove('painted', 'crossed'); if (st === 'p') c.classList.add('painted'); if (st === 'x') c.classList.add('crossed');
    }));
    if ($('bPause')) $('bPause').onclick = () => { if (S.start) { S.paused = Date.now(); save(); pauseUi(); tick(); } };
    // 手帳から戻ったら、開く前に見ていた面（解きかけの謎など）へ帰る
    const fromBook = () => { S.view = 'page'; A.glow = []; if (A.back) A.pane = A.back; A.back = null; save(); render(); };
    $('bBook').onclick = () => { endTalk(); if (S.view === 'book') return fromBook(); A.back = A.pane; S.view = 'book'; A.glow = []; save(); render(); };
    if ($('bBack')) $('bBack').onclick = fromBook;
    root.querySelectorAll('[data-pane]').forEach(b => { if (b.tagName === 'BUTTON') b.onclick = () => showPane(b.dataset.pane); });
    root.querySelectorAll('[data-step]').forEach(b => b.onclick = () => step(+b.dataset.step));
    root.querySelectorAll('form.ans').forEach(f => f.onsubmit = e => { e.preventDefault(); answer(f.dataset.id); });
    // 打ち直しはじめたら、前の答えへの返事を消す（いまの答えへの返事と見まちがえるため）。行の高さは残す
    root.querySelectorAll('form.ans input').forEach(i => i.addEventListener('input', () => { const f = $('fb-' + i.id.slice(3)); if (f && i.id.startsWith('in-') && i.id !== 'in-final' && f.textContent.trim()) f.textContent = '\u00a0'; }));
    // 手帳の見返す場所を光らせる
    const openGuide = id => {
      A.glow = id === 'final' ? A.G.hiddenRelated : (A.G.puzzles.find(p => p.id === id).related || []);
      const kq = id === 'b1' && A.G.case && A.G.C.key && A.G.puzzles.find(p => p.typeId === 'case_' + A.G.C.key); if (kq) A.glow = [kq.id]; // 箱は、同じしかけの部屋の謎を開く
      S.view = 'book'; save(); render(); const g = root.querySelector('.glow'); if (g && g.scrollIntoView) g.scrollIntoView({ block: 'start' });
    };
    // ヒント：盤は描き直さない（盤の途中の手や入力が初期状態に戻らないよう、札の上に小さな窓を重ねる）
    const onHint = (id, next) => {
      const card = root.querySelector('#c-' + id), old = card.querySelector('.hpop'), btn = card.querySelector('[data-hint]');
      if (old && !next) { old.remove(); placeHint(); fitAll(); btn.setAttribute('aria-expanded', 'false'); return; }
      const hn0 = id === 'final' ? S.finalHint : (S.hint[id] || 0);
      const mx = A.hintMax();
      if (hn0 < mx && (next || !hn0)) { const hn = hn0 + 1; if (id === 'final') S.finalHint = hn; else S.hint[id] = hn; save(); tick(); }
      const pz = id === 'final' ? null : A.G.puzzles.find(p => p.id === id);
      if (old) old.remove();
      card.insertAdjacentHTML('beforeend', hintPop(A, id, pz ? pz.hints : finalHints(A.G), pz && pz.related));
      const pop = card.querySelector('.hpop'), hn = id === 'final' ? S.finalHint : S.hint[id];
      btn.setAttribute('aria-expanded', 'true'); btn.querySelector('.cnt').textContent = hn < mx ? 'あと' + (mx - hn) : '読む';
      const pickHint = k => { pop.querySelectorAll('li').forEach((l, i) => l.classList.toggle('new', i === k)); pop.querySelectorAll('[data-hintn]').forEach((t, i) => t.setAttribute('aria-pressed', String(i === k))); pop.querySelector('.hpopb').scrollTop = 0; wrapText(pop); };
      pop.querySelectorAll('[data-hintn]').forEach(t => t.onclick = () => pickHint(+t.dataset.hintn)); pickHint(hn - 1); placeHint(); fitAll();
      pop.querySelector('[data-hintclose]').onclick = () => onHint(id);
      const nx = pop.querySelector('[data-hintnext]'); if (nx) nx.onclick = () => onHint(id, true);
      const g = pop.querySelector('[data-guide]'); if (g) g.onclick = () => openGuide(id);
    };
    root.querySelectorAll('[data-hint]').forEach(b => b.onclick = () => onHint(b.dataset.hint));
    root.querySelectorAll('[data-guide]').forEach(b => b.onclick = () => openGuide(b.dataset.guide));
    root.querySelectorAll('[data-pin]').forEach(b => b.onclick = () => {
      const id = b.dataset.pin; let pins = (S.pins || []).filter(x => x !== id);
      if (pins.length === (S.pins || []).length) { pins.push(id); if (pins.length > 2) pins = pins.slice(-2); }
      S.pins = pins; save(); render();
    });
    // 探索
    // 移動：地図の行き先の区画を光らせ、部屋の名前カードを1秒弱出してから、部屋の面へすべらせて切り替える（カードを押すとすぐ進む）
    root.querySelectorAll('[data-go]').forEach(b => b.onclick = () => {
      if (+b.dataset.go === S.pos) { finishArrive(A.arrive && A.arrive.t); showPane('here'); return; }
      if (exploreAct(A, 'go', b.dataset.go)) {
        SND.play('step'); ev('move'); A.arrive = { i: S.pos, t: ++evN }; A.pane = 'map'; save(); render();
        finishArrive(A.arrive.t); // 部屋の名前カードは出さず、すぐ部屋の面へ切り替える（一瞬の画面が紛らわしいため）
      }
    });
    // 話せる場所の背景を押したとき：飾りで調べられる物はないことを伝え、人に話を聞くよう促す
    root.querySelectorAll('[data-around]').forEach(b => b.onclick = e => {
      if (e.target.closest('[data-cmd]')) return;
      const W = worldOf(A.G, A.ST), ar = W.area[S.pos], npc = ar.npc || {};
      ev('look', { t: `あたりを見まわした。${npc.name ? npc.name + 'が、こちらを気にしている。' : '気になる物はない。'}` }); save(); render();
    });
    // 読みかけの会話の残り（物を見たり拾ったりしても、つづきを出す）
    const restTalk = () => { const m = A.msg; return m && !m.closed && /^(solve|take|look|here)/.test(m.key) ? m.lines.slice(m.i || typing() ? m.i : 1).filter(l => !/小箱が開いている/.test(l.t)) : []; };
    root.querySelectorAll('[data-look]').forEach(b => b.onclick = () => {
      const rest = restTalk();
      exploreAct(A, 'look', b.dataset.look);
      const W = worldOf(A.G, A.ST), f = W.room[S.pos] && W.room[S.pos].furn[+b.dataset.look];
      const mine = !(A.P.mode === 'coop') || !f || f.role !== 'flavor' || (f.j % A.P.n) === (A.P.p || 1) - 1;
      ev('look', { t: f ? (f.role === 'flavor' && mine ? f.text : `${f.name}を調べた。`) : '', rest });
      save(); render();
    });
    // 番号の欄（日誌 data-dig・札 data-no）：数字を打つと次の欄へ進む。続けて打つ・貼り付けると、左から順に入る
    const digits = (grp, put) => grp.forEach((b, at) => {
      b.onfocus = () => { b.select(); seeNo(); };
      b.onkeydown = e => { if (e.key === 'Backspace' && !b.value && grp[at - 1]) { e.preventDefault(); grp[at - 1].focus(); } else if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); (grp[at + 1] || b).focus(); } };
      const go = () => { const ds = b.value.normalize('NFKC').replace(/[^0-9]/g, '').slice(0, grp.length - at), nx = grp[at + ds.length]; if (put(at, ds) && ds && b.value && nx) nx.focus(); };
      b.oninput = e => { if (!e.isComposing) go(); }; b.addEventListener('compositionend', go);
    });
    // 日誌：下の答え欄にも、そのまま入る
    root.querySelectorAll('.cs-nos').forEach(box => {
      const grp = [...box.querySelectorAll('[data-dig]')], inp = box.closest('.card') && box.closest('.card').querySelector('form.ans input'); if (!grp.length) return;
      const mark = () => { const vs = grp.map(e => e.value); grp.forEach(e => e.closest('.cs-no').classList.toggle('dup', !!e.value && vs.filter(v => v === e.value).length > 1)); return vs; };
      digits(grp, (at, ds) => { [...(ds || ' ')].forEach((c, k) => { grp[at + k].value = +c >= 1 && +c <= grp.length ? c : ''; }); const vs = mark(); if (inp) inp.value = vs.every(Boolean) ? vs.join('') : ''; return true; });
      if (inp) inp.addEventListener('input', () => { const v = inp.value.normalize('NFKC'); if (/^[0-9]*$/.test(v)) { grp.forEach((e, k) => { e.value = +v[k] >= 1 && +v[k] <= grp.length ? v[k] : ''; }); mark(); } });
    });
    // 札の番号を書き入れる：全部合ったら描き直す
    const nob = [...root.querySelectorAll('[data-no]')];
    root.querySelectorAll('.cs-tix,.cs-tl').forEach(box => { const grp = [...box.querySelectorAll('[data-no]')]; digits(grp, (at, ds) => {
      let x = ds ? '' : putNo(A, grp[at].dataset.no, 0); [...ds].forEach((c, k) => { if (x !== 'ok') x = putNo(A, grp[at + k].dataset.no, +c); });
      nob.forEach(e => { const q = noState(A, e.dataset.no); e.value = q.v; e.closest('.nob').classList.toggle('dup', q.dup || x === 'ng'); });
      save(); if (x === 'ok') { SND.play('item'); A.msg = null; render(); return false; }
      if (x === 'ng') SND.play('ng'); return true;
    }); });
    root.querySelectorAll('[data-take]').forEach(b => b.onclick = () => {
      if (!exploreAct(A, 'take', b.dataset.take)) return;
      const it = worldOf(A.G, A.ST).items[b.dataset.take]; SND.play('item'); FX.take(b, () => [...root.querySelectorAll('[data-cmd="items"]')].find(x => x.closest('.dock,.cmds')));
      // 謎を解いた後の会話の途中で拾っても、残りの会話は続けて出す
      const rest = restTalk();
      // 行き先がまだ地図に出ていないときは、そう言う（伏せたテストで、鍵を取った直後に迷った）
      const W = worldOf(A.G, A.ST), S0 = A.S, seen = new Set(S0.seen || [0]), to = A.G.case && A.G.map.cells.find(c => { const q = A.G.puzzles.find(p => p.id === c.pid); return q && q.lock && q.lock.includes(b.dataset.take); });
      const hid = to && !seen.has(to.i) && ![...seen].some(i => W.adj[i].includes(to.i));
      const n = it.set ? it.set.length : 1, k = n > 1 ? keyNo(S0, it, b.dataset.take) : 1, more = n > 1 ? (k < n ? `鍵穴は${n}つ。あと${n - k}本。` : `これで、${n}本そろった。`) : '';
      ev('take', { t: `${it.mark} ${keyName(S0, it, b.dataset.take)}を手に入れた。${more}${hid && k === 1 ? 'まだ地図に出ていない場所だ。' : ''}`, rest }); save(); render();
    });
    root.querySelectorAll('[data-night]').forEach(b => b.onclick = () => { exploreAct(A, 'night'); save(); render(); });
    root.querySelectorAll('[data-cmd]').forEach(b => b.onclick = () => {
      const k = b.dataset.cmd;
      if (k === 'talk') doTalk();
      else if (k === 'look') showPane('here');
      else showPane('items');
    });
    root.querySelectorAll('[data-sel]').forEach(b => b.onclick = () => {
      exploreAct(A, 'sel', b.dataset.sel); save();
      // 鍵のかかった扉の前で道具を選んだら、扉の面へ戻る
      const c = A.G.map && A.G.map.cells[S.pos], p = c && c.pid && A.G.puzzles.find(q => q.id === c.pid);
      if (S.sel && p && !isOpen(S, p)) A.pane = 'here';
      render();
    });
    root.querySelectorAll('[data-force]').forEach(b => b.onclick = () => { if (!exploreAct(A, 'force', b.dataset.force)) return; SND.play('door'); ev('use', { t: A.G.case ? '鍵が開いた。' : '扉が開いた。' }); save(); render(); });
    root.querySelectorAll('[data-lens]').forEach(b => b.onclick = () => { const r = exploreAct(A, 'lens', b.dataset.lens); say([{ t: r === 'lens' ? '道具をかざすと、隅に小さな字が浮かんだ。' : 'かざしてみたが、何も起きない。' }]); save(); render(); });
    root.querySelectorAll('[data-pull]').forEach(b => b.onclick = () => { if (!exploreAct(A, 'pull', b.dataset.pull)) return; save(); render(); say([{ t: USE_MSG.pull }]); });
    root.querySelectorAll('[data-ask]').forEach(b => b.onclick = () => openChat(b.dataset.ask));
    root.querySelectorAll('[data-useall]').forEach(b => b.onclick = () => {
      const r = exploreAct(A, 'useall', b.dataset.useall); if (!r) return;
      if (r === 'nofit') { $('fb-door').textContent = '合う鍵を持っていない。'; SND.play('ng'); say([{ t: '合う鍵を持っていない。' }]); return; }
      SND.play('door');
      let t = 'かちり。持っている鍵が、鍵穴に収まった。';
      if (r === 'open') { const p = A.G.puzzles.find(q => q.id === b.dataset.useall); t = (A.G.case ? '鍵が開いた。' : '扉が開いた。') + (p.tier === 'mid' ? A.ST.midIntro : p.tier === 'big' ? A.ST.bigIntro : ''); }
      ev('use', { t }); save(); render(); if (r === 'open') FX.unlock($('stage'));
    });
    root.querySelectorAll('[data-use]').forEach(b => b.onclick = () => {
      const r = exploreAct(A, 'use', b.dataset.use); if (!r) return;
      if (r === 'nofit' || r === 'already' || r === 'held') { $('fb-door').textContent = USE_MSG[r]; SND.play('ng'); say([{ t: USE_MSG[r] }]); return; }
      SND.play('door');
      let t = USE_MSG[r];
      if (r === 'open') { const p = A.G.puzzles.find(q => q.id === b.dataset.use); t = (A.G.case ? '鍵が開いた。' : '扉が開いた。') + (p.tier === 'mid' ? A.ST.midIntro : p.tier === 'big' ? A.ST.bigIntro : ''); }
      ev('use', { t }); save(); render(); if (r === 'open') FX.unlock($('stage'));
      const f = $('fb-door'); if (f) f.textContent = USE_MSG[r];
    });
    // 謎の中の仕掛け
    root.querySelectorAll('[data-bb]').forEach(b => {
      const box = b.parentElement, inp = box.querySelector('.bbin');
      const go = () => { const sec = b.closest('section'), id = sec.id.replace(/^[cb]-/, ''), p = A.G.puzzles.find(q => q.id === id), v = normalize(inp.value), K = ctxOf(A.S.k, A.S.env).K;
        box.querySelector('.bbout').textContent = v && K.ok(v) ? TYPE.bbox.run(p.data, v, K) : 'ひらがなで（濁点・小さい字なし）'; };
      b.onclick = go; inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); go(); } });
    });
    root.querySelectorAll('[data-simon]').forEach(b => b.onclick = () => {
      const g = b.parentElement.querySelector('.simon'); if (!g || g.dataset.busy) return; g.dataset.busy = '1';
      const cells = g.querySelectorAll('span'), ord = g.dataset.order.split(',').map(Number);
      ord.forEach((k, i) => { setTimeout(() => { cells[k].classList.add('lit'); playTones(String(k % 8)); }, 300 + i * 700); setTimeout(() => cells[k].classList.remove('lit'), 300 + i * 700 + 450); });
      setTimeout(() => { delete g.dataset.busy; }, 300 + ord.length * 700);
    });
    root.querySelectorAll('[data-tones]').forEach(b => { b.onclick = () => playTones(b.dataset.tones); if (b.tagName !== 'BUTTON' && b.tagName !== 'button') b.style.cursor = 'pointer'; });
    root.querySelectorAll('[data-flip]').forEach(b => b.onclick = () => {
      const box = b.parentElement.querySelector('.sakasa'); if (!box) return;
      box.dataset.manual = box.dataset.manual === '1' ? '' : '1'; box.classList.toggle('flipped', box.dataset.manual === '1');
      try { if (typeof DeviceOrientationEvent !== 'undefined' && DeviceOrientationEvent.requestPermission) DeviceOrientationEvent.requestPermission().catch(() => {}); } catch (e) { /* 許可が出なくてもボタンで遊べる */ }
    });
    root.querySelectorAll('[data-dial]').forEach(r => r.oninput = () => {
      const box = r.closest('.dialbox'), n = +r.value; box.querySelector('[data-dialroot]').style.setProperty('--rot', `${(-n * 360 / 46).toFixed(3)}deg`); box.querySelector('[data-dialn]').textContent = n;
    });
    const cv = $('bCarve'); if (cv) cv.onclick = () => { // 大きな飾り彫り：画面に重ねて出す（下の説明の大きさは変えない）
      const el = document.createElement('div'); el.className = 'sheet cvbig'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', '飾り彫り'); el.innerHTML = carveBigHtml(A); root.appendChild(el); wrapText(el);
      const shut = () => { el.remove(); cv.focus({ preventScroll: true }); }; el.addEventListener('click', shut); el.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); shut(); } }); el.querySelector('[data-close]').focus({ preventScroll: true });
    };
    const fb = $('bFinal');
    if (fb) { bindLongPress(fb, 900, finalAnswer); bindConfirm(fb, $('in-final'), $('fb-final'), finalAnswer); }
  }
  // 探索で謎を解いたら、その部屋の小箱を自動で開いて見せる（道具を拾うだけの手順にする）
  function openSafeAfterSolve(id) {
    if (A.G.flow !== 'explore' || !A.G.map) return;
    const W = worldOf(A.G, A.ST), rm = W.room[A.S.pos], p = W.at[A.S.pos], sf = rm && rm.furn.find(f => f.role === 'safe');
    if (sf && p && p.id === id) A.S.look[A.S.pos] = sf.j;
  }
  async function answer(id) {
    const S = A.S, inp = $('in-' + id), fbx = $('fb-' + id), v = normalize(inp.value);
    if (!v) { fbx.textContent = ''; inp.focus(); return; }
    const p = A.G.puzzles.find(q => q.id === id);
    if (v === p.answer || (A.G.case && plain(v) === plain(p.answer))) {
      SND.play('ok'); const fxp = p; S.solved[id] = true; S.lastSolved = id; S.justGot = true; ev('solve'); openSafeAfterSolve(id); if (A.G.flow !== 'explore') A.pane = null;
      // 隠し謎のない回（easy・normal）は、大謎の答えで真のクリア
      if (p.tier === 'big' && !A.G.hidden) { S.submitted = v; S.result = 'true'; S.end = Date.now(); record(true); S.metaGot = META.award(S.seed); SND.play('good'); save(); ending(); return; }
      save(); render(); FX.solve(A, fxp, SND, $('stage')); return;
    }
    fbx.className = 'fb';
    // 二重の謎で、盤の言葉までは読めているとき：まちがいではなく、途中だと知らせる（不正解には数えない。いちばん上の段では知らせない）
    if (p.tw && v === p.tw.mid && S.d !== 'master') { fbx.textContent = 'まだ、つづきがありそうだ。'; again(inp); return; }
    // 早とちり：出た言葉を、そのまま答えたとき
    const nr = A.G.case && p.tier === 'small' && mechOf(p).near && mechOf(p).near(p.data); if (nr && v === nr[0]) { fbx.textContent = nr[1]; again(inp); return; }
    S.tries[id] = (S.tries[id] || 0) + 1; save();
    shake(inp); again(inp); SND.play('ng');
    fbx.textContent = 'ちがうようだ。';
    if (S.tries[id] >= 2 && AI.on()) {
      fbx.textContent = 'ちがうようだ。（AIに聞いている…）';
      const t = await AI.wrongHint(p, v, A.ST.title, TYPE[p.typeId] ? TYPE[p.typeId].name : p.title);
      fbx.textContent = t ? 'ちがうようだ。AIのひとこと：' + t : 'ちがうようだ。';
    }
  }
  async function finalAnswer() {
    const S = A.S, inp = $('in-final'), fbx = $('fb-final');
    if (!inp) return;
    const r = judgeFinal(A.G, inp.value);
    if (r === 'EMPTY') { inp.focus(); return; }
    if (r === 'SUB_HINT') { fbx.textContent = 'その言葉は、別の場所で使うのかもしれない。'; return; }
    // 本編の3段目まで：箱の答えを扉に入れたときは「不正解」だけ。物語に小さな違和感を残す
    if (r === 'NOT_YET') {
      S.fails++; save(); fbx.textContent = '不正解。'; shake(inp); again(inp); SND.play('ng');
      say(lines((A.G.case && nearLine(A.G)) || `${A.ST.finalTitle}は、一瞬だけ動きかけて、また止まった。`));
      return;
    }
    if (r === 'WRONG') {
      S.wrong++; save(); fbx.textContent = `${A.ST.finalTitle}は動かない。`; shake(inp); SND.play('ng');
      if (AI.on()) { const t = await AI.react(A.ST.title, '違う答えを入れた'); if (t) fbx.textContent += '　' + t; }
      return;
    }
    // いちばん上の段：偽りの結末は、1回の話に1度だけ。2つ目の途中の答えは、扉がもう一度ふるえるだけにして、次に見る所を言う
    if (r === 'FALSE_END' && A.G.case && A.G.inner && (S.falses || []).length) {
      const v = plain(normalize(inp.value)); S.falses = [...new Set(S.falses.concat(v))]; S.fails++; save(); fbx.textContent = '不正解。'; shake(inp); again(inp); SND.play('ng'); say(lines(falseClue(A.G, v))); return;
    }
    // 隠し謎に気づかず答えたとき：偽りの結末へ（解き直しができる。2026-12-23 本人の決定）
    S.submitted = A.G.case ? plain(normalize(inp.value)) : normalize(inp.value); S.result = r === 'FALSE_END' ? 'bad' : 'true'; S.end = Date.now(); if (r === 'FALSE_END' && A.G.case) S.falses = [...new Set((S.falses || []).concat(S.submitted))];
    if (S.result === 'bad') S.fails++; else { record(true); S.metaGot = META.award(S.seed + (S.memoT ? ':memo' : '')); }
    save(); const won = S.result === 'true', seen = won && store.get(KEY_DAWN, 0); if (won) store.set(KEY_DAWN, 1);
    FX.gate(won, S.submitted, SND, ending, { quick: !!seen, st: (A.ST.art && A.ST.art.share) || A.ST.id, tags: A.G.case ? A.G.puzzles.filter(p => p.tier === 'small').sort((a, b) => a.tag.no - b.tag.no).map(p => p.answer) : [] });
  }
  // 不正解の回数：謎と最後の扉でまちがえた数。表の答えを最後の扉に入れた分（S.fails）は、物語の途中の一歩なので数えない
  // 4段目から上は、偽りの結末になった答えも1回に数える
  function missOf(S) { return (S.wrong || 0) + (A.G && A.G.lv >= 4 ? S.fails || 0 : 0) + Object.values(S.tries || {}).reduce((a, x) => a + x, 0); }
  // まちがえた答えは、次に欄を押したとき全部選んだ状態にする（消さなくても、打てば入れかわる）
  function again(el) { const f = () => el.select && el.select(); if (document.activeElement === el) f(); else el.addEventListener('click', f, { once: true }); }
  function shake(el) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
  function record(cleared) {
    const h = store.get(KEY_HIST, []), d = new Date(), S = A.S;
    h.push({ date: `${d.getMonth() + 1}/${d.getDate()}`, title: A.ST.title, cleared, ms: (S.end || Date.now()) - S.start, hints: hintTotal(), fails: missOf(S), seed: S.seed, mode: S.mode });
    store.set(KEY_HIST, h.slice(-30));
  }

  // ---------- 結末と共有カード ----------
  const HOW = {
    HA: '言葉の題名は、どれも最初の一字で本当のことを言っていた。',
    HK: '紙の隅の、小さな部品の絵。そこに刻まれた字が、順に答えを告げていた。',
    HF: '言葉の題名は、どれも最後の一字で本当のことを言っていた。',
    HG: '言葉の題名は、どれも二つめの字で本当のことを言っていた。',
    HH: '言葉の題名は、どれも三つめの字で本当のことを言っていた。',
    HI: '言葉の題名は、どれも終わりのひとつ前の字で本当のことを言っていた。',
    HU: '題名に一字ずつ混じっていた、書き方のちがう字。誤植ではなかった。',
    HV: '題名の、かぎ括弧の中の一字ずつ。強調ではなく、目印だった。',
    HN: '部屋の飾りの裏の、小さな字。地図の左上から右へたどると、答えになった。',
    HP: '紙の隅の部品の絵と、手帳の目録。ページの順に引くと、答えになった。',
    HQ: '使い終えた道具の裏の字。手に入れた順に並べると、答えになった。',
    HR: '最初の道具を、解き終えた部屋でかざす。浮かんだ字が、解いた順に答えを告げていた。',
    HM: '手帳にはさまっていた穴あきの札。題名に重ねると、穴の向こうに答えがあった。',
    HB: '説明のない「◇」のマスだけが、上から順に答えを告げていた。',
    HC: '飛び飛びのページ番号は、五十音の番号だった。',
    HD: '夜の地図に浮かぶ字は、左上から右へ、答えの形に並んでいた。',
    HEa: 'だれにも使われなかった言葉たち。その頭の字が、ページの若いほうから答えを告げていた。',
    HEd: 'だれにも使われなかった言葉たち。その頭の字が、ページの大きいほうから答えを告げていた。'
  };
  function shareText(good) {
    const S = A.S, ms = (S.end || Date.now()) - S.start;
    const url = !S.memoT && location.origin && location.origin !== 'null' ? location.origin + location.pathname + buildQuery({ seed: S.seed, mode: 'race', n: Math.max(2, S.n), d: S.d, k: S.k, f: S.f, st: S.st || (stages.some(s => s.id === S.storyId) ? S.storyId : ''), env: S.env }) : '';
    const en = S.env && (S.env.device || S.env.earphone) ? `（環境：${ENV_NAME(S.env)}）` : '';
    return `くりかえしの謎解き帖「${A.ST.title}」\n${good ? 'クリア' : '夜は、まだ明けない'}　時間 ${fmt(ms)}　ヒント ${hintTotal()}${['hard', 'master'].includes(S.d) ? `　不正解 ${missOf(S)}回` : ''}\n同じ謎で勝負：種「${S.seed}」（${DIFF_NAME[S.d] || DIFF_NAME.normal}）${S.k ? '（知識あり）' : ''}${S.f ? '（構成：' + FLOW_NAME[S.f] + '）' : ''}${en}${S.memoT ? '\n（特別な設定の回なので、同じ種でも別の謎になる）' : ''}${url ? '\n' + url : ''}`;
  }
  function ending() {
    clearInterval(timer); clearTimeout(nudge); nudge = 0;
    const { S, G, ST } = A, good = S.result === 'true', ms = (S.end || Date.now()) - S.start;
    const txt = shareText(good);
    A.V = null;
    root.innerHTML = `<div class="game endv fadein${good ? ' dawned' : ''}"><header class="bar"><div class="tt"><b>${esc(ST.title)}</b><span class="st">${good ? '真の結末' : '偽りの結末'}</span></div><button id="bMenu">表紙</button></header>
    <main class="stage" id="stage"><section class="pane on" data-pane="end"><div class="end win ${good ? 'good' : 'bad'}"><div class="fit" data-min="0.75"><div class="fitin">
    <h2>${good ? '真の結末' : '偽りの結末'}</h2><p class="tag">${good ? 'クリア' : '夜は、まだ明けない'}</p>
    <div class="story">${(good ? ST.good.filter(t => G.hidden || !t.includes('{{false}}')) : G.case ? falseLines(G, S.submitted) : ST.bad).map(t => `<p>${esc(fill(t, G, S.submitted))}</p>`).join('')}${good && S.ai && S.ai.outro ? S.ai.outro.map(t => `<p>${esc(t)}</p>`).join('') : ''}${good && memoLine(memo()) ? `<p>${esc(memoLine(memo()))}</p>` : ''}</div>
    ${good && S.metaGot ? `<p class="small">物語を1つ解くたびに、文字が1つ残る。今回は「${esc(S.metaGot)}」。そろうと、表紙で「周回の謎」になる。</p>` : ''}
    ${good ? `<div class="stats"><div><small>時間</small><b>${fmt(ms)}</b></div><div><small>ヒント</small><b>${hintTotal()}回</b></div>${G.hidden ? `<div><small>不正解</small><b>${missOf(S)}回</b></div>` : ''}<div><small>種</small><b>${esc(S.seed)}</b></div></div>
    ${G.hidden ? `<p class="small">隠されていたしかけ：${esc(G.how || HOW[G.H === 'HE' ? (G.heDir === 'desc' ? 'HEd' : 'HEa') : G.H])}</p>` : ''}` : '<p class="small">まだ、間に合う。</p>'}
    <div class="sharecard"><button id="bCopy">共有の文をコピー</button><span class="small" id="copyMsg"></span><details class="tblmore"><summary>文を見る</summary><pre id="shareTxt">${esc(txt)}</pre></details></div>
    </div></div></div></section></main>
    <footer class="dock"><div class="cmds">${good ? '' : '<button class="cmd pri" id="bRetry">解き直す</button>'}<button class="cmd${good ? ' pri' : ''}" id="bNew2">新しいゲーム</button></div></footer></div>`;
    $('bMenu').onclick = cover;
    $('bNew2').onclick = () => pickStart(S.d, d => { if (!good) record(false); beginSoon({ seed: newSeedString(), auto: true, mode: S.mode, n: S.n, p: S.p, d, k: S.k, f: S.f, env: S.mode === 'solo' ? { ...S.env, sense: envNow().sense } : S.env }); });
    $('bCopy').onclick = async () => { try { await navigator.clipboard.writeText(txt); $('copyMsg').textContent = 'コピーした。'; } catch (e) { $('copyMsg').textContent = 'コピーできなかった。「文を見る」から写してほしい。'; } };
    if ($('bRetry')) $('bRetry').onclick = () => { S.result = null; S.end = 0; S.view = 'page'; A.msg = null; save(); render(); };
    wrapText(root); fitAll();
  }

  // ---------- 人物との会話（Claude）。渡すのは、いま解いていない謎のヒント1・2だけ（答えは渡さない） ----------
  function openChat(pos) {
    const { S, G, ST } = A, ar = worldOf(G, ST).area[+pos]; if (!ar || !ar.npc) return;
    const name = ar.npc.name, log = ((S.chat || (S.chat = {}))[pos] || (S.chat[pos] = []));
    const hints = G.puzzles.filter(p => !S.solved[p.id] && p.tier !== 'big' && isOpen(S, p)).slice(0, 6).map(p => ({ title: titleOf(G, p), text: (p.hints || []).slice(0, Math.min(2, A.hintMax())) }));
    const el = document.createElement('div'); el.className = 'sheet'; el.id = 'sh-chat'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', name + 'と話す');
    el.innerHTML = `<div class="win sheetwin"><header><h2></h2><button class="close" data-close aria-label="閉じる">✕</button></header><div class="chatlog" id="chatLog" aria-live="polite"></div><form class="chatform"><input maxlength="120" autocomplete="off" placeholder="気になることを聞く" aria-label="話す内容"><button class="pri">話す</button></form></div>`;
    el.querySelector('h2').textContent = name;
    root.appendChild(el);
    const box = el.querySelector('#chatLog'), form = el.querySelector('form'), input = form.querySelector('input'), btn = form.querySelector('button'), ac = new AbortController();
    const add = (who, text) => { const p = document.createElement('p'); p.className = who; p.textContent = text; box.appendChild(p); box.scrollTop = box.scrollHeight; return p; };
    add('note', '何か、知っているかもしれない。');
    log.forEach(m => add(m.role === 'user' ? 'me' : 'you', m.content));
    const close = () => { ac.abort(); el.remove(); };
    el.addEventListener('click', e => { if (e.target === el || e.target.closest('[data-close]')) close(); });
    el.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') close(); });
    form.onsubmit = async e => {
      e.preventDefault(); const q = input.value.trim(); if (!q || btn.disabled) return;
      input.value = ''; btn.disabled = true; add('me', q); const out = add('you', '……');
      try {
        const r = await talk({ stage: ST.title, npc: name, place: ar.name || name, intro: S.ai ? S.ai.intro.join('') : '', hints, history: log.concat({ role: 'user', content: q }), signal: ac.signal, onText: t => { out.textContent = t; box.scrollTop = box.scrollHeight; } });
        out.textContent = r; log.push({ role: 'user', content: q }, { role: 'assistant', content: r }); log.splice(0, log.length - 20); if (A.S === S) save();
      } catch (err) { out.className = 'note'; out.textContent = err && err.code === 'rate_limited' ? '混み合っている。少し待ってから話しかけよう。' : err && err.code === 'not_granted' ? 'いまは、話せないようだ。' : 'うまく聞き取れなかったようだ。'; }
      btn.disabled = false; input.focus();
    };
    input.focus();
  }

  // 謎の中で鳴らす音（ド〜高いド。L/R が付いていれば左右に振る）。ボタンを押したときだけ鳴る
  let toneAC = null;
  function playTones(spec) {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    toneAC = toneAC || new C(); if (toneAC.state === 'suspended') toneAC.resume();
    const MIDI = [60, 62, 64, 65, 67, 69, 71, 72]; let t = toneAC.currentTime + 0.1;
    spec.split(',').forEach(x => {
      const i = parseInt(x, 10), side = x.slice(-1), o = toneAC.createOscillator(), g = toneAC.createGain();
      o.type = 'triangle'; o.frequency.value = 440 * Math.pow(2, (MIDI[i] - 69) / 12); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.25, t + 0.02); g.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
      let node = g; if ((side === 'L' || side === 'R') && toneAC.createStereoPanner) { const p = toneAC.createStereoPanner(); p.pan.value = side === 'L' ? -1 : 1; g.connect(p); node = p; }
      o.connect(g); node.connect(toneAC.destination); o.start(t); o.stop(t + 0.55); t += 0.6;
    });
  }
  // 音の設定（効果音とBGMは別々に。最初はどちらも消音）
  // 印は絵で描く（文字の♪に斜線を重ねると、書体しだいで崩れる）。音が出るときは波、消えているときは×
  const sndIcon = () => { const c = SND.cfg(), on = c.se || c.bgm; return `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" data-on="${on ? 1 : 0}"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="${on ? 'M15.2 9.2a4 4 0 0 1 0 5.6M17.8 6.6a7.6 7.6 0 0 1 0 10.8' : 'M15.5 9.5l5 5M20.5 9.5l-5 5'}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`; };
  function sndHtml() {
    const c = SND.cfg();
    return `<details class="snd"><summary aria-label="音の設定">${sndIcon()}</summary><div class="sndpop win">
      <label class="chk"><input type="checkbox" id="sSe"${c.se ? ' checked' : ''}> 効果音</label>
      <label class="chk"><input type="checkbox" id="sBgm"${c.bgm ? ' checked' : ''}> BGM</label>
      <label class="small">音量<input type="range" id="sVol" min="0" max="1" step="0.05" value="${c.vol}"></label></div></details>`;
  }
  function bindSnd() {
    if (!$('sSe')) return;
    const mark = () => { document.querySelector('.snd summary').innerHTML = sndIcon(); };
    $('sSe').onchange = e => { SND.set({ se: e.target.checked }); SND.play('ok'); mark(); };
    $('sBgm').onchange = e => { SND.set({ bgm: e.target.checked }); mark(); if (e.target.checked) SND.scene(A.ST); };
    $('sVol').oninput = e => SND.set({ vol: +e.target.value });
  }
  // 周回の謎（表紙に出す）
  function metaHtml() {
    const m = META.state(), got = META.letters(m), L = META.len(m);
    // まだ1文字も持っていないときは何も出さない（偽の結末や周回の謎があることを先に知らせない）
    if (!got.length && !m.solved) return '';
    return `<div class="metabox win"><b>周回の謎${m.round > 1 ? '（' + m.round + 'つめ）' : ''}</b>
      <div class="tiles">${got.map(c => `<span class="tile">${esc(c)}</span>`).join('')}${Array(L - got.length).fill('<span class="tile blank">？</span>').join('')}</div>
      ${META.canTry(m) ? `${got.length === L ? `<p class="small">【${esc(META.tag(m))}】</p>` : '<p class="small">あと1文字。もう解けるかもしれない。</p>'}<div class="ans"><input id="inMeta" autocomplete="off" placeholder="並べ替えた言葉"><button class="hold" id="bMeta"><span>答える</span></button></div><p class="small" id="metaMsg"></p>` : `<p class="small">あと${L - got.length}文字。</p>`}
    </div>`;
  }
  // いちばん手前に開いている物を1つ閉じる（Esc と、スマホの「戻る」で使う）
  function closeTop() {
    const sp = root.querySelector('details.snd[open]'); if (sp) { sp.open = false; return true; }
    const sh = [...root.querySelectorAll('.sheet:not([hidden])')].pop(); if (sh) { const c = sh.querySelector('[data-close]'); if (c) c.click(); else sh.hidden = true; return true; }
    const hp = root.querySelector('.pane.on .hpop [data-hintclose]'); if (hp) { hp.click(); return true; }
    if ($('pauseOv')) { $('pauseOv').click(); return true; }
    if (A.S && A.S.view === 'book' && $('bBook')) { $('bBook').click(); return true; }
    return false;
  }
  // 「戻る」でいきなりページを離れないよう、履歴を1つ足しておく
  let guarded = false;
  // 「戻る」を続けて押す謎（消された黒板）が開いたら、戻る先を先に積んでおく。続けて押しても、ページの外へ出ない
  let deep = 0; document.addEventListener('click', () => setTimeout(() => { if (deep || !pastOpen(root)) return; guardBack(); try { while (deep < 9) { history.pushState(null, ''); deep++; } } catch (e) { /* 埋め込み表示では足せないことがある */ } }, 350));
  function guardBack() { if (guarded) return; try { history.pushState(null, ''); guarded = true; } catch (e) { /* 埋め込み表示では足せないことがある */ } }
  // キーボード：矢印でボタンの間を動く（コマンド窓・地図・家具・持ち物・表紙のメニュー）。何も選んでいないときは ◀▶ で札を切り替え、Enter で文を送る
  function moveFocus(grp, from, key) {
    const bs = [...grp.querySelectorAll('button:not([disabled]),[role=tab]')].filter(b => b.offsetParent !== null || !b.getClientRects);
    const r0 = from.getBoundingClientRect(), cx = r0.left + r0.width / 2, cy = r0.top + r0.height / 2;
    const dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[key];
    let best = null, bd = Infinity;
    bs.forEach(b => {
      if (b === from) return;
      const r = b.getBoundingClientRect(), dx = r.left + r.width / 2 - cx, dy = r.top + r.height / 2 - cy;
      const along = dx * dir[0] + dy * dir[1]; if (along <= 2) return;
      const d = along + 2 * Math.abs(dx * dir[1] + dy * dir[0]); if (d < bd) { bd = d; best = b; }
    });
    if (!best && bs.length) { const i = bs.indexOf(from); best = bs[(i + (dir[0] + dir[1] > 0 ? 1 : -1) + bs.length) % bs.length]; }
    if (best) best.focus();
  }
  if (typeof window !== 'undefined' && !window.__nazoKeys) {
    window.__nazoKeys = true;
    document.addEventListener('keydown', e => {
      const t = e.target, tag = (t && t.tagName) || '';
      // Esc：開いている物を1つ閉じる。何も開いていなければ一時停止（入力中は、入力をやめるだけ）
      if (e.key === 'Escape') { if (closeTop()) return; if (/INPUT|TEXTAREA/.test(tag)) t.blur(); else if ($('bPause')) $('bPause').click(); return; }
      if (/INPUT|SELECT|TEXTAREA/.test(tag)) return;
      if (e.key.startsWith('Arrow')) {
        const grp = t.closest && t.closest('.cmds,.room,.board,.items,.menu,.tabs,.door-act');
        if (grp) { e.preventDefault(); moveFocus(grp, t, e.key); return; }
        if (root.querySelector('.game') && (e.key === 'ArrowLeft' || e.key === 'ArrowRight') && (t === document.body || !t.closest('.fit'))) { e.preventDefault(); step(e.key === 'ArrowLeft' ? -1 : 1); }
        return;
      }
      if ((e.key === 'Enter' || e.key === ' ') && (t === document.body || t.id === 'msgwin') && $('msgwin')) { e.preventDefault(); msgAdvance(false); }
    });
    // 小さな窓（音の設定）は、外を押せば閉じる。そのときの押しは、下のボタンには伝えない
    let eat = 0;
    document.addEventListener('pointerdown', e => { const sp = root.querySelector('details.snd[open]'); eat = 0; if (sp && !sp.contains(e.target)) { sp.open = false; eat = Date.now(); e.preventDefault(); e.stopPropagation(); } }, true);
    document.addEventListener('click', e => { if (eat && Date.now() - eat < 700) { e.preventDefault(); e.stopPropagation(); } eat = 0; }, true);
    // スマホの「戻る」：開いている物を閉じる → 表紙へ → ページを離れる、の順
    window.addEventListener('popstate', () => { if (deep) { deep--; if (!root.querySelector('.game,.endv,.opening')) { const n = deep; deep = 0; history.go(-n - 1); return; } } else guarded = false; if (pastBack(root) || closeTop()) { guardBack(); return; } if (root.querySelector('.game,.endv,.opening')) cover(); });
    window.addEventListener('resize', refit);
    root.addEventListener('toggle', refit, true);
    root.addEventListener('change', e => { if (e.target.closest && e.target.closest('.fit')) refit(); });
    // 答えの下の一言（.fb）が出たり消えたりしたら、盤の大きさを合わせ直す
    if (typeof MutationObserver !== 'undefined') new MutationObserver(ms => { if (ms.some(m => m.target.nodeType === 1 && m.target.classList.contains('fb'))) refit(); }).observe(root, { childList: true, subtree: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(refit);
  }
  // スマホを逆さにすると、逆さ文字の枠も回る（センサーが使えない端末は「画面を回す」ボタンで代わりにできる）
  if (typeof window !== 'undefined' && !window.__nazoTilt) {
    window.__nazoTilt = true;
    window.addEventListener('deviceorientation', e => { const up = Math.abs(e.beta || 0) > 135; document.querySelectorAll('.sakasa').forEach(x => x.classList.toggle('flipped', up || x.dataset.manual === '1')); });
  }
  A.memoOpen = () => memoOpen(memo());
  // ---------- 起動 ----------
  const P0 = parseParams(location.search);
  const hot = window.claude?.hot?.data;
  if (hot && hot.seed) { A.S = hot; load(); }
  else if (P0.seed) {
    // 共有された URL から初めて来た人：種とむずかしさは URL のまま、ヒントの数だけは選んでから始める
    const sv = savedOk(store.get(KEY_SAVE, null));
    if (P0.debug || P0.plan || (sv && sv.seed === P0.seed)) begin(P0, false); else { cover(); pickStart(P0.d, () => beginSoon(P0), true); }
  }
  else cover();
  void createRng; void ORDER;
  if (P0.debug) window.__nazo = Object.assign(A, { render, applyPanes }); // 画面の確かめ用（URL に debug=1 のときだけ出す）
  return A;
}
