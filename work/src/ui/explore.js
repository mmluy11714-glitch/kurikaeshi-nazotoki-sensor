// 探索の構成：すごろく形式の地図を道に沿って歩き、部屋を調べ、拾った道具で扉を開ける（戦闘・レベル・サイコロはなし）
// 流れ：地図を進む → 部屋に入る → 家具を調べる（謎・小箱・ほかの物）
import { createRng } from '../core/prng.js';
import { NUDGE } from '../core/engine.js';
import { titleOf, cardHtml, finalHtml, lines, openingLines } from './board.js';
import { artHtml, npcHtml, npcStandHtml, backHtml, hasBackdrop } from './scene.js';
import { sceneOf, sceneHtml, tinted, timeOf } from './scenes.js';
import { slipsAt } from '../cases/twist.js';
import { roomLines, afterLines, openedHtml, placeOf, sheetsAt, marksAt, teethOf } from '../cases/index.js';

const FURN = [
  { k: 'drawer', name: '机の引き出し', ic: '🗄️', art: 'drawer', floor: true }, { k: 'frame', name: '壁の額縁', ic: '🖼️', art: 'portrait' }, { k: 'shelf', name: '本棚', ic: '📚', art: 'bookshelf', floor: true },
  { k: 'clock', name: '柱時計', ic: '🕰️', art: 'clock', floor: true }, { k: 'plant', name: '植木鉢', ic: '🪴', art: 'plant', floor: true }, { k: 'mirror', name: '鏡', ic: '🪞', art: 'mirror' },
  { k: 'bear', name: 'ぬいぐるみ', ic: '🧸', art: 'teddy', floor: true }, { k: 'poster', name: 'ポスター', ic: '📜', art: 'poster' }, { k: 'lamp', name: 'ランプ', ic: '🪔', art: 'lamp', floor: true }, { k: 'window', name: '窓', ic: '🪟', art: 'window' }
];
const SAFE = { k: 'safe', name: '鍵つきの小箱', ic: '🔒', art: 'safe', floor: true };
// 場所の背景：場所に bg があればそれ、無ければ舞台の art.bg
// 人のいる場所で、手前の物の絵を出さない所：部屋の中に建物や扉がまるごと立つ・同じ物が人物と並んで2つになる・背景にもう描いてある
const NO_PROP = new Set(['museum.entrance', 'onsen.entrance', 'aquarium.ticketgate', 'study.door', 'mansion.door', 'library.entrance', 'cafe.doorbell', 'cafe.menuboard', 'mansion.piano', 'library.mapshelf', 'school.rooftop', 'school.gym', 'ship.bookshelf', 'onsen.kitchen', 'shotengai.tofu']);
// 右に立つ人が外を向いている絵は、左右を返して画面の内側を向かせる
const FLIP = new Set('aquarium.jellyfish aquarium.shop atelier.paints atelier.weathervane cafe.counterseat library.shelves library.counter library.storycorner library.ladder lighthouse.bakery mansion.plant mansion.stove museum.dinosaur museum.oldclock museum.instrument museum.specimen museum.mineral museum.gallery museum.planet onsen.annex park.stall park.coaster school.sciencelab ship.bookshelf ship.telescope ship.gears space.dome space.deck station.wagon'.split(' '));
const flip = (ST, ar) => FLIP.has(ST.id + '.' + ar.art) ? ' flip' : '';
const noProp = (ST, ar) => !!sceneOf(ST, ar) || NO_PROP.has(ST.id + '.' + ar.art);
// 夜の背景：人物も少し暗く、青みを足す（昼の明るさのまま浮いて見えるため）
const DARK = new Set(['park', 'shotengai.square', 'shotengai.', 'aquarium.deep', 'aquarium.']);
const dim = (ST, ar) => timeOf(ST).t === 'night' || DARK.has(ST.id) || DARK.has(ST.id + '.' + (ar.bg || ''));
// 場所の背景：描き込みの1枚絵（scenes.js）があればそれ、無ければ部屋の背景
const backOf = (ST, ar, night) => { const sc = sceneOf(ST, ar, night); return sc ? sceneHtml(sc) : tinted(ST, night, backHtml(ST, bgOf(ST, ar), night)); };
const bgOf = (ST, ar) => (ar && ar.bg) || (ST.art && ST.art.bg) || '';
// 地図・部屋の印：❗＝いま挑める謎（開いている、または鍵がそろっている）、🔒＝まだ開けられない、✓＝解いた。行く前の場所にも同じ印を出す
const ready = (S, p) => isOpen(S, p) || p.lock.every(id => haveItem(S, id));
// 用がすんだ場所：解いた謎と、見に行った箱（答えを入れる所の無い箱）
const done = (S, p) => !!S.solved[p.id] || !!(p.noans && S.read && S.read[p.id]);
// 小箱は開いたのに、中の道具をまだ拾っていない場所（地図が ✓ だけだと、取り忘れに気づけない）
const left = (S, p, W) => !!(p && S.solved[p.id] && W.items[p.id] && !haveItem(S, p.id));
const markOf = (S, p, W) => !p || (p.noans && done(S, p)) ? '' : left(S, p, W) ? '<i class="mk get" aria-hidden="true">✦</i>' : done(S, p) ? '<i class="mk ok" aria-hidden="true">✓</i>' : !ready(S, p) ? '<i class="mk lk" aria-hidden="true">🔒</i>' : '<i class="mk q" aria-hidden="true">!</i>';
// 季節・時間が切り替わる舞台：解いた割合が shift.at を超えたら、地図と背景（map・bg）を shift.to の舞台のものにする。場所・家具・人物の絵は元のまま
// shift は1つの物（{to,at,line,night?}）でも、順に切り替わる配列でもよい（例：雨→夕方→朝）
const stepsOf = ST => { const sh = ST && ST.shift; return !sh ? [] : Array.isArray(sh) ? sh : [sh]; };
export function shiftCount(A) {
  const st = stepsOf(A.ST); if (!st.length || !A.G) return 0;
  const n = A.G.puzzles.filter(p => A.S.solved[p.id]).length; let r = 0;
  st.forEach((x, i) => { if (n > 0 && n >= Math.ceil(A.G.puzzles.length * x.at)) r = i + 1; });
  return r;
}
export function shiftOn(A) { const r = shiftCount(A); return r ? stepsOf(A.ST)[r - 1] : null; }
export function stOf(A) {
  const sh = shiftOn(A); if (!sh) return A.ST;
  return { ...A.ST, art: { ...A.ST.art, dir: 'assets/art/' + sh.to, share: A.ST.art.share || A.ST.id } };
}
// 移動したときの「部屋の名前カード」
export function arriveHtml(A, i) {
  const { G, esc } = A, ST = stOf(A), W = worldOf(G, A.ST), ar = W.area[i];
  return `<div class="arrive" id="arrive" role="status" aria-live="polite"><div class="arrcard win"><div class="arrart">${backOf(ST, ar, A.S.night)}${sceneOf(ST, ar) ? '' : artHtml(ST, ar.art, ar.icon)}</div><small>${esc(ST.mapName || '地図')}</small><b>${esc(ar.name)}</b></div></div>`;
}
const FLAVOR = ['ほこりをかぶっている。誰かが長いあいだ触っていないようだ。', 'ここには何もない。', 'かすかに、甘いにおいがする。', '動かしてみたが、何も起きなかった。', '古いが、きちんと手入れされている。'];
const ROOMS = ['wide', 'tall', 'corner']; // 部屋の型：家具の並べ方だけ変える

// 道具・エリア・部屋の割り当て（種で決まる。保存しなくても毎回同じになる）
export function worldOf(G, ST) {
  if (G._world && G._world.st === ST.id) return G._world;
  const R = createRng(G.seed + ':world');
  const sm = G.puzzles.filter(p => p.tier === 'small'), md = G.puzzles.filter(p => p.tier === 'mid');
  const items = {};
  R.shuffle(ST.items).slice(0, sm.length).forEach((it, i) => { items[sm[i].id] = it; });
  const bigs = R.shuffle(ST.bigItems).concat(ST.items.slice().reverse());
  md.forEach((p, i) => { items[p.id] = bigs[i]; });
  const areas = R.shuffle(ST.areas);
  // 本編：謎の部屋は場所が決まっている。人物のマスには、残った場所を置く
  const rest = G.case ? areas.filter(a => !G.usedArt.has(a.art)) : areas;
  let ri = 0;
  const area = G.map.cells.map((c, i) => {
    if (c.kind === 'start') return ST.start;
    if (!G.case) return areas[(i - 1) % areas.length];
    const p = c.pid && G.puzzles.find(q => q.id === c.pid);
    if (p) { const a = placeOf(G, ST.areas.find(x => x.art === p.room.art)); return p.room.desc ? { ...a, desc: p.room.desc } : a; } // 謎に合わせた場所の説明（舞台ファイルの desc）
    return placeOf(G, rest[ri++ % rest.length]);
  });
  // 背景に字を書く場所は、描き込みの1枚絵がある所にする
  (G.farAll || []).filter(p => p.typeId === 'case_spots' && !sceneOf(ST, area[p.far])).forEach(p => { const j = G.map.cells.findIndex((c, i) => i && c.kind !== 'puzzle' && sceneOf(ST, area[i])); if (j > 0) [area[j], area[p.far]] = [area[p.far], area[j]]; });
  // 鍵の名前は、開く扉の部屋の名前にする（小さな扉の鍵→その部屋。残りは大きな扉の合鍵）
  const roomOf = pid => { const c = G.map.cells.find(x => x.pid === pid); return c && area[c.i] ? area[c.i].name : '奥'; };
  const big = G.puzzles.find(p => p.tier === 'big');
  [...sm, ...md].forEach(p => {
    if (!items[p.id]) return;
    const d = sm.find(q => q.lock && q.lock.includes(p.id));
    const to = d ? roomOf(d.id) : p.tier === 'mid' ? roomOf(big.id) : md[0] ? roomOf(md[0].id) : '奥';
    const t = d || G.puzzles.find(q => q.lock && q.lock.includes(p.id));
    items[p.id] = { ...items[p.id], name: `${to}の鍵`, mark: '🔑', to, set: t ? t.lock.slice() : [p.id] };
  });
  const at = {}; const room = {};
  G.map.cells.forEach(c => {
    if (!c.pid) return;
    const p = G.puzzles.find(q => q.id === c.pid); at[c.i] = p;
    const f = R.shuffle(ST.furn || FURN).slice(0, 3); // 部屋だけの舞台は、場所の中の「上の段・引き出し・裏側…」を調べる
    // 押しても何も起きない飾りの家具は置かない（謎の家具と、道具の入った小箱だけ）。隠し謎HNの字が彫ってある物だけは例外
    const list = [G.case ? { k: 'thing', name: p.room.thing, ic: area[c.i].icon, art: area[c.i].art, area: true, floor: true, role: 'puzzle' } : { ...f[0], role: 'puzzle' }];
    if (p.tier !== 'big') list.push({ ...SAFE, role: 'safe' });
    if (G.H === 'HN' && G.map.night && G.map.night[c.i]) list.push({ ...f[2], role: 'flavor' });
    room[c.i] = { type: R.pick(ROOMS), furn: R.shuffle(list).map((x, j) => ({ ...x, j, text: R.pick(FLAVOR) })) };
  });
  // 隠し謎HN：部屋の飾りのひとつに、字が彫ってある（読む順は、地図の左上から右へ）
  if (G.H === 'HN' && G.map.night) G.map.cells.forEach(c => { const ch = G.map.night[c.i], rm = room[c.i]; if (!ch || !rm) return; const f = rm.furn.find(x => x.role === 'flavor'); if (f) f.text += ` 裏に、小さく「${ch}」と彫ってある。`; });
  const adj = {}; G.map.cells.forEach(c => { adj[c.i] = []; });
  (G.map.edges || []).forEach(([a, b]) => { adj[a].push(b); adj[b].push(a); });
  const w = { st: ST.id, items, area, at, room, adj };
  Object.defineProperty(G, '_world', { value: w, configurable: true, enumerable: false });
  return w;
}
export function initExplore(S) {
  if (S.pos == null) { S.pos = 0; S.seen = [0]; S.used = {}; S.talk = {}; S.sel = null; }
  S.taken = S.taken || {}; S.look = S.look || {}; S.night = !!S.night;
}
export const isOpen = (S, p) => !p.lock || p.lock.every(id => (S.used[p.id] || []).includes(id));
export const haveItem = (S, id) => !!(S.taken && S.taken[id]);
// 鍵穴が2つ以上ある場所の鍵は、手に入れた順に（1/3）とつける（同じ名前の鍵が並んで、重複に見えたため）
export const keyNo = (S, it, id) => Object.keys(S.taken || {}).filter(x => S.taken[x] && it.set.includes(x)).indexOf(id) + 1;
// まだ拾っていない鍵の名前：拾うと何本目になるかを、先に言う
export const nextName = (S, it) => it.name + (it.set && it.set.length > 1 ? `（${it.set.filter(q => haveItem(S, q)).length + 1}/${it.set.length}）` : '');
export const keyName = (S, it, id) => it.name + (it.set && it.set.length > 1 && haveItem(S, id) ? `（${keyNo(S, it, id)}/${it.set.length}）` : '');
// まだ開いていない扉に差したままの道具は、ほかの扉では使えない（開けば手元に戻る。「抜く」でも戻せる）
const heldBy = (G, S, id) => G.puzzles.find(p => p.lock && !isOpen(S, p) && ((S.used || {})[p.id] || []).includes(id));

export function exploreVisible(G, S) {
  const c = G.map.cells[S.pos]; if (!c || !c.pid) return [];
  const p = G.puzzles.find(q => q.id === c.pid);
  return !S.solved[p.id] && isOpen(S, p) ? [p] : [];
}
// コマンド窓（ちず・へや・どうぐ・手帳・こたえ）。人と話すには、場所にいる人の絵を押す
function cmdHtml(A, canTalk, nInv, solvedN, mapCmd) {
  return `<div class="cmds five">
    <button class="cmd" data-pane="map">${mapCmd === 'へや' ? '見取り図' : mapCmd || 'ちず'}</button>
    <button class="cmd" data-cmd="look">へや</button>
    <button class="cmd" data-cmd="items">どうぐ<small>${nInv}</small></button>
    <button class="cmd" id="bBook">手帳<small>${solvedN}</small></button>
    <button class="cmd" data-pane="final">こたえ</button></div>`;
}
// 道に沿った道のり（行った場所のどこへでも、1回押せば道どおりに歩く）
// 本編の回では、鍵のかかった部屋は通りぬけられない（先の道も見えない）。鍵は、かならず手前の部屋で手に入る（makeMap の並べ方）
const shut = (G, S, W, i) => !!G.case && !!W.at[i] && !isOpen(S, W.at[i]);
function route(W, from, to, stop = () => false) {
  const prev = { [from]: -1 }, q = [from];
  while (q.length) { const x = q.shift(); if (x !== from && stop(x)) continue; for (const y of W.adj[x]) if (prev[y] === undefined) { prev[y] = x; q.push(y); } }
  if (prev[to] === undefined) return null;
  const path = []; for (let x = to; x !== from; x = prev[x]) path.unshift(x);
  return path;
}

// 画面は4つの面（地図・いる場所・持ち物・答え）。スマホでは1面ずつ、PCの横長画面では並べる
export function exploreHtml(A) {
  const { G, S, esc } = A, ST = stOf(A), W = worldOf(G, A.ST);
  const cells = G.map.cells;
  const solvedN = G.puzzles.filter(p => S.solved[p.id]).length;
  const seen = new Set(S.seen || [0]);
  const near = new Set([...seen].filter(i => !shut(G, S, W, i)).flatMap(i => W.adj[i]));
  const coop = A.P.mode === 'coop', np = coop ? A.P.n : 1, me = (A.P.p || 1) - 1;
  const ann = ST.announceLines[solvedN % ST.announceLines.length];
  // ---- 地図 ----
  const nt = (S.night && G.H === 'HD' && G.map.night) || {};
  let map = `<div class="mapwrap${S.night ? ' night' : ''}${ST.kind === 'room' ? ' roomstage' : ''}">${tinted(ST, S.night, backHtml(ST, bgOf(ST, null), S.night, 'map'))}<div class="maphead"><b>${esc(ST.mapName || '地図')}</b><span class="announce" role="status"><b>${esc(ST.announce)}</b> ${esc(ann)}</span>${!G.case || (G.C.night) ? `<button class="quiet daynight" data-night aria-pressed="${S.night}">${S.night ? '🌙 夜' : '☀ 昼'}</button>` : ''}</div>`;
  map += `<div class="fit"><div class="fitin"><div class="map board" style="grid-template-columns:repeat(${G.map.W * 2 - 1},auto)" aria-label="地図">`;
  const cellAt = {}; cells.forEach(c => { cellAt[c.r + ',' + c.c] = c; });
  const vis = i => seen.has(i) || near.has(i);
  // 本編：見えている地図に「!」が1つも無いときは、まだ行っていない場所に「？」を付ける（次にどこへ行くか分からなくなるため）
  const noQ = !!G.case && !cells.some(c => vis(c.i) && W.at[c.i] && !done(S, W.at[c.i]) && ready(S, W.at[c.i]));
  const edge = (a, b) => a && b && W.adj[a.i].includes(b.i) && vis(a.i) && vis(b.i);
  for (let R2 = 0; R2 < G.map.H * 2 - 1; R2++) for (let C2 = 0; C2 < G.map.W * 2 - 1; C2++) {
    const r = R2 >> 1, c = C2 >> 1;
    if (R2 % 2 && C2 % 2) { map += '<span class="road x"></span>'; continue; }
    if (R2 % 2) { map += `<span class="road v${edge(cellAt[r + ',' + c], cellAt[(r + 1) + ',' + c]) ? ' on' : ''}"></span>`; continue; }
    if (C2 % 2) { map += `<span class="road h${edge(cellAt[r + ',' + c], cellAt[r + ',' + (c + 1)]) ? ' on' : ''}"></span>`; continue; }
    const x = cellAt[r + ',' + c];
    if (!x || !vis(x.i)) { map += '<span class="tileM void"></span>'; continue; }
    const p = W.at[x.i], ar = W.area[x.i], known = seen.has(x.i);
    const state = (x.i === S.pos ? ' here' : '') + (p && done(S, p) ? ' done' : p && !ready(S, p) ? ' lock' : p ? ' quest' : '') + (A.arrive && A.arrive.i === x.i ? ' dest' : '');
    const kind = x.kind === 'npc' ? ' npcM' : x.kind === 'start' ? ' startM' : '';
    const glyph = nt[x.i] ? `<span class="nightch" aria-hidden="false">${esc(nt[x.i])}</span>` : '';
    // 行ける先（まだ行っていない場所）も名前を出す。謎のある場所には ❗、解いたら ✓
    const st = p ? (left(S, p, W) ? '・道具が残っている' : done(S, p) ? (p.noans ? '' : '・解いた') : !ready(S, p) ? '・鍵がかかっている' : isOpen(S, p) ? '・謎がある' : '・鍵を開けられる') : '';
    map += `<button class="tileM${G.case && G.C.lights && p && S.solved[p.id] ? ' lit' : ''}${state}${kind}${known ? '' : ' fog'}" data-go="${x.i}" aria-label="${esc(ar.name)}${known ? '' : '（まだ行っていない）'}${st}${x.i === S.pos ? '（いまここ）' : ''}"${x.i === S.pos ? ' aria-current="location"' : ''}><span class="ic">${artHtml(ST, ar.art, ar.icon)}</span><span class="nm">${esc(ar.name).replace(/(?<=レコード)プレーヤー/, "<wbr>プレーヤー")}</span>${noQ && !known && !p ? '<i class="mk go" aria-hidden="true">？</i>' : markOf(S, p, W)}${x.i === S.pos ? '<span class="me" aria-hidden="true">いまここ</span>' : ''}${glyph}</button>`;
  }
  map += '</div></div></div></div>';
  // ---- いる場所 ----
  const here = cells[S.pos], ar = W.area[S.pos], p = W.at[S.pos];
  let hereH = `<div class="place"><span class="ic">${artHtml(ST, ar.art, ar.icon)}</span><h3>${esc(ar.name)}</h3>${markOf(S, p, W)}</div>`;
  let canTalk = false;
  if (here.kind !== 'puzzle') {
    canTalk = true;
    const npc = ar.npc || {};
    hereH += `<div class="scenebox fit"><div class="fitin"><div class="sprite${dim(ST, ar) ? ' dim' : ''}" data-around="1">${backOf(ST, ar, S.night).replace('</span></span>', `${marksAt(A, S.pos)}</span></span>`)}${noProp(ST, ar) || (ar.bg && !hasBackdrop(ar.bg)) ? '' : `<span class="bgart">${artHtml(ST, ar.art, ar.icon)}</span>`}<button type="button" class="who${['cat', 'mocha'].includes(npc.art) ? ' low' : ''}${flip(ST, ar)}" data-cmd="talk" aria-label="${esc(npc.name || '人')}に話しかける">${npcStandHtml(ST, npc, !(S.talk && S.talk[S.pos]))}</button></div>${G.case && !noProp(ST, ar) && ar.bg && !hasBackdrop(ar.bg) ? `<span class="placeart">${artHtml(ST, ar.art, ar.icon)}</span>` : ''}<p class="desc">${esc(ar.desc)}</p>${slipsAt(G, [S.pos], esc)}${sheetsAt(G, [S.pos])}</div></div>`;
    if (here.kind === 'start') hereH += `<div class="row"><button type="button" class="wide" data-pane="final">${esc(ST.finalTitle)}を見る</button></div>`;
    if (A.canAsk && ar.npc) hereH += `<div class="row askrow"><button type="button" data-ask="${S.pos}">${esc(ar.npc.name)}と話しこむ</button></div>`;
  } else if (!isOpen(S, p)) {
    const used = S.used[p.id] || [];
    const sel = S.sel && haveItem(S, S.sel) ? W.items[S.sel] : null;
    hereH += `<section class="card door" id="door"><header><h3>${G.case ? '鍵のかかった場所' : '鍵のかかった扉'}</h3></header><div class="fit"><div class="fitin">
      <div class="doorart" aria-hidden="true">${G.case ? `${artHtml(ST, ar.art, ar.icon)}<b class="inbox"><img src="assets/art/puzzle/padlock.webp" alt="" onerror="this.replaceWith('🔒')"></b>` : artHtml(ST, 'lockdoor', '🚪', 'furniture')}</div>
      <div class="keys">${p.lock.map(id => { const it = W.items[id]; return `<span class="key${used.includes(id) ? ' in' : ''}">${used.includes(id) ? esc(it.mark) : `<i class="ghost">${esc(it.mark)}</i>`}<small>${esc(haveItem(S, id) || !G.case ? keyName(S, it, id) : 'まだ無い')}</small></span>`; }).join('')}</div>
      <p class="small center">鍵穴が${p.lock.length}つある。${used.length ? `${used.length}つ埋まった。` : ''}${G.puzzles.some(q => W.items[q.id] && haveItem(S, q.id)) ? '' : 'ぴったりの鍵は、まだ持っていない。'}</p></div></div>
      ${G.case ? `<div class="row door-act">${p.lock.every(id => used.includes(id) || haveItem(S, id)) ? `<button class="pri" data-useall="${p.id}">鍵を差して開ける</button>` : '<button data-cmd="items">どうぐを見る</button>'}</div>` : `<div class="row door-act"><button class="pri" data-use="${p.id}"${sel ? '' : ' disabled'}>${sel ? `${esc(sel.mark)} ${esc(keyName(S, sel, S.sel))}を使う` : 'どれを使う？'}</button>${used.length ? `<button data-pull="${p.id}">差した道具を抜く</button>` : ''}<button data-cmd="items">どうぐを選ぶ</button>${p.lock.some(id => haveItem(S, id) && !used.includes(id)) ? `<button data-useall="${p.id}">合う鍵をまとめて差す</button>` : ''}</div>`}${(S.stuck || 0) >= 3 ? `<div class="row"><button class="wide" data-force="${p.id}">力ずくで開ける</button></div>` : ''}<p class="fb" id="fb-door"></p></section>`;
  } else {
    // 部屋：家具を押すと寄って見られる。協力のときは家具を手分けして調べる（謎の家具は全員に見える）
    // 部屋に入ったら、まだ解いていない謎の家具を最初から開いておく（コマンドを選ばなくても謎が見える）
    const rm = W.room[S.pos], pf = rm.furn.find(f => f.role === 'puzzle');
    let look = S.look[S.pos];
    if (look == null && pf && !S.solved[p.id]) look = pf.j;
    hereH += `<div class="room ${rm.type}${look != null ? ' slim' : ''}">${backOf(ST, ar, S.night)}${rm.furn.map(f => {
      const mine = !coop || f.role !== 'flavor' || (f.j % np) === me;
      const opened = f.role === 'safe' && S.solved[p.id];
      // 印：謎の家具は ❗（解いたら ✓）、開いた小箱に道具が残っていれば ✦
      const q = f.role === 'puzzle' ? (done(S, p) ? (p.noans ? '' : 'ok') : 'q') : opened && !haveItem(S, p.id) ? 'get' : '';
      const mk = q ? `<i class="mk ${q}" aria-hidden="true">${{ ok: '✓', q: '!', get: '✦' }[q]}</i>` : '';
      const lab = q === 'q' ? '（謎がある）' : q === 'ok' ? '（解いた）' : q === 'get' ? '（道具が入っている）' : '';
      return `<button class="furn${f.floor ? ' floor' : ' wall'}${look === f.j ? ' on' : ''}${mine ? '' : ' far'}${q === 'q' || q === 'get' ? ' quest' : ''}" data-look="${f.j}" aria-pressed="${look === f.j}" aria-label="${esc(f.name)}${lab}"><span class="ic">${artHtml(ST, opened ? 'safeopen' : f.art, opened ? '📭' : f.ic, f.area ? 'area' : 'furniture')}</span><span class="nm${[...f.name].length < 7 ? ' s' : ''}">${esc(f.name)}</span>${mk}</button>`;
    }).join('')}</div>`;
    const f = look != null ? rm.furn[look] : null;
    const zoom = (t, b) => `<section class="card zoom"><header><h3>${esc(t)}</h3></header><div class="fit"><div class="fitin">${b}</div></div></section>`;
    if (G.case && p.tier === 'big' && S.solved[p.id]) hereH += openedHtml(A);
    else if (!f) hereH += zoom('部屋の中', '<p class="center">静かだ。</p>');
    else {
      const mine = !coop || f.role !== 'flavor' || (f.j % np) === me;
      if (!mine) hereH += zoom(f.name, '<p>こちらからは、裏側しか見えない。だれかの所からなら——</p>');
      else if (f.role === 'puzzle') hereH += S.solved[p.id] ? zoom(f.name, '<p>ここの謎は解いた。</p>' + (G.H === 'HR' && p.lens ? (S.lens && S.lens[p.id] ? `<p>道具のかげに、小さく「<b>${esc(p.lens)}</b>」と浮かんでいる。</p>` : (S.sel && haveItem(S, S.sel) ? `<button class="wide" data-lens="${p.id}">選んだ道具をかざす</button>` : '')) : '')) : cardHtml(A, p, false);
      else if (f.role === 'safe') {
        const it = W.items[p.id];
        hereH += `<section class="card zoom" id="safe"><header><h3>${esc(f.name)}</h3></header><div class="fit"><div class="fitin"><div class="doorart" aria-hidden="true">${S.solved[p.id] ? artHtml(ST, 'safeopen', '📭', 'furniture') + (haveItem(S, p.id) ? '' : `<b class="inbox">${esc(it.mark)}</b>`) : artHtml(ST, 'safe', '🔒', 'furniture')}</div>${!S.solved[p.id] ? '<p>しっかり閉まっている。</p>'
          : haveItem(S, p.id) ? '<p>もう、空っぽだ。</p>'
            : `<p>ふたが開いている。中に <b>${esc(it.mark)} ${esc(nextName(S, it))}</b> が入っている。</p>`}</div></div>${S.solved[p.id] && !haveItem(S, p.id) ? `<button class="pri wide" data-take="${p.id}">拾う</button>` : ''}</section>`;
      } else hereH += zoom(f.name, `<p>${esc(f.text)}</p>`);
    }
  }
  // ---- 持ち物 ----
  // 同じ名前の鍵（1/3・2/3…）は、番号の順に並べる
  const inv0 = G.puzzles.filter(q => W.items[q.id] && haveItem(S, q.id)), setAt = q => inv0.findIndex(x => W.items[x.id].name === W.items[q.id].name), numAt = q => (W.items[q.id].set ? keyNo(S, W.items[q.id], q.id) : 0);
  const inv = inv0.slice().sort((a, b) => setAt(a) - setAt(b) || numAt(a) - numAt(b));
  const invH = `<section class="inv"><header><h3>どうぐ</h3></header>${inv.length ? `<div class="items">${inv.map(q => { const it = W.items[q.id]; const spent = Object.values(S.used || {}).some(u => u.includes(q.id)); return `<button class="item${S.sel === q.id ? ' on' : ''}${spent ? ' spent' : ''}" data-sel="${q.id}" aria-pressed="${S.sel === q.id}">${G.teeth ? '' : `<span class="mk">${esc(it.mark)}</span>`}${teethOf(G, q.id)}<span>${esc(keyName(S, it, q.id))}${spent ? `<small>${heldBy(A.G, S, q.id) ? '差したまま' : '使用ずみ'}</small>` : ''}</span>${spent && A.G.H === 'HQ' && q.engr ? `<small class="engr">裏に、小さく「${esc(q.engr)}」と彫ってある。</small>` : ''}</button>`; }).join('')}</div><p class="small soft">${G.case ? 'どの鍵にも、場所の名前がついている。' : 'どの鍵にも、部屋の名前がついている。'}</p>` : '<p class="small soft">まだ、何も持っていない。</p>'}</section>`;
  const html = `<section class="pane" data-pane="map">${map}</section><section class="pane" data-pane="here">${hereH}</section><section class="pane" data-pane="items">${invH}</section><section class="pane" data-pane="final">${finalHtml(A)}</section>`;
  return { html, cmds: cmdHtml(A, canTalk, inv.length, solvedN, ST.mapCmd), msg: exploreMsg(A, W, solvedN), panes: ['map', 'here', 'items', 'final'], labels: { map: ST.mapName || '地図', here: ar.name, items: 'どうぐ', final: ST.finalTitle }, def: 'map', wide: ['map', 'final'], place: ar.name, inv: inv.length };
}
// メッセージ窓に出す文（直前の操作で変わる。同じ key のあいだは文字送りをやり直さない）
const YOMI = Object.entries({ 竪琴: 'たてごと', 収蔵庫: 'しゅうぞうこ', 羅針盤: 'らしんばん', 厨房: 'ちゅうぼう', 遮断機: 'しゃだんき', 鐘楼: 'しょうろう', 甲板: 'かんぱん', 桟橋: 'さんばし', 真鍮: 'しんちゅう', 剥製: 'はくせい', 灯台守: 'とうだいもり', 蓄音機: 'ちくおんき', 回廊: 'かいろう', 書架: 'しょか', 錨: 'いかり', 帆柱: 'ほばしら', 暖炉: 'だんろ', 外套: 'がいとう', 番頭: 'ばんとう', 帳場: 'ちょうば', 仲居: 'なかい', 潜水艇: 'せんすいてい', 踏切: 'ふみきり', 信号旗: 'しんごうき' });
// 見習いの段では、むずかしい漢字に、窓ごとに1回だけ読みをそえる
function exploreMsg(A, W, solvedN) {
  const m = msgOf(A, W, solvedN); if (!A.G.case || A.G.lv !== 1) return m;
  const seen = new Set(); return { ...m, lines: m.lines.map(l => ({ ...l, t: YOMI.reduce((t, [k, y]) => { if (seen.has(k) || !t.includes(k) || t.includes(`${k}（`)) return t; seen.add(k); return t.replace(k, `${k}（${y}）`); }, l.t) })) };
}
function msgOf(A, W, solvedN) {
  const { G, S, ST } = A, ev = A.ev || {}, ar = W.area[S.pos], here = G.map.cells[S.pos];
  if (ev.k === 'talk' && here.kind !== 'puzzle') {
    // 「はなす」1回で、その人の話を最後まで1こまずつ。最後まで読んだら窓は閉じる（もう一度聞くときは「はなす」）
    let L = ar.npc.lines.slice();
    const firstNpc = G.map.cells.find(c => c.kind === 'npc');
    if (firstNpc && here.i === firstNpc.i && G.hidden && G.H === 'HD') L = L.concat([NUDGE.HD]); // 夜の文字のうわさ（伏線の一文と同じ）
    return { key: 'talk' + ev.n, lines: L.flatMap(t => lines(t, ar.npc.name)) }; // 長い台詞は文ごとに分ける（窓は2〜3行ぶん）
  }
  if (ev.k === 'look' && ev.t) return { key: 'look' + ev.n, lines: lines(ev.t).concat(ev.rest || []) };
  if (ev.k === 'take' && ev.t) return { key: 'take' + ev.n, lines: lines(ev.t).concat(ev.rest || []) };
  if (ev.k === 'use' && ev.t) return { key: 'use' + ev.n, lines: lines(ev.t) };
  if (ev.k === 'solve' && S.lastSolved && S.justGot) {
    const p = G.puzzles.find(q => q.id === S.lastSolved);
    const sh = shiftOn(A), rc = shiftCount(A); if (sh && (rc > (S.shiftN || 0) || S.shiftAt === ev.n)) { if (rc > (S.shiftN || 0) && sh.night != null) S.night = !!sh.night; S.shiftN = rc; S.shiftAt = ev.n; }
    const shL = sh && S.shiftAt === ev.n ? [{ t: sh.line }] : [];
    if (G.case) return { key: 'solve' + ev.n, lines: afterLines(G, p, S).flatMap(l => lines(l.t, l.who)).concat(W.items[p.id] ? [{ t: '小箱が開いている。' }] : []) };
    return { key: 'solve' + ev.n, lines: [{ who: '手帳', t: `「${titleOf(A.G, p)}」、解けた。手帳に書いておこう。` }].concat(W.items[p.id] ? [{ t: '小箱が開いている。' }] : []).concat(shL).concat(lines(ST.announceLines[solvedN % ST.announceLines.length], ST.announce)) };
  }
  if (!solvedN && S.pos === 0 && (S.seen || []).length <= 1) return { key: 'pro', lines: (A.introNow ? [] : openingLines(A).flatMap(l => lines(l.t, l.who))).concat([{ t: 'さて、どこから行こう。' }]) };
  const L = lines(ar.desc, ar.name);
  if (here.kind !== 'puzzle') L.push({ t: `${ar.npc.name}が、何か言いたそうだ。` });
  else if (G.case && W.at[S.pos] && !S.solved[W.at[S.pos].id] && isOpen(S, W.at[S.pos])) { const q = W.at[S.pos], x = q.tier === 'mid' ? ST.midIntro : q.tier === 'big' ? ST.bigIntro : ''; L.push(...(x ? lines(x) : roomLines(q).flatMap(l => lines(l.t, l.who)))); }
  else { const p = W.at[S.pos]; if (p && !S.solved[p.id]) L.push({ t: isOpen(S, p) ? '何かある。' : G.case ? '鍵がかかっている。' + (ready(S, p) ? 'この鍵が、合いそうだ。' : '合う鍵は、まだない。') : '扉に、鍵がかかっている。' }); }
  return { key: 'here' + S.pos, lines: L };
}
// 操作。結果を短い文字で返し、app 側が保存と描き直しをする
export function exploreAct(A, kind, v) {
  const r = act(A, kind, v), S = A.S, p = worldOf(A.G, A.ST).at[S.pos]; if (p && p.noans && isOpen(S, p)) (S.read = S.read || {})[p.id] = true;
  return r;
}
function act(A, kind, v) {
  const { G, S, ST } = A, W = worldOf(G, ST);
  if (kind === 'go') {
    const i = +v; if (!(i in W.adj) || i === S.pos) return '';
    const seen = new Set(S.seen); if (!seen.has(i) && ![...seen].some(s => !shut(G, S, W, s) && W.adj[s].includes(i))) return '';
    const path = route(W, S.pos, i, x => shut(G, S, W, x)); if (!path) return '';
    path.forEach(x => { if (!S.seen.includes(x)) S.seen.push(x); });
    S.pos = i; S.justGot = false; return 'moved';
  }
  if (kind === 'talk') { S.talk[S.pos] = (S.talk[S.pos] || 0) + 1; return 'talk'; }
  if (kind === 'look') { S.look[S.pos] = +v; return 'look'; }
  if (kind === 'night') { S.night = !S.night; return 'night'; }
  if (kind === 'take') { if (S.solved[v] && W.items[v]) { S.taken[v] = true; if (!S.first) S.first = v; return 'take'; } return ''; }
  if (kind === 'lens') { const p = G.puzzles.find(q => q.id === v); if (!p || !p.lens || !S.solved[p.id] || !S.sel || !haveItem(S, S.sel)) return ''; if (S.sel !== S.first) return 'nolens'; (S.lens = S.lens || {})[p.id] = true; return 'lens'; }
  if (kind === 'force') { const p = G.puzzles.find(q => q.id === v); if (!p || !p.lock || (S.stuck || 0) < 3) return ''; S.used[p.id] = p.lock.slice(); S.stuck = 0; return 'open'; }
  if (kind === 'sel') { S.sel = S.sel === v ? null : v; return 'sel'; }
  if (kind === 'pull') { const p = G.puzzles.find(q => q.id === v); if (!p || !p.lock || isOpen(S, p) || !(S.used[p.id] || []).length) return ''; S.used[p.id] = []; return 'pull'; }
  if (kind === 'useall') {
    const p = G.puzzles.find(q => q.id === v); if (!p || !p.lock) return '';
    const u = S.used[p.id] || (S.used[p.id] = []), add = p.lock.filter(id => haveItem(S, id) && !u.includes(id) && !heldBy(G, S, id));
    if (!add.length) { if (p.lock.some(id => !u.includes(id) && heldBy(G, S, id))) return 'held'; S.stuck = (S.stuck || 0) + 1; return 'nofit'; }
    add.forEach(id => u.push(id)); S.sel = null;
    return isOpen(S, p) ? 'open' : 'fit';
  }
  if (kind === 'use') {
    const p = G.puzzles.find(q => q.id === v), id = S.sel;
    if (!p || !id || !haveItem(S, id)) return '';
    if (!p.lock.includes(id)) { S.stuck = (S.stuck || 0) + 1; return 'nofit'; }
    const u = S.used[p.id] || (S.used[p.id] = []);
    if (u.includes(id)) return 'already';
    if (heldBy(G, S, id)) return 'held';
    u.push(id); S.sel = null;
    return isOpen(S, p) ? 'open' : 'fit';
  }
  return '';
}
export const USE_MSG = { nofit: 'この鍵穴には合わない。', already: 'それはもう差してある。', held: 'あれは、ほかの扉に差したままだ。', pull: '差してあった道具を抜いた。', fit: 'かちり。鍵穴が一つ埋まった。', open: '' };

// 舞台の絵（背景・場所・人物・家具）を、あらかじめ読み込んでおく。場面を切り替えたときに、絵が出るのを待たせない
const PRE = new Set();
export function preloadWorld(A) {
  if (typeof Image === 'undefined' || !A.G || A.G.flow !== 'explore') return;
  const W = worldOf(A.G, A.ST), ST = A.ST;
  const job = () => {
    const urls = [];
    const grab = html => { String(html || '').replace(/<img[^>]*src="([^"]+)" data-k="[^"]*" data-ext="([^"]*)"/g, (m, u, ex) => { urls.push([u, ex]); return m; }); };
    grab(backHtml(ST, undefined, false)); grab(backHtml(ST, undefined, true));
    (W.area || []).forEach(ar => { if (!ar) return; grab(backOf(ST, ar, false)); if (ar.npc) grab(npcHtml(ST, ar.npc)); grab(artHtml(ST, ar.art, ar.icon)); });
    ['lockdoor', 'safe', 'safeopen'].forEach(k => grab(artHtml(ST, k, '', 'furniture')));
    urls.forEach(([u, ex]) => { if (PRE.has(u)) return; PRE.add(u); const rest = ex.split(',').filter(Boolean), im = new Image(); im.decoding = 'async'; im.onerror = () => { if (rest.length) im.src = u.replace(/\.[a-z]+$/i, '.' + rest.shift()); }; im.src = u; });
  };
  (typeof requestIdleCallback === 'function' ? requestIdleCallback : f => setTimeout(f, 300))(job);
}
