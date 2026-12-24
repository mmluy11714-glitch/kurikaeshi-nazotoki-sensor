// 許可の要らない機能（折る・ふるえ・印刷・コピー・文字の選択）と、指だけのしかけ12種（2026-12-24）。印は kk
// foldkk 閉じた本の小口／pinchkk はじけたかけら／monokk 白黒で写す／buzzkk ふるえる小包／popkk とび出す紙／copykk 写しの手紙／slitkk しまの絵／safekk 金庫のつまみ
// warmkk 温かさの残るボタン／selkk 選んだ字の順／touchkk 両手の電球／tapekk 横の紙と縦の紙
// どれも、画面のボタンや指だけで、まったく同じ結果になる。ふるえは、必ず絵でも同じことを伝える
import { TOYS } from '../ui/toy.js';
import { head } from './mech.js';
import { ST } from './mech6.js';
import { def as def0, ON, addAny, len, fill, say, seq, okST, wrap, MORE, FREE, GRP, NEED } from './mech7.js';
// ヒントの文に、答えの言葉がたまたま入る回は、作り直す
const def = (id, sense, o) => def0(id, sense, { ...o, gen: (a, ...q) => { const d = o.gen(a, ...q); return d && o.hints(d, a).slice(0, 2).some(t => t.includes(a)) ? null : d; } });
const uniq = a => [...new Set(a)], SK = Object.keys(ST), box = (el, k) => el.closest(k);
const buzz = p => { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) { /* 使えない端末では、絵だけ */ } };
// 線の字：画ごとの点の並び [[ [x,y],… ],…]（よこ10×たて12）
const strokes = c => ST[c].split(/[/|]/).map(p => { const n = p.trim().split(/\s+/).map(Number); return seq(n.length / 2).map(i => [n[i * 2], n[i * 2 + 1]]); });
const f1 = v => +v.toFixed(1), line = (p, kx, ky, x, y) => 'M' + p.map(([a, b]) => `${f1(x + a * kx)} ${f1(y + b * ky)}`).join('L');
const glyph = (c, kx, ky, x, y) => strokes(c).map(p => line(p, kx, ky, x, y)).join('');

// ==== 折る（2つ折りの端末の折り曲げ） ====
GRP.posekk = 'f'; NEED.add('posekk'); FREE.add('printkk'); // 折り曲げは、2つに折れる端末だけに出す（f）
const flip = (b, v) => { b.classList.toggle('on', v == null ? !b.classList.contains('on') : v); };
const bar = t => `<button type="button" class="cs-btn" data-toy="cs_hand">${t}</button>`;
// 閉じた本の横（小口）に、字が書いてある。開いていると、左右のふちに分かれて、よごれにしか見えない
def('foldkk', 'posekk', { ok: okST(3, 6), gen: (a, R) => ({ c: [...a], n: R.int(1, 9999), t: seq(14).map(() => R.int(52, 96)) }), solve: d => [d.c.join('')],
  hints: (d, a) => ['ページの文ではなく、紙のふち。左のふちにも、右のふちにも、黒いよごれがついている。', `本を閉じる（2つ折りの端末なら、折る）。左右に分かれていたよごれが、閉じた本の横でつながって、カタカナが${d.c.length}字、左から並ぶ。`, head(a)],
  view: (d, h, th) => {
    const p = 268 / d.c.length, k = Math.min(5.6, p * 0.078), ink = d.c.map((c, i) => glyph(c, k, k, 6 + i * p + (p - k * 10) / 2, 42 - k * 6)).join(''), P = tr => `<path${tr} d="${ink}" fill="none" stroke="#1d1a16" stroke-width="${f1(k * 0.95 + 1.5)}" stroke-linejoin="round" stroke-linecap="round"/>`, G = (tr, cl) => `<g clip-path="url(#${cl}${d.n})">${P(` transform="${tr}"`)}</g>`;
    const pg = (x, q) => `<rect x="${x}" y="14" width="120" height="172" fill="#fbf3dc" stroke="#cdbb90"/>${seq(7).map(i => `<path d="M${x + 13} ${36 + i * 21}h${d.t[i + q]}" stroke="#a89a7c" stroke-width="4" stroke-dasharray="9 3 14 4"/>`).join('')}`;
    return say(th, 'ふちのよごれた、古い本。') + wrap('foldkk', `<svg class="cs-svg" viewBox="0 0 300 200" width="300" height="200" role="img" aria-label="古い本"><defs><clipPath id="lk${d.n}"><rect x="10" y="14" width="20" height="172"/></clipPath><clipPath id="rk${d.n}"><rect x="270" y="14" width="20" height="172"/></clipPath></defs>
<g class="opkk"><rect x="4" y="7" width="292" height="186" rx="5" fill="#6d2f28"/><rect x="10" y="14" width="20" height="172" fill="#efe3c2"/><rect x="270" y="14" width="20" height="172" fill="#efe3c2"/>${seq(4).map(i => `<path d="M${14 + i * 4} 14v172M${274 + i * 4} 14v172" stroke="#d5c69d" stroke-width=".8"/>`).join('')}${G('matrix(0 .614 .476 0 10 14)', 'lk')}${G('matrix(0 .614 .476 0 250 14)', 'rk')}${pg(30, 0)}${pg(150, 7)}<path d="M150 14v172" stroke="#b9a678" stroke-width="3"/></g>
<g class="clkk"><rect x="4" y="44" width="292" height="112" rx="4" fill="#6d2f28"/><g transform="translate(10 58)"><rect x="-4" width="288" height="84" fill="#f3e8c9"/>${seq(13).map(i => `<path d="M-4 ${6 + i * 6}h288" stroke="#d5c69d" stroke-width=".8"/>`).join('')}${P('')}</g></g></svg>`, bar('📖 折る')); } });
// とび出す紙：まん中で折ると、切りこみが、高さのちがう段になって起きる。猫は低い段から、魚のいる段まで
const PN = 7, PX = i => 6 + i * 41.1, PY = 142, PHkk = r => 24 + r * 18, PD = r => PHkk(r) * 0.3;
def('popkk', 'posekk', { ok: len(3, 5), gen(a, R, { K }) { const c = [...a], s = c.concat(fill(R, K, c, PN - c.length)); for (let t = 0; t < 40; t++) { const r = R.shuffle(seq(PN)), g = r.map(k => s[k]), at = seq(c.length).map(k => r.indexOf(k)); if (at.every((x, i) => !i || x > at[i - 1]) || g.join('').includes(a)) continue; return { g, r, n: c.length }; } return null; },
  solve: d => [seq(d.n).map(k => d.g[d.r.indexOf(k)]).join('')],
  hints: (d, a) => ['紙の、縦の切りこみ。それと、下にいる猫が見ている、上の魚。', `まん中で折ると、切りこみが段になって起き上がる。いちばん低いのは、左から${d.r.indexOf(0) + 1}つ目の段。猫はそこから、1つずつ高い段へとび移り、魚のいる段で止まる。その順に、段の字を読む。`, head(a)],
  view: (d, h, th) => {
    const tx = (i, y, c, s) => `<text x="${f1(PX(i) + 20.5)}" y="${f1(y)}" text-anchor="middle" font-size="22" font-weight="700" fill="#33220e"${s || ''}>${h.esc(c)}</text>`, ct = d.r.indexOf(0), fs = d.r.indexOf(d.n - 1), em = (i, y, e) => `<text x="${f1(PX(i) + 20.5)}" y="${f1(y)}" text-anchor="middle" font-size="30">${e}</text>`;
    return say(th, '切りこみの入った紙と、猫と魚。') + wrap('popkk', `<svg class="cs-svg" viewBox="0 0 300 256" width="300" height="256" role="img" aria-label="切りこみの入った紙"><g class="opkk"><rect x="2" y="2" width="296" height="252" rx="3" fill="#f6e8c4" stroke="#b99b66"/><path d="M2 ${PY}H298" stroke="#b99b66" stroke-width="1.5" stroke-dasharray="7 5"/>${seq(PN + 1).map(i => `<path d="M${f1(PX(i))} 90V206" stroke="#7a5c34" stroke-width="1.6"/>`).join('')}${d.g.map((c, i) => tx(i, 128, c)).join('')}${em(fs, 40, '🐟')}</g>
<g class="clkk"><path d="M2 2H298V${PY}H2z" fill="#efdcae"/><path d="M2 ${PY}H298V254H2z" fill="#d9bf86"/>${d.g.map((c, i) => { const H = PHkk(d.r[i]), D = PD(d.r[i]), x = f1(PX(i)); return `<g class="stkk"><path d="M${x} ${PY - H}h41v${f1(D)}h-41z" fill="#fffaf0" stroke="#7a5c34"/><path d="M${x} ${f1(PY - H + D)}h41v${H}h-41z" fill="#f0a860" stroke="#7a5c34"/>${tx(i, PY - H + D + 21, c)}</g>`; }).join('')}${em(fs, PY - PHkk(d.n - 1) + PD(d.n - 1) - 6, '🐟')}</g>${em(ct, 240, '🐈')}</svg>`, bar('📄 折る')); } });
ON.foldkk = ON.popkk = flip;

// ==== ふるえ（端末のふるえと、同じ長さの絵） ====
const PAT = ['LLL', 'LLS', 'LSL', 'SLL', 'LSS', 'SLS', 'SSL', 'SSS'];
def('buzzkk', '', { ok: len(3, 6), gen(a, R, { K }) { const u = uniq([...a]), g = R.shuffle(u.concat(fill(R, K, [...a], 8 - u.length))), p = R.shuffle(PAT); return g.join('').includes(a) ? null : { g, p, o: [...a].map(c => p[g.indexOf(c)]) }; },
  solve: d => [d.o.map(x => d.g[d.p.indexOf(x)]).join('')],
  hints: (d, a) => ['紙の1行には、長い線と短い線が3つずつ。小包にさわったときの、ふるえ方にも、長い短いがある。', `紙のいちばん上は「${[...d.o[0]].map(c => (c === 'L' ? '長い' : '短い')).join('・')}」。小包を押して、同じ順にふるえる物を探し、その字を読む。2行目からも同じ。`, head(a)],
  view: (d, h, th) => say(th, 'さわるとふるえる小包と、線の紙。') + `<div class="lnkk">${d.o.map(p => `<p>${[...p].map(c => `<i class="${c}kk"></i>`).join('')}</p>`).join('')}</div><div class="pckk">${d.g.map((c, i) => `<button type="button" data-toy="cs_buzzkk" data-p="${d.p[i]}"><i>📦</i><b>${h.esc(c)}</b><small></small></button>`).join('')}</div>` });
TOYS.cs_buzzkk = el => {
  const w = box(el, '.pckk'), T = c => (c === 'L' ? 560 : 120), s = el.querySelector('small'), i = el.querySelector('i'), p = [...el.dataset.p]; (w._t || []).forEach(clearTimeout); w._t = [];
  w.querySelectorAll('.shkk').forEach(e => e.classList.remove('shkk')); w.querySelectorAll('[data-w]').forEach(e => { e.querySelector('small').textContent = ''; delete e.dataset.w; }); s.textContent = ''; el.dataset.w = 1; // 途中でやめた物は、消す
  buzz(0); buzz(p.flatMap(c => [T(c), 260]).slice(0, -1)); let t = 0;
  p.forEach((c, k) => { w._t.push(setTimeout(() => { i.classList.add('shkk'); s.textContent += (k ? '\n' : '') + (c === 'L' ? 'ブーーー' : 'ブッ'); }, t), setTimeout(() => i.classList.remove('shkk'), t + T(c))); t += T(c) + 260; });
  w._t.push(setTimeout(() => { delete el.dataset.w; }, t));
};
// 金庫：留め金に当たった所だけ、つまみがふるえる。1つ外れるごとに、回す向きが逆になる
const NS = 10;
def('safekk', '', { ok: len(3, 5), gen(a, R, { K }) { const c = [...a], u = uniq(c); if (c.some((x, i) => i && x === c[i - 1])) return null; const at = R.shuffle(seq(NS - 1).map(i => i + 1)).slice(0, u.length), dc = fill(R, K, c, NS), d = { g: seq(NS).map(i => (at.includes(i) ? u[at.indexOf(i)] : dc[i])), at: c.map(x => at[u.indexOf(x)]) }; return (d.g.join('') + d.g.join('')).includes(a) || (d.g.join('') + d.g.join('')).includes([...c].reverse().join('')) ? null : d; },
  // 右、左、右…と回して、ふるえた所の字
  solve: d => { let p = 0, o = ''; d.at.forEach((t, k) => { do p = (p + (k % 2 ? 1 : NS - 1)) % NS; while (p !== t); o += d.g[p]; }); return [o]; },
  hints: (d, a) => ['つまみのふちの矢印は、右回りと左回りの2つ。それと、回しているときの、つまみのふるえ。', `はじめの所から、右へ${NS - d.at[0]}つ回すと、つまみがふるえて、留め金が1つ外れる。その先は、右へ回しても手ごたえがない。つぎは左、そのつぎは右と、向きを変えながら、ふるえたときに▼の下にある字を読む。`, head(a)],
  view: (d, h, th) => { const arc = (s, e) => { const q = t => `${f1(118 + 111 * Math.sin(t))} ${f1(118 - 111 * Math.cos(t))}`; return `<path d="M${q(s)}A111 111 0 0 ${e > s ? 1 : 0} ${q(e)}" fill="none" stroke="#d8c27a" stroke-width="5" stroke-linecap="round"/><path transform="translate(${q(e)}) rotate(${e * 180 / Math.PI + (e > s ? 0 : 180)})" d="M14 0L-3 -9V9z" fill="#d8c27a"/>`; };
    return say(th, '古い金庫の、つまみ。') + `<div class="sfkk" data-p="0" data-k="0" data-at="${d.at.join()}"><p class="pnkk">${d.at.map(() => '<i></i>').join('')}</p><div class="dwkk"><svg viewBox="0 0 236 236" aria-hidden="true">${arc(0.4, 1.3)}${arc(-0.4, -1.3)}</svg><div class="dikk">${d.g.map((c, i) => `<b style="--a:${i * 360 / NS}deg">${h.esc(c)}</b>`).join('')}</div><u></u><em>カチッ</em></div><p class="cs-c cs-sb"><button type="button" class="cs-btn" data-toy="cs_safekk" data-k="-1" aria-label="左へ回す">↺ 左</button> <button type="button" class="cs-btn" data-toy="cs_safekk" data-k="1" aria-label="右へ回す">右 ↻</button> <button type="button" class="cs-btn" data-toy="cs_safekk" data-k="0">⏮ はじめ</button></p></div>`; } });
const turnkk = (b, s) => {
  const e = b.querySelector('.dikk'), w = b.querySelector('.dwkk'), at = b.dataset.at.split(',').map(Number); if (!s) { b.dataset.k = 0; b.dataset.p = 0; b._r = 0; } else { b._r = (b._r || 0) + s; b.dataset.p = (+b.dataset.p - s + NS) % NS; }
  e.style.setProperty('--r', `${b._r * 360 / NS}deg`); const k = +b.dataset.k; w.classList.remove('jokk'); clearTimeout(b._t);
  if (s && k < at.length && (k % 2 ? -1 : 1) === s && at[k] === +b.dataset.p) { b.dataset.k = k + 1; buzz(k + 1 < at.length ? 120 : [90, 60, 90]); void w.offsetWidth; w.classList.add('jokk'); b._t = setTimeout(() => w.classList.remove('jokk'), 1500); }
  b.querySelectorAll('.pnkk i').forEach((x, i) => x.classList.toggle('on', i < +b.dataset.k));
};
TOYS.cs_safekk = el => turnkk(box(el, '.sfkk'), +el.dataset.k);

// ==== ピンチ：はじけて散ったかけらを、まん中へ縮める ====
const homes = c => { const p = 290 / c.length, k = Math.min(6.4, p * 0.078); return { k, it: c.flatMap((x, i) => strokes(x).map(s => ({ s, x: 5 + i * p + (p - k * 10) / 2, y: 125 - k * 6 }))) }; };
const midkk = q => [q.reduce((s, p) => s + p[0], 0) / q.length, q.reduce((s, p) => s + p[1], 0) / q.length];
def('pinchkk', '', { ok: (w, c) => okST(3, 5)(w, c) && [...w].reduce((s, x) => s + strokes(x).length, 0) <= 15,
  gen(a, R) { const { k, it } = homes([...a]), z = it.map(q => { const [mx, my] = midkk(q.s); return [q.x + mx * k, q.y + my * k]; });
    for (let t = 0; t < 20; t++) { // まん中から外へ散らす。重ならないように、おしのけ合う
      const o = z.map(([x], i) => [150 + (x - 150) * 1.15 + R.int(-20, 20), 125 + (i % 2 ? 1 : -1) * R.int(45, 95)]);
      for (let q = 0; q < 160; q++) for (let i = 0; i < o.length; i++) { for (let j = 0; j < i; j++) { const dx = o[i][0] - o[j][0], dy = o[i][1] - o[j][1], r = Math.hypot(dx, dy) || 1; if (r < 58) { const m = (58 - r) / 2 / r; o[i][0] += dx * m; o[i][1] += dy * m; o[j][0] -= dx * m; o[j][1] -= dy * m; } } o[i][0] = Math.max(30, Math.min(270, o[i][0])); o[i][1] = Math.max(32, Math.min(218, o[i][1])); }
      if (o.every(([x, y], i) => Math.hypot(x - z[i][0], y - z[i][1]) > 26)) return { c: [...a], o: o.map((p, i) => [Math.round(p[0] - z[i][0]), Math.round(p[1] - z[i][1])]) };
    } return null; },
  solve: d => [d.c.join('')],
  hints: (d, a) => ['まん中から外へ広がる、ひび。かけらは、ここから飛び散ったらしい。もとは、まとまっていた。', `2本の指でつまむように、全体をまん中へ縮める。${d.o.length}個のかけらが集まって、カタカナが${d.c.length}字、左から並ぶ。`, head(a)],
  view: (d, h, th) => { const { k, it } = homes(d.c); return say(th, 'はじけ飛んだ、黒いかけら。') + `<div class="pikk" style="--v:0"><svg class="cs-svg" viewBox="0 0 300 250" width="300" height="250" role="img" aria-label="散らばった、黒いかけら"><rect width="300" height="250" rx="6" fill="#efe6d0"/><path d="${seq(12).map(i => { const a = i * Math.PI / 6 + 0.2, q = r => `${f1(150 + Math.cos(a) * r)} ${f1(125 + Math.sin(a) * r)}`; return `M${q(10)}L${q(i % 2 ? 26 : 40)}`; }).join('')}" stroke="#cbb88e" stroke-width="3" stroke-linecap="round"/>${it.map((q, i) => `<g style="transform:translate(calc(${d.o[i][0]}px*(1 - var(--v))),calc(${d.o[i][1]}px*(1 - var(--v))))"><path d="${line(q.s, k, k, q.x, q.y)}" fill="none" stroke="#2a2622" stroke-width="${f1(Math.max(5, k * 1.05))}" stroke-linecap="round" stroke-linejoin="round"/></g>`).join('')}</svg><p class="szkk"><span>↔</span><input type="range" data-toyin="cs_pinchkk" min="0" max="100" value="0" aria-label="縮める"><span>⇥⇤</span></p></div>`; } });
const pinSet = (b, v) => { v = Math.max(0, Math.min(1, v)); if (v > 0.94) v = 1; b.style.setProperty('--v', v); b.querySelector('input').value = v * 100; };
TOYS.cs_pinchkk = el => pinSet(box(el, '.pikk'), el.value / 100);

// ==== コピーと貼り付け：写しでは、いくつかの字が変わっている ====
const LETkk = ['変わりなく、暮らしている', '荷物は、もう届いただろうか', '返事は、いつでもかまわない', '窓の外は、まだ明るい', '読んだら、しまっておくこと', '今年の冬は、少し寒い', '近いうちに、また書こう', '約束は、忘れていない', 'お茶を、いれておいた', '名前は、ここに書かない', '話したいことが、たくさんある', '帰りは、遅くなると思う', '花の水を、たのみたい', '昨日は、早く休んだ'];
const wordkk = d => d.t.flatMap((s, l) => { const m = [...d.m[l]]; return [...s].flatMap((c, i) => (c === m[i] ? [] : [[l, m[i]]])); });
def('copykk', '', { ok: len(3, 6), gen(a, R) { const c = [...a]; for (let t = 0; t < 40; t++) { const t0 = R.shuffle(LETkk).slice(0, 5), all = t0.flatMap((s, l) => [...s].map((x, i) => [l, i, x])).filter(x => /[あ-ん]/.test(x[2]) && !/[っゃゅょ]/.test(x[2])), at = R.shuffle(seq(all.length)).slice(0, c.length).sort((x, y) => x - y); if (at.some((x, i) => (i && all[x][0] === all[at[i - 1]][0] && all[x][1] - all[at[i - 1]][1] < 3) || all[x][2] === c[i])) continue; const m = t0.map(s => [...s]); at.forEach((x, i) => { m[all[x][0]][all[x][1]] = c[i]; }); return { t: t0, m: m.map(s => s.join('')) }; } return null; },
  solve: d => [wordkk(d).map(x => x[1]).join('')],
  hints: (d, a) => ['手紙の下の、まっ白な紙。手紙を写したら、まったく同じ物ができるだろうか。', `手紙をコピーして、白い紙に貼り付ける。もとの手紙とくらべると、写しだけ、字の変わった所が${wordkk(d).length}つある。はじめは、上から${wordkk(d)[0][0] + 1}行目。変わったあとの字を、上の行から順に読む。`, head(a)],
  view: (d, h, th) => say(th, '短い手紙と、まっ白な紙。') + `<div class="cpkk" data-m="${h.esc(d.m.join('|'))}"><div class="ltkk">${d.t.map(s => `<p>${h.esc(s)}</p>`).join('')}</div><p class="cs-c"><button type="button" class="cs-btn" data-toy="cs_copykk">📋 コピー</button> <button type="button" class="cs-btn" data-toy="cs_pastekk">📥 貼り付け</button></p><textarea class="wpkk" rows="5" inputmode="none" spellcheck="false" autocomplete="off" aria-label="白い紙"></textarea></div>` });
const copyOf = b => b.dataset.m.split('|').join('\n'), putkk = b => { b.querySelector('.wpkk').value = copyOf(b); }, nokk = e => { if (e.animate) e.animate([{ translate: '0' }, { translate: '-5px' }, { translate: '5px' }, { translate: '0' }], 180); };
TOYS.cs_copykk = el => { const b = box(el, '.cpkk'), l = b.querySelector('.ltkk'); b._c = true; l.classList.add('on'); clearTimeout(b._t); b._t = setTimeout(() => l.classList.remove('on'), 700); };
TOYS.cs_pastekk = el => { const b = box(el, '.cpkk'); if (b._c) putkk(b); else nokk(b.querySelector('.wpkk')); };

// ==== 文字の選択：青い所は、見た目の並びでなく、書いた順に広がる ====
def('selkk', '', { ok: len(3, 6), gen(a, R, { K }) { const c = [...a], n = 15, dc = fill(R, K, c, n), l = R.int(2, 3), s = [...dc.slice(0, l), '「', ...c, '」', ...dc.slice(l)].slice(0, n); for (let t = 0; t < 40; t++) { const v = R.shuffle(seq(n)), g = v.map(k => s[k]), p = seq(c.length).map(k => v.indexOf(l + 1 + k)); if (g.join('').includes(a) || p.every((x, i) => !i || x > p[i - 1])) continue; return { g, k: v, j: v.map(() => [R.int(-6, 6), R.int(-9, 9)]) }; } return null; },
  solve: d => { const s = seq(d.g.length).map(k => d.g[d.k.indexOf(k)]).join(''); return [s.split('「')[1].split('」')[0]]; },
  hints: (d, a) => ['青く選ばれた、1つの字。文字を選んでいくとき、青い所は、見た目の近さではなく、文の順に広がっていく。', `別の字を押すと、文のはじめから、そこまでが青くなる。「 を押すと、青いのは${d.k[d.g.indexOf('「')] + 1}つ。そこから、青が1つずつ増える字を探していき、」 まで順に読む。`, head(a)],
  view: (d, h, th) => say(th, '字の散らばった紙。1つだけ、青い。') + `<div class="slkk">${d.g.map((c, i) => `<b data-i="${d.k[i]}" class="${d.k[i] ? '' : 'on sakk eakk'}" style="left:${6 + (i % 5) * 58 + d.j[i][0]}px;top:${14 + Math.floor(i / 5) * 72 + d.j[i][1]}px">${h.esc(c)}</b>`).join('')}</div>` });
const selTo = b => { const n = +b.dataset.i; b.parentNode.querySelectorAll('b').forEach(e => { e.classList.toggle('on', +e.dataset.i <= n); e.classList.toggle('eakk', +e.dataset.i === n); }); };

// ==== しまの絵：しまの紙を重ねて、少しずつずらすと、1字ずつ現れる ====
const SW = 2, GW = 264, GH = 176;
def('slitkk', '', { ok: okST(3, 5), gen: (a, R) => ({ c: [...a], n: R.int(1, 9999) }), solve: d => [d.c.join('')],
  hints: (d, a) => ['絵の下にある、すけたしまの紙。絵のしまと、同じ間隔で、すき間があいている。', `しまの紙を絵に重ねて、右へ少しずつずらす。すき間から、カタカナが1字ずつ、${d.c.length}回現れる。何も見えない所から始めて、現れた順に読む。`, head(a)],
  view: (d, h, th) => { const F = d.c.length + 1, P = SW * F, bars = (o, w, a, b) => { let s = ''; for (let x = a + o; x < b; x += P) s += `M${f1(x)} 0h${w}V${GH}h${-w}z`; return s; };
    return say(th, 'しまの絵と、しまの紙。') + `<div class="stpkk" style="--u:0px"><svg class="cs-svg" viewBox="0 0 ${GW + 12} ${GH + 62}" width="${GW + 12}" height="${GH + 62}" role="img" aria-label="しまの絵"><defs>${d.c.map((_, i) => `<clipPath id="q${d.n}_${i}"><path d="${bars((i + 1) * SW, SW, 0, GW)}"/></clipPath>`).join('')}<clipPath id="w${d.n}"><rect width="${GW}" height="${GH}"/></clipPath></defs><rect width="${GW + 12}" height="${GH + 12}" rx="4" fill="#8a6138"/><g transform="translate(6 6)"><rect width="${GW}" height="${GH}" fill="#fbf5e4"/>${d.c.map((c, i) => `<g clip-path="url(#q${d.n}_${i})"><path d="${glyph(c, 20, 12.4, 32, 14)}" fill="none" stroke="#20344f" stroke-width="25" stroke-linejoin="round" stroke-linecap="round"/></g>`).join('')}<g clip-path="url(#w${d.n})"><g class="fmkk"><path d="${bars(SW - 0.3, P - SW + 0.6, -P * 2, GW + P)}" fill="#efe3c6"/></g></g></g><g class="pkkk" transform="translate(6 ${GH + 20})"><rect width="${GW}" height="38" fill="#fff" fill-opacity=".4" stroke="#b99b66"/><g transform="scale(1 ${(38 / GH).toFixed(3)})" clip-path="url(#w${d.n})"><path d="${bars(SW, P - SW, 0, GW)}" fill="#d8c594"/></g></g></svg><input type="range" data-toyin="cs_slitkk" min="0" max="${F + 1}" value="0" aria-label="しまの紙"></div>`; } });
TOYS.cs_slitkk = el => { const b = box(el, '.stpkk'), v = +el.value; b.classList.toggle('on', v > 0); b.style.setProperty('--u', `${Math.max(0, v - 1) * SW}px`); };

// ==== 白黒で写す：色をぬくと、明るさのちがいだけが残る ====
const hsl = (h, s, l) => { const f = n => { const k = (n + h / 30) % 12, a = s * Math.min(l, 1 - l); return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); }; return [f(0), f(8), f(4)]; }, luma = c => c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722;
const tone = (h, Y) => { let a = 0, b = 1; for (let i = 0; i < 18; i++) { const m = (a + b) / 2; if (luma(hsl(h, 0.72, m)) < Y) a = m; else b = m; } return '#' + hsl(h, 0.72, a).map(v => Math.round(v * 255).toString(16).padStart(2, '0')).join(''); };
const HU = [2, 28, 48, 95, 150, 185, 215, 265, 300, 335], TW = 60, TH = 22;
const nearkk = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };
def('monokk', 'printkk', { ok: okST(3, 5), gen: (a, R) => ({ c: [...a], n: R.int(1, 99999) }), solve: d => [d.c.join('')],
  hints: (d, a) => ['タイルの色。にぎやかすぎて、色しか目に入らない。色さえ、無くなれば。', `白黒で写す（端末から印刷してもよい）。明るさのちがいだけが残ると、暗いタイルがつながって、カタカナが${d.c.length}字、左から並ぶ。`, head(a)],
  view: (d, h, th) => { let s = d.n; const rn = n => { s = (s * 1103515245 + 12345) % 2147483648; return Math.floor(s / 65536) % n; }, p = TW / d.c.length, kx = Math.min(1.25, (p - 3) / 10), sg = d.c.flatMap((c, i) => strokes(c).flatMap(q => q.slice(1).map((e, j) => [q[j], e].map(([x, y]) => [i * p + (p - kx * 10) / 2 + x * kx, 3 + y * 1.33])))), m = {};
    for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) { const on = sg.some(([a, b]) => nearkk([x + 0.5, y + 0.5], a, b) < 0.98) ? 1 : 0, k = `${on}${rn(HU.length)}${rn(3)}`; m[k] = (m[k] || '') + `M${x * 5} ${y * 5}h5v5h-5z`; }
    return say(th, '色のあふれる、タイルの絵。') + wrap('monokk', `<svg class="cs-svg tlkk" viewBox="0 0 300 ${TH * 5}" width="300" height="${TH * 5}" role="img" aria-label="色とりどりのタイルの絵" shape-rendering="crispEdges">${Object.entries(m).map(([k, q]) => `<path fill="${tone(HU[+k[1]], (k[0] === '1' ? 0.46 : 0.54) + (+k[2] - 1) * 0.013)}" d="${q}"/>`).join('')}</svg>`, bar('📷 白黒')); } });
ON.monokk = flip;

// ==== 両手の電球：2つのびょうを同時に押さえると、板の下の線がつながる ====
const LV = 8; // 灯りの段
def('touchkk', '', { ok: len(3, 5), gen(a, R, { K }) { const c = [...a], v = R.shuffle(seq(12)), dc = fill(R, K, c, 12), s = ['★', ...c, '◆', ...dc].slice(0, 12), g = Array(12), m = c.length + 4; v.forEach((p, i) => { g[p] = s[i]; }); return g.join('').includes(a) ? null : { g, w: [v.slice(0, m), v.slice(m)] }; },
  solve: d => { const w = d.w.find(x => x.some(i => d.g[i] === '★')), o = w.findIndex(i => d.g[i] === '★'), s = w.map((i, k) => [Math.abs(k - o), d.g[i]]).sort((x, y) => x[0] - y[0]).map(x => x[1]).join(''); return [s.slice(1).split('◆')[0]]; },
  hints: (d, a) => { const i = d.w[0][1], n = d.w[0].findIndex(x => d.g[x] === '◆'); return ['右手と左手の、2つの手形。片手だけでは、灯りはつかない。', `2つのびょうを、いっしょに押さえる。板の下で線がつながっていれば灯りがつき、線が長いほど暗い。★といちばん明るくつくのは、上から${Math.floor(i / 4) + 1}段目の、左から${i % 4 + 1}つ目。★から線をたどるつもりで、明るい順に読み、◆（灯り${LV + 1 - n}つ分）の手前で止まる。`, head(a)]; },
  view: (d, h, th) => say(th, 'びょうの並んだ板と、電球。') + `<div class="tckk" data-w="${d.w.map(x => x.join()).join('|')}"><p class="blkk" style="--l:0"><span>🤚</span><i></i><span>✋</span></p><p class="mtkk">${'<u></u>'.repeat(LV)}</p><div class="brkk">${d.g.map((c, i) => `<button type="button" data-i="${i}" aria-pressed="false">${h.esc(c)}</button>`).join('')}</div></div>` });
const showkk = (b, s) => {
  b._s = s; const w = b.dataset.w.split('|').map(x => x.split(',').map(Number)).find(x => s.every(i => x.includes(i))), l = s.length === 2 && w ? Math.max(1, LV + 1 - Math.abs(w.indexOf(s[0]) - w.indexOf(s[1]))) : 0;
  b.querySelectorAll('.brkk button').forEach((e, i) => e.setAttribute('aria-pressed', String(s.includes(i)))); b.querySelector('.blkk').style.setProperty('--l', l); b.querySelectorAll('.mtkk u').forEach((e, i) => e.classList.toggle('on', i < l)); if (l) buzz(20);
};
// 1本指：1つ目は押さえたまま残る。3つ目を押すと、あとから押した方が入れかわる
const studkk = (b, i, held) => { const s = b._s || []; showkk(b, held && held.length > 1 ? held.slice(-2) : s.includes(i) ? s.filter(x => x !== i) : s.length < 2 ? [...s, i] : [s[0], i]); };

// ==== 横の紙と縦の紙：ペンの横の動きと縦の動きが、別々の紙に書いてある ====
const tape = c => { let t = 0; return strokes(c).map(s => { const o = s.map((p, i) => { if (i) t += Math.hypot(p[0] - s[i - 1][0], p[1] - s[i - 1][1]); return [f1(t), p[0], p[1]]; }); t += 4; return o; }); }, cuts = q => q.map(s => `${s[0][0]}-${s[s.length - 1][0]}`).join();
const TAPES = Object.fromEntries(SK.map(c => [c, tape(c)])), endT = q => { const s = q[q.length - 1]; return s[s.length - 1][0]; };
// 切れ目の数がちがうか、切れ目の場所がはっきりちがう字だけを、いっしょに使う
const farkk = (p, q) => p.length !== q.length || p.some((s, i) => Math.abs(s[0][0] - q[i][0][0]) > 2.6) || Math.abs(endT(p) - endT(q)) > 2.6;
def('tapekk', '', { ok: (w, c) => okST(3, 5)(w, c) && [...w].every((x, i, a) => a.indexOf(x) === i && a.slice(0, i).every(y => farkk(TAPES[x], TAPES[y]))),
  gen(a, R) { const c = [...a], v = R.shuffle(seq(c.length)); return v.every((x, i) => x !== i) ? { x: c.map(k => TAPES[k].map(s => s.map(p => [p[0], p[1]]))), y: v.map(i => TAPES[c[i]].map(s => s.map(p => [p[0], p[2]]))) } : null; },
  // 切れ目のそろう紙どうしを組にして、線の形から字を決める
  solve: d => [d.x.map(q => { const y = d.y.filter(z => cuts(z) === cuts(q)); if (y.length !== 1) return '？'; const f = JSON.stringify(q.map((s, i) => s.map((p, j) => [p[1], y[0][i][j][1]]))), r = SK.filter(c => JSON.stringify(TAPES[c].map(s => s.map(p => [p[1], p[2]]))) === f); return r.length === 1 ? r[0] : '？'; }).join('')],
  hints: (d, a) => ['機械の矢印は、↔ と ↕。左の紙はペンを横に、右の紙は縦に動かす。1枚だけでは、まっすぐな線にしかならない。', `左の1枚と右の1枚を組にすると、ペンが両方に動く。左のいちばん上の紙と、線の切れ目がそろうのは、右の上から${d.y.findIndex(z => cuts(z) === cuts(d.x[0])) + 1}枚目。正しい組は、カタカナ1字になる。左の紙の、上から順に読む。`, head(a)],
  view: (d, h, th) => { const M = Math.max(...d.x.map(endT)), im = (q, m) => `<svg viewBox="0 0 130 40" width="130" height="40" aria-hidden="true"><path d="${q.map(s => 'M' + s.map(([t, v]) => `${f1(5 + t / M * 120)} ${f1(5 + v / m * 30)}`).join('L')).join('')}" fill="none" stroke="#33291c" stroke-width="3" stroke-linecap="butt" stroke-linejoin="round"/></svg>`, B = (q, k, m) => `<button type="button" data-toy="cs_tapekk" data-a="${k}" data-q="${h.esc(JSON.stringify(q))}" aria-pressed="false" aria-label="${k === 'x' ? '横' : '縦'}の紙">${im(q, m)}</button>`;
    return say(th, '字を書く機械と、線の紙。') + `<div class="tpkk"><svg class="cs-svg" viewBox="0 0 130 132" width="130" height="132" role="img" aria-label="機械の紙"><rect width="130" height="132" rx="4" fill="#5d6b70"/><rect x="8" y="8" width="114" height="116" fill="#fffaf0"/><path class="drkk" pathLength="100" fill="none" stroke="#b3261e" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg><div class="tskk"><em>↔</em><em>↕</em>${d.x.map((q, i) => B(q, 'x', 10) + B(d.y[i], 'y', 12)).join('')}</div></div>`; } });
// 時刻 t の所の値。紙に線の無い所では、ペンが上がっている
const valkk = (q, t) => { const s = q.find(z => t >= z[0][0] - 1e-6 && t <= z[z.length - 1][0] + 1e-6); if (!s) return null; for (let i = 1; i < s.length; i++) if (t <= s[i][0] + 1e-6) { const [a, u] = s[i - 1], [b, v] = s[i]; return u + (v - u) * (b === a ? 0 : (t - a) / (b - a)); } return s[0][1]; };
TOYS.cs_tapekk = el => {
  const w = box(el, '.tpkk'), on = el.getAttribute('aria-pressed') !== 'true'; w.querySelectorAll(`[data-a="${el.dataset.a}"]`).forEach(e => e.setAttribute('aria-pressed', String(on && e === el)));
  const [x, y] = ['x', 'y'].map(a => { const e = w.querySelector(`[data-a="${a}"][aria-pressed="true"]`); return e && JSON.parse(e.dataset.q); }), p = w.querySelector('.drkk'); if (!x && !y) { p.setAttribute('d', ''); return; }
  const ts = uniq([...(x || []), ...(y || [])].flat().map(z => z[0]).concat(seq(400).map(i => i * 0.2))).sort((a, b) => a - b); let o = '', pen = false;
  for (const t of ts) { const a = x ? valkk(x, t) : 5, b = y ? valkk(y, t) : 6; if (a == null || b == null) { pen = false; continue; } o += `${pen ? 'L' : 'M'}${f1(20 + a * 9)} ${f1(14 + b * 8.7)}`; pen = true; }
  p.setAttribute('d', o); p.classList.remove('gokk'); void p.getBoundingClientRect(); p.classList.add('gokk');
};

// ==== 温かさ：さっき押したボタンほど、温かい。「取消」より前に押した分は、無かったことになる ====
def('warmkk', '', { look: 'マス目', ok: (w, c) => len(3, 6)(w, c) && uniq([...w]).length === [...w].length, gen(a, R, { K }) { const c = [...a], dc = fill(R, K, c, 14), n = R.int(2, 3), s = [...dc.slice(0, n), '取消', ...c, '開く'], keys = R.shuffle(s.concat(dc.slice(n)).slice(0, 16)); let t = 21; const T = s.map(() => (t += R.int(1, 100) > 65 ? 2 : 1)); if (t > 36) return null; const p = c.map(x => keys.indexOf(x)); return keys.join('').includes(a) || p.every((x, i) => !i || x > p[i - 1]) ? null : { g: keys, t: keys.map(k => { const i = s.indexOf(k); return i < 0 ? 0 : T[i]; }) }; },
  solve: d => { const o = d.g.map((c, i) => [d.t[i], c]).filter(x => x[0]).sort((x, y) => x[0] - y[0]).map(x => x[1]); return [o.slice(o.indexOf('取消') + 1, o.indexOf('開く')).join('')]; },
  hints: (d, a) => { const T = k => d.t[d.g.indexOf(k)]; return ['ボタンの「取消」と「開く」。それと、さわった指の温かさ。温かい物は、だんだん冷めていく。', `温度の出る紙を重ねる。冷めている物ほど、先に押したボタン。「取消」は${T('取消')}度なので、それより冷たい字は、取り消されている。「取消」のつぎに低い温度から、「開く」の${T('開く')}度の手前まで、低い順に字を読む。`, head(a)]; },
  view: (d, h, th) => { const m = Math.min(...d.t.filter(Boolean)), M = Math.max(...d.t); return say(th, '字のボタンと、温度の出る紙。') + `<div class="wmkk"><div class="cs-g7" style="--n:4">${d.g.map((c, i) => `<b><span${c.length > 1 ? ' class="cmkk"' : ''}>${h.esc(c)}</span>${d.t[i] ? `<i style="--c:hsl(${Math.round(52 - (d.t[i] - m) / (M - m) * 48)} 92% 62%)">${d.t[i]}°</i>` : ''}</b>`).join('')}</div><u></u></div><p class="cs-c cs-sb"><button type="button" class="cs-btn" data-toy="cs_warmkk" aria-pressed="false">🌡 重ねる</button></p>`; } });
TOYS.cs_warmkk = el => { const on = el.closest('.cs-c').previousElementSibling.classList.toggle('on'); el.setAttribute('aria-pressed', String(on)); };

// ==== 画面全体の聞き取り ====
MORE.push(root => {
  const each = (k, v) => root.querySelectorAll(`.cs-sens[data-drv="${k}"]`).forEach(b => { if (ON[b.dataset.id]) ON[b.dataset.id](b, v); }), dp = navigator.devicePosture;
  // 折り曲げ：devicePosture が無い端末では、CSS の device-posture。どちらも無ければ「折る」ボタンだけ
  if (dp && dp.addEventListener) dp.addEventListener('change', () => each('posekk', dp.type === 'folded')); else { const m = window.matchMedia && matchMedia('(device-posture: folded)'); if (m && m.addEventListener) m.addEventListener('change', () => each('posekk', m.matches)); }
  addEventListener('beforeprint', () => each('printkk', true));
  // コピーの中身を、写しの文に差しかえる
  document.addEventListener('copy', e => { const s = getSelection(), n = s && !s.isCollapsed && s.anchorNode, b = n && (n.nodeType === 1 ? n : n.parentElement).closest('.cpkk'); if (!b || !root.contains(b) || !e.clipboardData) return; e.clipboardData.setData('text/plain', copyOf(b)); e.preventDefault(); b._c = true; });
  root.addEventListener('paste', e => { const w = e.target.closest && e.target.closest('.wpkk'); if (!w) return; e.preventDefault(); const b = w.closest('.cpkk'), t = e.clipboardData ? e.clipboardData.getData('text/plain').replace(/\r/g, '') : ''; if (b._c || t === copyOf(b)) putkk(b); else nokk(w); });
  root.addEventListener('beforeinput', e => { if (e.target.classList && e.target.classList.contains('wpkk') && e.inputType !== 'insertFromPaste') e.preventDefault(); });
  // 指：つまむ・回す・選ぶ・両手で押さえる
  const P = new Map(); let g = null; const dist = () => { const [a, b] = [...P.values()]; return Math.hypot(a.x - b.x, a.y - b.y); }, ctr = (el, e) => { const r = el.getBoundingClientRect(); return [e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2]; }, ang = (el, e) => { const [x, y] = ctr(el, e); return Math.atan2(y, x) * 180 / Math.PI; };
  root.addEventListener('pointerdown', e => {
    const t = e.target; if (!t.closest) return; const pi = t.closest('.pikk svg'), di = t.closest('.dwkk'), sl = t.closest('.slkk'), st = t.closest('.brkk button'); if (!pi && !di && !sl && !st) return;
    if (e.isPrimary) P.clear(); P.set(e.pointerId, { x: e.clientX, y: e.clientY, i: st ? +st.dataset.i : -1 });
    if (st) { g = null; studkk(st.closest('.tckk'), +st.dataset.i, [...P.values()].map(p => p.i).filter(i => i >= 0)); return; }
    if (pi) { const b = pi.closest('.pikk'); g = { k: 'pi', b, el: pi, v: +b.style.getPropertyValue('--v') || 0, d0: P.size === 2 ? dist() : 0, r0: Math.hypot(...ctr(pi, e)) }; }
    else if (di) g = { k: 'di', el: di, b: di.closest('.sfkk'), s: 0, a: ang(di, e) }; else { g = { k: 'sl', el: sl }; const b = t.closest('b'); if (b) selTo(b); }
  });
  addEventListener('pointermove', e => {
    const p = P.get(e.pointerId); if (!p) return; p.x = e.clientX; p.y = e.clientY; if (!g) return;
    if (g.k === 'pi') pinSet(g.b, g.v + (g.d0 ? (g.d0 - dist()) / 150 : (g.r0 - Math.hypot(...ctr(g.el, e))) / 110));
    else if (g.k === 'di') { const a = ang(g.el, e), q = (a - g.a + 540) % 360 - 180; g.a = a; g.s += q; while (Math.abs(g.s) >= 360 / NS) { const s = Math.sign(g.s); g.s -= s * 360 / NS; turnkk(g.b, s); } }
    else { const b = document.elementFromPoint(e.clientX, e.clientY), q = b && b.closest('.slkk b'); if (q && q.parentNode === g.el) selTo(q); }
  });
  ['pointerup', 'pointercancel'].forEach(k => addEventListener(k, e => { if (P.delete(e.pointerId)) g = null; }));
  root.addEventListener('wheel', e => { const b = e.ctrlKey && e.target.closest('.pikk'); if (!b) return; e.preventDefault(); pinSet(b, (+b.style.getPropertyValue('--v') || 0) + e.deltaY / 150); }, { passive: false }); // PC のタッチパッドでつまむ
  root.addEventListener('click', e => { const st = e.detail === 0 && e.target.closest('.brkk button'); if (st) studkk(st.closest('.tckk'), +st.dataset.i); }); // キーで押したとき
});

addAny(`foldkk|ふちのよごれた本|ふちのよごれた本|ふちのよごれた、古い本。|分厚い本が、開いたままになっている。紙のふちに、黒いよごれがついている。|3
pinchkk|黒いかけら|黒いかけら|はじけ飛んだ、黒いかけら。|黒いかけらが、まん中から外へ、はじけたように散らばっている。|3
monokk|色のタイル|色のタイルの絵|色のあふれる、タイルの絵。|目のちかちかするタイルの絵。そばに、白黒の写真機が置いてある。|3
buzzkk|ふるえる小包|ふるえる小包|さわるとふるえる小包と、線の紙。|小包が、いくつも積んである。近づくと、低い音がした。|3
popkk|切りこみの紙|切りこみの紙|切りこみの入った紙と、猫と魚。|切りこみの入った紙が、平らに置いてある。まん中に、折りぐせがついている。|4
copykk|正直な写し|手紙と白い紙|短い手紙と、まっ白な紙。|手紙の横に、まっ白な紙。「写しは、正直だ」と、走り書きがある。|4
slitkk|しまの絵|しまの絵|しまの絵と、しまの紙。|何が描いてあるのか分からない、しまの絵。下に、すけたしまの紙がはさんである。|4
safekk|古い金庫|古い金庫|古い金庫の、つまみ。|古い金庫がある。つまみのふちは、右回りにも左回りにも、すり切れている。|4
warmkk|字のボタン|字のボタン|字のボタンと、温度の出る紙。|字のボタンがある。ついさっき、だれかがここで押しまちがえて、やりなおしていた。|5
selkk|散らばった字|散らばった字の紙|字の散らばった紙。1つだけ、青い。|字の散らばった紙がある。書いた人の頭の中では、ひと続きの文だったらしい。|5
touchkk|びょうの板|びょうの板|びょうの並んだ板と、電球。|びょうの並んだ板に、電球がついている。裏で、★から◆まで、1本の線がのびているらしい。|5
tapekk|字を書く機械|字を書く機械|字を書く機械と、線の紙。|ペンのついた機械がある。左の歯車は横に、右の歯車は縦に、ペンを動かすらしい。|5`);
