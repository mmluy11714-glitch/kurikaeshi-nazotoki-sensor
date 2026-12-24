// いまのページ：謎の札（1枚ずつ切り替える）、いつでも答えられる欄、メッセージ窓に出す物語
import { setupOf } from '../puzzles/setups.js';
import { spotHtml } from '../puzzles/spots.js';
import { TYPE, extract, fishbone, convert, big } from '../puzzles/index.js';
import { gojuonTable } from './ref.js';
import { BIG_TABLE, IROHA } from '../core/bigvar.js';
import { dialHtml } from '../puzzles/_dial.js';
import { spr } from '../puzzles/_parts.js';
import { fill } from '../story/composer.js';
import { hintBtn, hintList, hintAll } from './hint.js';
import { exploreVisible, exploreHtml } from './explore.js';
import { caseBody, tagsHtml } from '../cases/index.js';
import { innerSvg, innerKey } from '../cases/twist.js';

export const ORDER = G => G.puzzles.slice().sort((a, b) => a.unlockGroup - b.unlockGroup);
export const remaining = (G, S) => G.puzzles.filter(p => !S.solved[p.id]);
// いま解ける謎：前提（requires）がすべて解けているもの。探索の構成ではいる場所の謎だけ
export const visible = (G, S) => {
  if (G.flow === 'explore') return exploreVisible(G, S);
  return ORDER(G).filter(p => !S.solved[p.id] && (p.requires || []).every(id => S.solved[id]));
};
// 題名の見せ方：題名が隠し謎の材料になる回（HA/HF/HG）だけ言葉の題名。ほかは「p.番号」（意味のない言葉を出さない）
export const titleOf = (G, p) => {
  if (p.tier !== 'small' || G.case) return p.title;
  if (['HA', 'HF', 'HG', 'HH', 'HI', 'HM'].includes(G.H)) return p.title;
  if ((G.H === 'HU' || G.H === 'HV') && G.stencil) { const i = G.puzzles.filter(q => q.tier === 'small').indexOf(p), cs = [...p.title], q = G.stencil[i]; return cs.map((c, k) => (k !== q ? c : G.H === 'HU' ? String.fromCharCode(c.charCodeAt(0) + 0x60) : '「' + c + '」')).join(''); }
  // 探索：謎のあった場所の名前（同じ名前が重なったら、調べた物の名前を添える）
  if (G.flow === 'explore' && G._world && G.map) {
    const W = G._world, c = G.map.cells.find(x => x.pid === p.id);
    if (c && W.area[c.i]) {
      const nm = W.area[c.i].name, dup = G.map.cells.filter(x => x.pid && G.puzzles.find(q => q.id === x.pid).tier === 'small' && W.area[x.i] && W.area[x.i].name === nm).length > 1;
      const f = dup && W.room[c.i] && W.room[c.i].furn.find(x => x.role === 'puzzle');
      return `${nm}${f ? '（' + f.name + '）' : ''}の謎`;
    }
  }
  return `p.${p.page}の謎`;
};
export function helper(A) {
  const { mode, n, p } = A.P;
  return { board: A.ST && A.ST.board, stage: A.ST && A.ST.id, esc: A.esc, story: !!(A.ST && A.ST.numLine), n: mode === 'coop' ? n : 1, share: i => mode !== 'coop' || (i % n) === p - 1, other: () => (mode === 'coop' ? '<p class="small">（この手がかりは、ほかの人の画面）</p>' : '') };
}
function rowsFor(A, p) {
  const G = A.G, S = A.S;
  const sm = G.puzzles.filter(q => q.tier === 'small'), md = G.puzzles.filter(q => q.tier === 'mid');
  const src = p.tier === 'mid' ? sm : md.concat(sm);
  return src.map(q => ({ label: titleOf(G, q).replace(/の謎$/, ''), word: q.answer, len: [...q.answer].length, shown: S.d === 'intro' && !!S.solved[q.id] }));
}
export function bodyHtml(A, p) {
  if (A.G.case) return caseBody(A, p);
  const h = helper(A);
  if (p.tier === 'small') {
    const ty = TYPE[p.typeId], body = ((st0 => st0 ? `<div class="setrow">${spotHtml(p.typeId)}<p class="setup">${A.esc(st0)}</p></div>` : '')((A.G.plan && A.G.plan.setups && A.G.plan.setups[p.typeId]) || setupOf(p.typeId, p.id))) + ty.view(p.data, h);
    // 五十音の番号・五十音表の上の移動で解く型は、番号つきの五十音表を謎の画面に必ず出す。塗る型はマスを押して塗れる
    return (ty.paint ? `<div class="paintable" data-paint>${body}</div>` : body) + (ty.gojuon ? gojuonTable(A.esc, { small: true }) : '');
  }
  const v = p.typeId === 'fishbone' ? fishbone : p.typeId === 'extract' ? extract : p.typeId === 'convert' ? convert : big;
  // 五十音表などは場所を取るので、たたんでおく（押すと開く）
  const tbl = p.tier !== 'big' ? '' : BIG_TABLE.has(p.data.variant) ? ['五十音表', gojuonTable(A.esc, { small: true })] : p.data.variant === 'iroha' ? ['いろは表', irohaTable(A.esc)] : p.data.variant === 'dial' ? ['文字盤', dialHtml(A.esc)] : '';
  return v.view(p.data, h, rowsFor(A, p)) + (tbl ? `<details class="tblmore"><summary><span class="op">${tbl[0]}を見る</span><span class="cl">マス目にもどる</span></summary>${tbl[1]}</details>` : '');
}
// 札の隅に添える小さな部品の絵（飾り。隠し謎の「部品の刻印」では、この部品に字が刻まれる）
const TYPE_PART = { kagiana: 'key_3', haguruma: 'gear_m', yajirushi: 'compass', sugoroku: 'dice', irodai: 'block_red', tenki: 'clockface', tonari: 'hand_minute', suji: 'ring_center', aida: 'scissors' };
const ANY_PART = ['gear_s', 'key_2', 'compass', 'lever', 'key_4', 'crank', 'pulley', 'padlock', 'spring', 'key_3', 'chain', 'gear_m', 'keyplate', 'block_blue', 'block_yellow', 'dice', 'pipe_elbow'];
function partOf(p) { if (p.part) return p.part; if (TYPE_PART[p.typeId]) return TYPE_PART[p.typeId]; let h = 0; for (const c of p.id + p.typeId) h = (h * 31 + c.charCodeAt(0)) >>> 0; return ANY_PART[h % ANY_PART.length]; }
function partMark(esc, p) {
  if (p.tier === 'big' || p.room) return '';
  return `<span class="ptm" aria-hidden="true">${spr(partOf(p), 30)}${p.stamp ? `<b>${esc(p.stamp)}</b>` : ''}</span>`;
}
// いろは歌の表（番号つき。右へ読む）
function irohaTable(esc) { return `<div class="iroha" aria-label="いろは歌（番号つき）">${[...IROHA].map((c, i) => `<span><b>${esc(c)}</b><small>${i + 1}</small></span>`).join('')}</div>`; }
// メモ欄：謎ごとの書きつけ（S.memo に残る。解くまで開いたまま書ける）
function memoHtml(S, esc, id) {
  const v = (S.memo || {})[id] || '';
  return `<details class="memo-d"${v ? ' open' : ''}><summary>✎ メモ${v ? '（書きつけあり）' : ''}</summary><textarea class="memo-t" data-memo="${id}" rows="3" placeholder="気づいたこと・途中の答えをここに書く" aria-label="メモ">${esc(v)}</textarea></details>`;
}
// 札：見出し（題名・ページ・ヒント）／盤（.fit の中で画面に合わせて縮む）／答え欄
export function cardHtml(A, p, readonly) {
  const S = A.S, esc = A.esc, solved = !!S.solved[p.id];
  const pin = readonly ? `<button class="pin${(S.pins || []).includes(p.id) ? ' on' : ''}" data-pin="${p.id}" aria-label="ピン留め">ピン</button>` : '';
  // 名探偵から上：箱には答えを入れる所が無い（読み取った答えは、最後の扉へ持っていく）
  const tail = p.noans ? `<button class="pri wide" data-pane="final">${esc(A.G.C.toFinal || '正面の扉へ')}</button>` : solved ? `<div class="got">${[...p.answer].map(c => `<span class="tile">${esc(c)}</span>`).join('')}</div>`
    : `<form class="ans" data-id="${p.id}"><input id="in-${p.id}" autocomplete="off" autocapitalize="off" placeholder="${p.digits ? (p.typeId === 'case_ledger' ? '左上から順に、' + p.digits + 'けた' : p.digits + 'けたの番号') : 'ひらがなで'}"${p.digits ? ' inputmode="numeric"' : ''} enterkeyhint="done" aria-label="${esc(titleOf(A.G, p))}の答え${p.typeId === 'case_ledger' ? `（？の番号を左上から順に、${p.digits}けた）` : ''}"><button class="pri">答える</button></form><p class="fb" id="fb-${p.id}"></p>`;
  // 覚えておく枠：解くまでの札にだけ出る（解いたら消える）。覚えておくと楽。メモ欄を使ってもよい
  const keep = !solved && p.memoNote ? `<div class="keep"><b>覚えておく</b>${esc(p.memoNote)}</div>` : '';
  const glow = readonly && (A.glow || []).includes(p.id) ? ' glow' : '';
  return `<section class="card${readonly ? '' : ' cscard'}${solved ? ' solved' : ''}${glow}" id="${readonly ? 'b-' : 'c-'}${p.id}"><header>${partMark(esc, p)}<h3>${esc(titleOf(A.G, p))}</h3>${pin}${p.room ? '' : `<span class="pg">p.${p.page}</span>`}${hintBtn(A, p.id, readonly, p.related)}</header>
    <div class="fit"><div class="fitin">${bodyHtml(A, p)}${p.noans ? `<p class="small center">「答えは、${esc(A.ST.finalTitle)}へ」<br>わきに、細い刷毛が置いてある。</p>` : ''}${keep}${solved ? hintAll(A, p.hints) : readonly ? hintList(A, p.id, p.hints) : ''}${solved && p.note ? `<p class="note">✎ ${esc(p.note)}</p>` : ''}</div></div>${solved ? '' : memoHtml(S, esc, p.id)}${tail}</section>`;
}
// むずかしさの呼び名（画面に出る所は、すべてここを使う。どういう段かの説明は、画面には書かない）
export const DIFF_NAME = { intro: '見習い', easy: '助手', normal: '探偵', hard: '名探偵', master: '伝説の探偵' };
export const DIFF_OPTS = Object.keys(DIFF_NAME).map(k => `<option value="${k}">${DIFF_NAME[k]}</option>`).join('');
// 隠し謎のない回は、最後の場面の「表の答えでは…」のような違和感の文（窓の数の文より後ろ）を出さない
export function sceneOf(t, G) {
  if (G.hidden) return t;
  const s = String(t).split(/(?<=[。」])/), k = s.findIndex(x => x.includes('{{windows}}'));
  return k >= 0 ? s.slice(0, k + 1).join('') : t;
}
// 隠し謎の回の最後の場面に添える一文（伏線の言葉を、ここで使うと気づくための呼び水。答えの方法は書かない）
const SCENE_NUDGE = {
  HA: 'はじめに見た落書き。あの「名前」とは、何の名前だろう。', HF: 'はじめに見た落書き。あの「名前」とは、何の名前だろう。', HG: 'はじめに見た落書き。あの「名前」とは、何の名前だろう。',
  HH: 'はじめに見た落書き。あの「名前」とは、何の名前だろう。', HI: 'はじめに見た落書き。あの「名前」とは、何の名前だろう。',
  HU: '題名の字。書き方が、ひとつだけちがわないか。', HV: '題名の、かぎ括弧。どうして、そこだけ。',
  HN: '部屋の飾りに、小さな字が彫ってあった。',
  HP: '紙の隅の部品の絵と、手帳の目録。同じ形がある。',
  HQ: '道具の裏の字。最初に手に入れたのは、どれだったか。',
  HR: '最初に手に入れた道具。あの部屋で、かざしていたら——',
  HM: '手帳の、穴あきの札。題名の字と、マスの数が同じだ。',
  HB: 'ひとつだけ、説明のない印があった。', HC: '紙の番号は、どうして飛び飛びなのだろう。', HK: '紙の隅の、部品の絵。よく見ると、字がある。',
  HEa: 'はじめに見た紙切れは、使われずに残ったものの話だった。', HEd: 'はじめに見た紙切れは、使われずに残ったものの話だった。', HD: '夜の地図に、字が浮かんでいた。'
};
// 最後の扉のヒント（隠し謎の回だけ）：1 気づき → 2 どこを見るか → 3 答えの頭の字。一言は最初から出さず、ヒント2で出す
export function finalHints(G) {
  if (!G || !G.hidden) return [];
  if (G.case) return G.finalHints;
  const key = G.H === 'HE' ? (G.heDir === 'desc' ? 'HEd' : 'HEa') : G.H;
  return ['扉は、ほかの答えを待っている。はじめのほうで、何か気になったはず。', SCENE_NUDGE[key] || '気になったまま、置いてきたことがある。', `本当の答えは「${[...G.T][0]}」で始まる${[...G.T].length}文字。`];
}
export function finalHtml(A) {
  const { G, S, ST, esc } = A;
  const hs = finalHints(G), hn = S.finalHint || 0;
  // 4段目から上：扉の彫り字は、箱の部屋を見て刷毛を見つけるまで読めない（箱を飛ばして解けてしまうため）
  const dim = !!ST.finalDim && !(S.read && S.read.b1) && !(S.falses || []).length, inner = G.inner && !dim;
  const wins = !G.hidden || hn >= 3 ? `<div class="windows" aria-label="${[...G.T].length}文字">${[...G.T].map(() => '<span></span>').join('')}</div>` : '';
  return `<section class="card final${hn ? ' hinted' : ''}" id="c-final"><header><h3>${esc(ST.finalTitle)}</h3>${hs.length ? hintBtn(A, 'final', false, G.hiddenRelated) : ''}</header>
    <div class="fit"><div class="fitin">
    <p class="scene">${esc(fill(sceneOf(dim ? ST.finalDim : ST.finalScene, G), G))}</p>
    ${inner ? '<div class="doorrow">' : ''}${G.case && Object.keys(S.solved).length ? tagsHtml(A) : ''}${inner ? `<button type="button" class="carve" id="bCarve" aria-label="飾り彫りを大きく見る">${innerSvg(G)}${innerKey(G)}<small>＋</small></button></div>` : ''}${wins}
    ${S.mode === 'solo' && G.case ? '' : `<p class="small center soft seedline">種 ${esc(S.seed)}　${DIFF_NAME[S.d] || ''}${S.mode !== 'solo' ? '　' + ({ race: '早解き対戦', coop: '協力' })[S.mode] + ' ' + S.n + '人・' + S.p + '番' : ''}${S.k ? '　知識あり' : ''}</p>`}
    </div></div>
    <div class="ans"><input id="in-final" autocomplete="off" placeholder="${G.case ? '合言葉' : '答え'}" enterkeyhint="done" aria-label="${G.case ? `${esc(ST.finalTitle)}に伝える合言葉` : `${esc(ST.finalTitle)}の答え`}"><button class="hold" id="bFinal"><span>答える</span></button></div>
    <p class="fb" id="fb-final"></p>
  </section>`;
}
// 大きく見る飾り彫り：下に、集めた札の言葉を添える（見くらべながら読める）
export const carveBigHtml = A => `<div class="win cvwin"><div class="carve">${innerSvg(A.G)}${innerKey(A.G)}</div><div class="cvtags">${A.G.puzzles.filter(p => p.tier === 'small').map(p => `<span><small>${A.esc(p.room.short)}</small><b>${A.S.solved[p.id] ? A.esc(p.answer) : '？'}</b></span>`).join('')}</div><button type="button" class="close" data-close aria-label="閉じる">✕</button></div>`;
// 文をメッセージ窓の1こまずつに切る（「。」で切り、短すぎる文は前とつなぐ）。スマホの窓は2行（およそ32字）なので、長い文は真ん中に近い「、」で次のこまへ送る
const cut = (s, max) => {
  const c = [...s]; if (c.length <= max) return [s];
  const at = c.map((x, i) => i + 1).filter(i => /[、」　]/.test(c[i - 1]) && !/[、。」！？]/.test(c[i] || '。') && !(c[i - 1] === '」' && /[ぁ-ん]/.test(c[i])) && i >= 6 && c.length - i >= 6).sort((a, b) => Math.abs(a - c.length / 2) - Math.abs(b - c.length / 2))[0];
  return at ? [...cut(c.slice(0, at).join('').trim(), max), ...cut(c.slice(at).join('').trim(), max)] : [s];
};
export function lines(t, who, max = 32) {
  const out = [];
  String(t || '').split(/(?<=[。！？])(?![」』])/).reduce((o, x) => { const l = o[o.length - 1] || ''; if ((l.match(/[「『]/g) || []).length > (l.match(/[」』]/g) || []).length) o[o.length - 1] = l + x; else o.push(x); return o; }, []) // かぎかっこの途中では切らない
    .map(s => s.trim()).filter(Boolean).flatMap(s => cut(s, max)).forEach(s => {
    const last = out[out.length - 1];
    if (last && /[。！？]$/.test(last.t) && [...last.t].length + [...s].length <= Math.min(max, 34) - 2) last.t += s; else out.push({ who, t: s });
  });
  return out;
}
export function openingLines(A) {
  const { ST, S, esc } = A, L = [];
  if (A.badge) L.push({ who: '案内', t: A.badge });
  if (A.memoOpen && A.memoOpen()) L.push(...lines(A.memoOpen(), undefined, 99));
  if (ST.sub) L.push({ t: ST.sub });
  if (S.ai) S.ai.intro.forEach(t => L.push({ who: '今回の出来事', t }));
  ST.prologue.forEach(t => L.push(...lines(t, undefined, 99)));
  if (S.extra) L.push(...lines(S.extra, undefined, 99));
  void esc;
  return L;
}
// ページの構成：見えている謎を1枚ずつ（◀▶で切り替え）。答えの欄はいつでも出せる
export function pageHtml(A) {
  if (A.G.flow === 'explore') return exploreHtml(A);
  const { G, S, ST, esc } = A, order = ORDER(G), vis = visible(G, S);
  const solvedN = order.filter(p => S.solved[p.id]).length;
  let msg;
  if (!solvedN) msg = { key: 'pro', lines: openingLines(A).flatMap(l => lines(l.t, l.who)).concat(lines(G.flow === 'open' ? ST.openIntro : ST.smallIntro)) };
  else {
    const last = G.puzzles.find(p => p.id === S.lastSolved) || order.filter(p => S.solved[p.id]).pop();
    const L = [{ who: '手帳', t: `「${titleOf(G, last)}」、解けた。` }];
    let line = '';
    if (!vis.length) line = ST.blank;
    else {
      const fresh = G.puzzles.filter(p => p.tier === vis[0].tier).every(p => !S.solved[p.id]);
      if (fresh && vis[0].tier === 'mid') line = ST.midIntro;
      else if (fresh && vis[0].tier === 'big') line = ST.bigIntro;
      else if (G.flow !== 'open') line = ST.turn[solvedN % ST.turn.length];
    }
    if (line) L.push(...lines(line));
    msg = { key: 'got' + solvedN, lines: L };
  }
  const panes = vis.map(p => ({ id: p.id, label: titleOf(G, p), html: cardHtml(A, p, false) })).concat([{ id: 'final', label: ST.finalTitle, html: finalHtml(A) }]);
  const html = panes.map(x => `<section class="pane" data-pane="${x.id}">${x.html}</section>`).join('');
  const cmds = `<div class="cmds pager"><button class="cmd step" data-step="-1" aria-label="前の謎">◀</button><button class="cmd lbl" data-step="1"><span class="pl"></span><small class="pn"></small></button><button class="cmd step" data-step="1" aria-label="次の謎">▶</button><button class="cmd" data-pane="final">こたえ</button><button class="cmd" id="bBook">手帳<small>${solvedN}</small></button></div>`;
  void esc;
  return { html, cmds, msg, panes: panes.map(x => x.id), labels: Object.fromEntries(panes.map(x => [x.id, x.label])), def: panes[0].id, wide: ['final'] };
}
