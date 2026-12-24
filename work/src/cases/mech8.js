// 「振る・じっとする」と「息・音」のしかけ10種（2026-12-24）。書き方は mech7.js と同じ。名前には、どれも 8 を付ける
// 振る：bingo8 ビンゴ／dice8 いかさまのさいころ／tie8 糸の人形／pend8 振り子　じっと：bug8 光る虫
// 息：kite8 凧／kaza8 風車／boat8 舟　手をたたく：echo8 こだま／cave8 洞くつ
import { head } from './mech.js';
import { ST } from './mech6.js';
import { def as def7, ON, addAny, wrap, board, fill, say, seq, len, okST, later } from './mech7.js';
const calm = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches);
const box = (id, body, t) => wrap(id, body, `<button type="button" class="cs-btn" data-toy="cs_hand">${t}</button>`);
// 答えの言葉が、ヒントの文にたまたま入る回は作らない
const def = (id, sense, o) => def7(id, sense, { ...o, gen: (a, ...r) => { const d = o.gen(a, ...r); return d && o.hints(d, a).slice(0, 2).some(x => x.includes(a)) ? null : d; } });
// 答えと同じ字数の、ほかの言葉を h-1 個。同じ列に同じ字が来ないように選ぶ（列の字から、言葉がいくつも作れるようにする）
const rivals = (a, R, ctx, h) => { const out = [[...a]], n = out[0].length; for (const w of R.shuffle(ctx.dict.list.map(e => e.kana))) { const L = [...w]; if (L.length !== n || !ctx.K.ok(w) || out.some(o => o.some((x, i) => x === L[i]))) continue; out.push(L); if (out.length === h) return out; } return null; };
// 列ごとに、答えの字を row[i] 段目に置き、残りの段をほかの言葉の字でうめる
const columns = (ws, R, row) => row.map((r, i) => { const o = R.shuffle(ws.slice(1).map(w => w[i])); return ws.map((_, k) => (k === r ? ws[0][i] : o.pop())); });
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);

// ==== 振る：玉の出る機械とビンゴの札。一列そろった所を読む ====
const lines8 = N => [...seq(N).map(r => seq(N).map(c => r * N + c)), ...seq(N).map(c => seq(N).map(r => r * N + c)), seq(N).map(i => i * N + i), seq(N).map(i => i * N + N - 1 - i)];
def('bingo8', 'shake', { ok: len(4, 5),
  gen(a, R, { K }) { const c = [...a], N = c.length, all = lines8(N), n = R.shuffle(seq(39).map(i => i + 1)).slice(0, N * N), L = all[R.int(0, 2 * N)], on = [...L];
    for (const p of R.shuffle(seq(N * N).filter(i => !L.includes(i)))) { if (on.length >= (N === 4 ? 10 : 15)) break; if (!all.some(l => l !== L && l.every(i => i === p || on.includes(i)))) on.push(p); }
    if (on.length < N * 2) return null; const dc = R.shuffle(K.G.slice(0, 45).filter(x => !c.includes(x))), last = R.pick(L), od = R.shuffle(on.filter(i => i !== last)).concat(last);
    return { N, n, b: od.map((i, k) => [n[i], L.includes(i) ? c[L.indexOf(i)] : dc[k]]) }; },
  solve: d => { const g = d.n.map(n => (d.b.find(x => x[0] === n) || [])[1]); return lines8(d.N).filter(l => l.every(i => g[i])).map(l => l.map(i => g[i]).join('')); },
  hints: (d, a) => { const on = d.b.map(x => d.n.indexOf(x[0])), L = lines8(d.N).find(l => l.every(i => on.includes(i))), s = L[1] - L[0]; return ['玉の番号を、札のマスの番号とくらべる。', `玉が出なくなるまで、機械を揺らす。すると、${d.n[L[0]]}番のマスから${s === 1 ? '横へ' : s === d.N ? '縦に下へ' : 'ななめ下へ'}、一列がそろう。ビンゴになったその一列だけを、${s === 1 ? '左' : '上'}から読む。`, head(a)]; },
  view: (d, h, th) => say(th, 'ビンゴの札と、玉の入った機械。') + box('bingo8', `<div class="mc8" data-b="${h.esc(d.b.map(x => x.join('.')).join())}" data-i="0"><div class="dm8">${d.b.map((_, i) => `<i style="--x:${8 + (i * 37) % 66}%;--y:${72 - (i % 3) * 19 - (i * 5) % 9}%"></i>`).join('')}</div><p class="ou8"></p></div><div class="bg8" style="--n:${d.N}"><em>ビンゴ</em>${d.n.map(n => `<b data-n="${n}"><small>${n}</small><i></i></b>`).join('')}</div>`, '👆 揺らす') });
ON.bingo8 = b => { const m = b.querySelector('.mc8'), q = m.dataset.b.split(','), i = +m.dataset.i, now = q.slice(i, i + 3); if (m.animate && !calm()) m.querySelector('.dm8').animate([{ rotate: '0deg' }, { rotate: '-9deg' }, { rotate: '9deg' }, { rotate: '0deg' }], 300); if (!now.length) return; m.dataset.i = i + now.length;
  m.querySelectorAll('.dm8 i:not(.go)').forEach((e, k) => e.classList.toggle('go', k < now.length)); m.querySelector('.ou8').innerHTML = now.map(x => `<b>${x.split('.')[0]}</b>`).join(''); b.querySelectorAll('.bg8 .nw').forEach(e => e.classList.remove('nw'));
  now.forEach(x => { const [n, c] = x.split('.'), e = b.querySelector(`.bg8 b[data-n="${n}"]`); e.classList.add('on', 'nw'); e.querySelector('i').textContent = c; }); };

// ==== 振る：いつも同じ目の出る、いかさまのさいころ。その目が、順番 ====
const PIP = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
const face8 = n => `<img src="assets/art/puzzle/die${n}.webp" width="48" height="48" alt="${n}の目">`;
def('dice8', 'shake', { ok: len(3, 5),
  gen(a, R, { K }) { const n = [...a].length, b = board(a, R, K, 9, false), T = 8; const q = seq(9).map(i => { const k = b.at.indexOf(i); if (k >= 0) return Array(T).fill(k + 1); const s = [R.int(1, 6)]; while (s.length < T) { const v = R.int(1, 6); if (v !== s[s.length - 1] && (s.length < T - 1 || v !== s[0]) && !(s.length > 1 && v === s[s.length - 2])) s.push(v); } return s; });
    // どの回にも、いかさまと同じ目の、ふつうのさいころが2つ以上ある（目の順に並べるだけでは、読めない）
    return seq(T).every(t => q.filter((s, i) => !b.at.includes(i) && s[t] <= n).length >= 2) ? { g: b.g, q } : null; },
  solve: d => [seq(9).filter(i => d.q[i].every(v => v === d.q[i][0])).sort((x, y) => d.q[x][0] - d.q[y][0]).map(i => d.g[i]).join('')],
  hints: (d, a) => ['1つのさいころを決めて、何度か振ったときの目を、続けて見る。', `「${[...a][1]}」の札のさいころは、何度振っても2の目。これが、いかさま。目の変わらないさいころだけを探して、目の1、2、3の順に、札の字を読む。`, head(a)],
  view: (d, h, th) => say(th, '字の札をつけたさいころ。いかさまが、まざっているという。') + box('dice8', `<div class="di8" data-i="0">${d.g.map((c, i) => `<span data-q="${d.q[i].join('')}"><i>${face8(d.q[i][0])}</i><b>${h.esc(c)}</b></span>`).join('')}</div>`, '👆 ころがす') });
ON.dice8 = b => { const t = Date.now(); if (t - (b._t || 0) < 350) return; b._t = t; const m = b.querySelector('.di8'), i = (+m.dataset.i + 1) % 8, go = !calm(); m.dataset.i = i; m.querySelectorAll('span').forEach((e, k) => { const f = e.querySelector('i'); f.innerHTML = face8(+e.dataset.q[i]); if (go && f.animate) f.animate([{ transform: `translateY(-14px) rotate(${k % 2 ? 200 : -200}deg)` }, { transform: 'none' }], 260 + k * 12); }); };

// ==== 振る：糸でつながった物は、同じ動きをする ====
const DOLL = [...'🧸🤖🐰🦊🐸🐵🐷🐻'], MOVE = ['左右に動く', '上下にはねる', 'ななめに首をふる', 'くるくる回る', '小さくなったり、もどったりする', '細くなって、裏返る'];
def('tie8', 'shake', { ok: len(3, 5),
  gen(a, R, { K }) { const c = [...a], b = board(a, R, K, 10, false), m = R.shuffle(seq(6)), rest = R.shuffle(seq(10).filter(i => !b.at.includes(i))), t = Array(10).fill(-1); if (b.at.every((x, i) => !i || x > b.at[i - 1])) return null; b.at.forEach((p, k) => { t[p] = m[k]; }); m.slice(c.length).slice(0, 2).forEach((v, k) => { t[rest[k]] = v; }); return { g: b.g, t, m: m.slice(0, c.length), e: R.shuffle(DOLL).slice(0, c.length) }; },
  solve: d => [d.m.map(v => d.g[d.t.indexOf(v)]).join('')],
  hints: (d, a) => ['人形の足もとから、糸が板の中へ入っている。糸の先は、板の下に出ている。', `揺らすと、いちばん左の${d.e[0]}は、${MOVE[d.m[0]]}。同じ糸につながった札も、同じ動きをする。左の人形から順に、同じ動きの札を探して、字を読む。`, head(a)],
  view: (d, h, th) => say(th, '台の上の人形と、下にさがった字の札。') + box('tie8', `<div class="ti8"><p>${d.m.map((v, i) => `<span><i class="mv8 v${v}">${d.e[i]}</i></span>`).join('')}</p><u></u><div>${d.g.map((c, i) => `<span><b class="mv8${d.t[i] < 0 ? '' : ' v' + d.t[i]}">${h.esc(c)}</b></span>`).join('')}</div></div>`, '👆 揺らす') });
ON.tie8 = b => { b.classList.remove('on'); void b.offsetWidth; b.classList.add('on'); later(b, '_t', () => b.classList.remove('on'), 6200); };

// ==== 振る：長い糸ほど、ゆっくり揺れる。糸のかくれた振り子の、糸の付け根の高さを知る ====
const PY = [24, 62, 100, 138], PT = [2.2, 1.45, 0.95, 0.58], PB = 194, TK = [2, 3, 5, 8];
// となりの列とは、ちがう段にする（同じ段が続くと、答えの切れはしが横に読めてしまう）
def('pend8', 'shake', { ok: len(3, 5),
  gen(a, R, ctx) { const n = [...a].length, ws = rivals(a, R, ctx, 4); if (!ws) return null; let r; do r = seq(n).map(() => R.int(0, 3)); while (new Set(r).size < Math.min(3, n) || r.some((x, i) => i && x === r[i - 1])); return { c: columns(ws, R, r), r, o: R.shuffle(seq(4)) }; },
  solve: d => [d.r.map((r, i) => d.c[i][r]).join('')],
  hints: (d, a) => ['赤いおもりの4つは、糸がぜんぶ見える。糸の長さと、揺れる速さをくらべる。', `いちばん左の青いおもりは、赤いおもりの、左から${d.o.indexOf(d.r[0]) + 1}つ目と同じ速さで揺れる。速さが同じなら、糸の長さも同じ。かくれた糸の付け根も、同じ高さにある。青いおもりの左の列から順に、付け根の高さの字を読む。`, head(a)],
  view: (d, h, th) => { const X0 = i => 24 + i * 28.5, n = d.r.length, w = Math.min(44, 176 / n), X1 = i => 130 + (i + 0.5) * w, bob = c => `<circle r="8" fill="${c}" stroke="#33220e" stroke-width="1.5"/>`;
    return say(th, '糸の見える振り子と、糸のかくれた振り子。') + box('pend8', `<svg class="cs-svg" viewBox="0 0 312 226" width="312" height="226" role="img" aria-label="ならんだ振り子"><rect width="312" height="226" rx="6" fill="#efe0bd"/><rect x="2" y="2" width="308" height="222" rx="5" fill="none" stroke="#7a5330" stroke-width="4"/>${PY.map(y => `<path d="M6 ${y}H306" stroke="#c9ad78" stroke-width="1.5" stroke-dasharray="3 4"/>`).join('')}${d.o.map((r, i) => `<g class="sw8" style="--t:${PT[r]}s;--a:${(Math.atan(7 / (PB - PY[r])) * 180 / Math.PI).toFixed(2)}deg;transform-origin:${X0(i)}px ${PY[r]}px"><path d="M${X0(i)} ${PY[r]}V${PB}" stroke="#33220e" stroke-width="2"/><g transform="translate(${X0(i)} ${PB})">${bob('#c8452f')}</g></g><circle cx="${X0(i)}" cy="${PY[r]}" r="4" fill="#33220e"/>`).join('')}${d.r.map((r, i) => `<g class="sx8" style="--t:${PT[r]}s"><path d="M${X1(i)} 160V${PB}" stroke="#33220e" stroke-width="2"/><g transform="translate(${X1(i)} ${PB})">${bob('#3472a4')}</g></g>`).join('')}<rect x="126" y="6" width="${n * w + 8}" height="158" rx="3" fill="#8a6138"/>${d.c.map((col, i) => col.map((c, r) => `<rect x="${X1(i) - 15}" y="${PY[r] - 15}" width="30" height="30" rx="3" fill="#f6e8c4"/><text x="${X1(i)}" y="${PY[r] + 7}" text-anchor="middle" font-size="19" font-weight="700" fill="#33220e">${h.esc(c)}</text>`).join('')).join('')}<g class="tk8" stroke="#33220e" stroke-width="2">${d.o.map((r, i) => [X0(i), r]).concat(d.r.map((r, i) => [X1(i), r])).map(([x, r]) => seq(TK[r]).map(k => `<path d="M${x + (k - (TK[r] - 1) / 2) * 3.4} 209v9"/>`).join('')).join('')}</g></svg>`, '👆 揺らす'); } });
ON.pend8 = b => { b.classList.remove('on'); void b.getBoundingClientRect(); b.classList.add('on'); later(b, '_t', () => b.classList.remove('on'), 13200); };

// ==== じっとする：光る虫が出てきて、飛んだ道が字になる（道は残らない） ====
const strokes8 = s => s.split(/[/|]/).map(p => { const n = p.trim().split(/\s+/).map(Number), o = []; for (let i = 0; i < n.length; i += 2) o.push([n[i], n[i + 1]]); return o; });
const dots8 = c => strokes8(ST[c]).flatMap(s => s.slice(1).flatMap((q, i) => { const p = s[i], n = Math.max(2, Math.round(dist(p, q) / 1.9)); return seq(n + 1).map(k => [p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n]); }));
const end8 = s => s[s.length - 1];
def('bug8', 'still', { ok: okST(3, 6), gen: a => ({ c: [...a] }), solve: d => [d.c.join('')],
  hints: (d, a) => ['虫は、さわがしいと、葉のかげから出てこない。出てきた虫は、同じ道ばかり飛ぶ。', `じっと待つと、光る虫が出てくる。1の箱の虫は、${strokes8(ST[d.c[0]]).length}本の線を引くように飛ぶ。通った道を頭の中でつなぐと、カタカナが1字。箱の番号の順に読む。`, head(a)],
  view: (d, h, th) => { const n = d.c.length, pr = n === 4 ? 2 : 3, rows = Math.ceil(n / pr), W = 98, H = 112, k = 6.4, VW = pr * W + 6, VH = rows * H + 6; return say(th, '葉のかげの見える、暗いガラスの箱。') + box('bug8', `<svg class="cs-svg" viewBox="0 0 ${VW} ${VH}" width="${VW}" height="${VH}" role="img" aria-label="暗いガラスの箱"><rect width="${VW}" height="${VH}" rx="6" fill="#7a5330"/>${d.c.map((c, i) => `<g transform="translate(${6 + (i % pr) * W} ${6 + Math.floor(i / pr) * H})"><rect width="${W - 6}" height="${H - 6}" rx="3" fill="#101a24"/><g transform="translate(16 8) scale(${k})" class="bz8" data-p="${ST[c]}"><g class="dt8">${dots8(c).map(p => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r=".55"/>`).join('')}</g>${[0.45, 0.6, 0.75, 0.95].map(r => `<circle class="fl8" r="${r}"/>`).join('')}</g><path d="M4 ${H - 7}q8 -13 16 0q6 -10 14 0q9 -15 18 0q8 -10 15 0q8 -12 18 0z" fill="#35573a"/><rect width="20" height="20" rx="3" fill="#f6e8c4"/><text x="10" y="16" text-anchor="middle" font-size="16" font-weight="700" fill="#33220e">${i + 1}</text></g>`).join('')}</svg>`, '👆 待つ'); } });
const stopBug = b => { (b._an || []).forEach(a => a.cancel()); b._an = null; b.classList.remove('on'); };
ON.bug8 = (b, v) => {
  if (v === false) { stopBug(b); return; } if (v === true && b.classList.contains('on')) return; stopBug(b); b.classList.add('on'); later(b, '_t', () => stopBug(b), 30000); if (calm()) return; b._an = [];
  b.querySelectorAll('.bz8').forEach(g => { const S = strokes8(g.dataset.p), L = S.map(s => s.slice(1).reduce((t, q, i) => t + dist(s[i], q), 0)), sum = L.reduce((x, y) => x + y, 0), gap = 0.05, run = 0.84 - gap * (S.length - 1), kf = [], at = (p, o, t) => kf.push({ transform: `translate(${p[0]}px,${p[1]}px)`, opacity: o, offset: Math.min(1, t) }); let t = 0.02; at(S[0][0], 0, 0);
    S.forEach(s => { at(s[0], 0, t - 0.001); at(s[0], 1, t); s.slice(1).forEach((q, i) => { t += dist(s[i], q) / sum * run; at(q, 1, t); }); at(end8(s), 0, t + 0.002); t += gap; }); at(end8(end8(S)), 0, 1);
    const du = 1700 + sum * 42; g.querySelectorAll('.fl8').forEach((e, i) => { b._an.push(e.animate(kf, { duration: du, iterations: Math.floor(30000 / du), delay: (3 - i) * 55 })); }); });
};

// ==== 息：凧が上がると、糸が張って、だれの凧かが分かる ====
const HUE8 = ['#f2b8a6', '#f6dd90', '#b9dba9', '#a9cfe8', '#d9bfe6'];
const near8 = (p, a, b) => { const l = dist(a, b) ** 2, t = Math.max(0, Math.min(1, ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / l)); return dist(p, [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); };
const kid8 = (i, n) => [(i + 0.5) * 300 / n, 288], KG = i => [36 + (i % 4) * 63 + (i > 3 ? 32 : 0), i > 3 ? 238 : 200];
// it[i]：i 番目の所（子ども、または木）に糸のつながった凧。k は子どもの番号（木は 0）
def('kite8', 'blow', { ok: len(3, 5),
  gen(a, R, { K }) { const c = [...a], n = c.length, N = n + 2, dc = fill(R, K, c, 2); for (let t = 0; t < 600; t++) { const o = R.shuffle(seq(N)), p = o.map(s => [Math.round((s + 0.5) * 300 / N + R.int(-4, 4)), R.int(26, 132)]); let inv = 0; o.forEach((x, i) => o.forEach((y, j) => { if (i < j && x > y) inv++; })); if (inv < N - 1) continue; if (p.some((x, i) => p.some((y, j) => i !== j && (dist(x, y) < 46 || near8(x, kid8(j, N), y) < 24)))) continue; const g = R.shuffle(seq(N)), ks = R.shuffle([...c.map((_, i) => i + 1), 0, 0]); let q = 0; if (ks.filter(k => k).every((k, i, s) => !i || k > s[i - 1])) continue; return { it: ks.map((k, i) => ({ c: k ? c[k - 1] : dc[q++], k, p: p[i], g: g[i] })) }; } return null; },
  solve: d => [d.it.filter(x => x.k).sort((x, y) => x.k - y.k).map(x => x.c).join('')],
  hints: (d, a) => { const f = d.it.find(x => x.k === 1), r = d.it.filter(x => x.p[0] < f.p[0]).length + 1; return ['凧には糸があって、だれかが持っている。風のない日は、その糸が草にかくれている。', `風で凧を上げて、番号1の子から、張った糸をたどる。着くのは、空の左から${r}つ目の凧。同じように、子どもの番号の順に、その子の凧の字を読む。木に結んだ凧は、だれの物でもない。`, head(a)]; },
  view: (d, h, th) => { const N = d.it.length; return say(th, '草の上の凧と、番号をつけた子どもたち。') + box('kite8', `<svg class="cs-svg" viewBox="0 0 300 324" width="300" height="324" role="img" aria-label="草の上の凧と、子どもたち"><rect width="300" height="324" rx="6" fill="#bfe2f2"/><path d="M0 178Q80 162 160 176T300 170V318q0 6 -6 6H6q-6 0 -6 -6z" fill="#8dbb6d"/><g class="ln8">${d.it.map((x, i) => `<path d="M${kid8(i, N).join(' ')}L${x.p.join(' ')}"/>`).join('')}</g>${d.it.map((x, i) => `<g class="kt8" style="--x:${KG(x.g)[0]}px;--y:${KG(x.g)[1]}px;--u:${x.p[0]}px;--v:${x.p[1]}px"><path d="M0 -23L20 0L0 23L-20 0z" fill="${HUE8[(i * 2 + x.g) % 5]}" stroke="#33291c" stroke-width="1.5"/><text y="7" text-anchor="middle" font-size="19" font-weight="700" fill="#33220e">${h.esc(x.c)}</text></g>`).join('')}${d.it.map((x, i) => { const X = kid8(i, N)[0]; return x.k ? `<text x="${X}" y="300" text-anchor="middle" font-size="27">${i % 2 ? '👧' : '👦'}</text><circle cx="${X}" cy="312" r="10.5" fill="#fffdf6" stroke="#33291c" stroke-width="1.5"/><text x="${X}" y="317.5" text-anchor="middle" font-size="16" font-weight="700" fill="#33220e">${x.k}</text>` : `<text x="${X}" y="312" text-anchor="middle" font-size="36">🌲</text>`; }).join('')}</svg>`, '💨 吹く'); } });
ON.kite8 = b => b.classList.add('on');

// ==== 息：風車が回ると、点は輪になる ====
const RR = [10, 19, 28], SETS = [[0], [1], [2], [0, 1], [0, 2], [1, 2], [0, 1, 2]], xy8 = ([r, w]) => [RR[r] * Math.cos(w * Math.PI / 180), RR[r] * Math.sin(w * Math.PI / 180)];
const rings8 = s => s.map(r => `<circle r="${RR[r]}" fill="none" stroke="#2b2420" stroke-width="4"/>`).join('');
def('kaza8', 'blow', { ok: len(3, 5),
  gen(a, R, { K }) { const b = board(a, R, K, 7, false), sets = R.shuffle(SETS), p = sets.map(s => { for (let t = 0; t < 900; t++) { const rs = [...s]; while (rs.length < 4) rs.push(R.pick(s)); const q = rs.map(r => [r, R.int(0, 35) * 10]), xy = q.map(xy8); if (xy.every((x, i) => xy.every((y, j) => i === j || dist(x, y) > 11))) return R.shuffle(q); } return null; });
    return p.some(x => !x) ? null : { g: b.g, p, m: b.at.map(i => sets[i]) }; },
  solve: d => { const key = p => [...new Set(p.map(x => x[0]))].sort().join(); return [d.m.map(s => d.g[d.p.findIndex(p => key(p) === s.join())]).join('')]; },
  hints: (d, a) => ['点のある所を、風車の真ん中からの遠さで見る。', `風車が回ると、点は輪になって見える。紙のいちばん左は、${d.m[0].length === 1 ? `${['小さい', '中くらいの', '大きい'][d.m[0][0]]}輪が1つ` : `輪が${d.m[0].length}つ`}。回して同じ輪になる風車を探し、紙の左から順に、風車の下の字を読む。`, head(a)],
  view: (d, h, th) => say(th, '点の描かれた風車と、回る風車を写した紙。') + `<p class="mm7 ca8">${d.m.map(s => `<b><svg viewBox="-34 -34 68 68" width="50" height="50" aria-hidden="true"><circle r="33" fill="#fffdf6" stroke="#7a5330" stroke-width="1.5"/>${rings8(s)}<circle r="2.5" fill="#c8452f"/></svg></b>`).join('')}</p>` + box('kaza8', `<div class="kz8">${d.g.map((c, i) => `<span><svg viewBox="-34 -34 68 68" width="70" height="70" aria-hidden="true"><circle r="33" fill="#fffdf6" stroke="#7a5330" stroke-width="1.5"/><g class="rt8">${seq(4).map(k => `<path transform="rotate(${k * 90})" d="M0 0Q4 -20 23 -23Q22 -6 0 0z" fill="${['#f4d3c4', '#d5e6f0', '#f4e6b8', '#d6e8cc'][k]}"/>`).join('')}<g class="pt8">${d.p[i].map(xy8).map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" fill="#2b2420"/>`).join('')}</g></g><g class="ri8">${rings8([...new Set(d.p[i].map(x => x[0]))])}</g><circle r="2.5" fill="#c8452f"/></svg><b>${h.esc(c)}</b></span>`).join('')}</div>`, '💨 吹く') });
ON.kaza8 = b => { b.classList.add('on'); later(b, '_t', () => b.classList.remove('on'), 9000); };

// ==== 息：帆が多いほど進み、荷が多いほど進まない。水そうの舟でためして、紙の舟の行き先を知る ====
const CW = 58, BX = 60, PZ = 'assets/art/puzzle/', boat8 = (s, m) => `${seq(s).map(i => `<image href="${PZ}sail.webp" x="${1.5 + i * 13.5}" y="0" width="14" height="27" preserveAspectRatio="none"/><path d="M${3.6 + i * 13.5} 1V24M${4.2 + i * 13.5} 1.5L${14.6 + i * 13.5} 20.500H${4.2 + i * 13.5}" fill="none" stroke="#4a2d1a" stroke-width="1.2" stroke-linejoin="round"/>`).join('')}<image href="${PZ}hull.webp" x="1" y="19" width="57" height="16" preserveAspectRatio="none"/>${seq(m).map(i => `<rect x="${13 + i * 17}" y="21.500" width="14" height="10" rx="1" fill="#33291c" stroke="#fff3d2" stroke-width="1.5"/>`).join('')}`;
def('boat8', 'blow', { ok: len(3, 5),
  gen(a, R, ctx) { const n = [...a].length, ws = rivals(a, R, ctx, 4); if (!ws) return null; for (let t = 0; t < 80; t++) { const s = seq(n).map(() => { const m = R.pick([0, 1, 1, 2]), v = R.int(m + 1, 4); return [v, m]; }), r = s.map(([v, m]) => v - m - 1); if (r.some((x, i) => i && x === r[i - 1]) || s.filter(x => x[1]).length < 2 || new Set(r).size < 2 || new Set(s.map(x => x[1])).size < 2) continue; return { s, te: R.shuffle([[R.int(1, 3), 0], [4, 0], [4, 1], [4, 2]]), c: columns(ws, R, r) }; } return null; },
  // 進む数＝帆−荷。水そうの4そうが、そのとおりに動く（帆だけの2そう・荷だけちがう3そうで、決まりが1つに決まる）
  solve: d => [d.s.map(([v, m], i) => d.c[i][v - m - 1]).join('')],
  hints: (d, a) => { const [v, m] = d.s[0]; return ['水そうの舟は、帆の数と、積んだ黒い荷の数がちがう。', `風を送って、帆が4つの3そうをくらべる。荷が1つ増えるごとに、1マス手前で止まる。紙のいちばん上の舟は、帆が${v}つで、${m ? `荷が${m}つ` : '荷がない'}。だから${v - m}マス進む。着いたマスの字を、上の舟から順に読む。`, head(a)]; },
  view: (d, h, th) => { const W = BX + CW * 4 + 4, T = 36, L = 38, H = d.s.length * L, gr = (hh, n, c) => seq(5).map(i => `<path d="M${BX + i * CW} 0V${hh}" stroke="${c}" stroke-width="1.5"/>`).join('') + seq(n - 1).map(i => `<path d="M0 ${(i + 1) * hh / n}H${W}" stroke="${c}" stroke-width="1.5"/>`).join('');
    return say(th, '水そうの舟と、紙に描いた舟。') + box('boat8', `<svg class="cs-svg" viewBox="0 0 ${W} ${T * 4}" width="${W}" height="${T * 4}" role="img" aria-label="舟のうかぶ水そう"><rect width="${W}" height="${T * 4}" rx="5" fill="#a5d3e6"/>${gr(T * 4, 4, '#5f9cb6')}${d.te.map(([v, m], i) => `<g transform="translate(0 ${i * T + 1})"><g class="bt8" style="--d:${(v - m) * CW + 1}px">${boat8(v, m)}</g></g>`).join('')}</svg><svg class="cs-svg pa8" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="舟の描かれた紙"><rect width="${W}" height="${H}" fill="#fbf3dc"/>${gr(H, d.s.length, '#cdb98a')}${d.s.map(([v, m], i) => `<g transform="translate(0 ${i * L + 2})">${boat8(v, m)}</g>${d.c[i].map((c, k) => `<text x="${BX + (k + 0.5) * CW}" y="${i * L + 27}" text-anchor="middle" font-size="21" font-weight="700" fill="#33220e">${h.esc(c)}</text>`).join('')}`).join('')}</svg>`, '💨 吹く'); } });
ON.boat8 = b => { if (b._busy) return; b._busy = true; const go = () => { b.classList.add('on'); setTimeout(() => { b._busy = false; }, 1300); }; if (!b.classList.contains('on')) { go(); return; } b.classList.remove('on'); setTimeout(go, 700); };

// ==== 手をたたく：深い穴ほど、こだまは遅く返る。返る順と、断面の図の深さを合わせる ====
def('echo8', 'clap', { ok: len(3, 5),
  // z[i]：穴 i の深さの順（0 がいちばん浅い）　m[r]：深さ r の穴に、図で付いた番号（無ければ 0）　o：図の並び
  gen(a, R, { K }) { const b = board(a, R, K, 7, false), r = R.shuffle(seq(7)), k = r.slice(0, b.at.length), z = Array(7), m = Array(7).fill(0); if (k.every((x, i) => !i || x > k[i - 1]) || k.every((x, i) => !i || x < k[i - 1])) return null; b.at.forEach((p, i) => { z[p] = k[i]; m[k[i]] = i + 1; }); seq(7).filter(i => !b.at.includes(i)).forEach((p, i) => { z[p] = r[k.length + i]; }); return { g: b.g, z, m, o: R.shuffle(seq(7)) }; },
  solve: d => [seq(Math.max(...d.m)).map(i => d.g[d.z.indexOf(d.m.indexOf(i + 1))]).join('')],
  hints: (d, a) => { const r = d.m.indexOf(1); return ['図は、岩山を横から切ったところ。穴の深さが、1つずつちがう。', `深い穴ほど、こだまは遅く返る。図の1の穴は、浅いほうから${r + 1}番目。だから、手をたたいて${r + 1}番目に音の返る穴が、1の穴。同じようにして、図の番号の順に、穴の字を読む。`, head(a)]; },
  view: (d, h, th) => say(th, '岩山の穴と、岩山を横から切った図。') + `<svg class="cs-svg" viewBox="0 0 280 150" width="280" height="150" role="img" aria-label="岩山を横から切った図"><path d="M34 0H280V150H34z" fill="#a89a84"/>${d.o.map((r, i) => `<path d="M34 ${i * 21 + 4}H${68 + r * 29}q8 7.5 0 15H34z" fill="#1c1814"/>${d.m[r] ? `<circle cx="16" cy="${i * 21 + 11.5}" r="10" fill="#fffdf6" stroke="#33291c" stroke-width="1.5"/><text x="16" y="${i * 21 + 17}" text-anchor="middle" font-size="16" font-weight="700" fill="#33220e">${d.m[r]}</text>` : ''}`).join('')}</svg>` + box('echo8', `<div class="ec8" data-z="${d.z.join('')}">${d.g.map(c => `<span><i><u></u><u></u></i><b>${h.esc(c)}</b></span>`).join('')}</div>`, '👏 たたく') });
ON.echo8 = b => { if (b._busy) return; b._busy = true; const z = [...b.querySelector('.ec8').dataset.z], s = b.querySelectorAll('.ec8 span'); b.classList.add('hit8'); setTimeout(() => b.classList.remove('hit8'), 180); seq(7).forEach(k => { const e = s[z.indexOf(String(k))], t = 450 + k * 400; setTimeout(() => e.classList.add('on'), t); setTimeout(() => e.classList.remove('on'), t + 370); }); setTimeout(() => { b._busy = false; }, 3300); };

// ==== 手をたたく：暗やみで、四方のかべまでの遠さを聞き、地図の中の居場所を知る ====
const MW = 6, MH = 5, DR = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const far8 = (w, p) => DR.map(([dx, dy]) => { let x = p % MW, y = Math.floor(p / MW), n = 0; for (;;) { x += dx; y += dy; if (x < 0 || y < 0 || x >= MW || y >= MH || w.includes(y * MW + x)) return n; n++; } });
def('cave8', 'clap', { ok: len(3, 5),
  gen(a, R, { K }) { const c = [...a]; for (let t = 0; t < 200; t++) { const w = R.shuffle(seq(MW * MH)).slice(0, 9), fr = seq(MW * MH).filter(i => !w.includes(i)), sg = fr.map(i => far8(w, i).join('')), ok = fr.filter((_, i) => sg.indexOf(sg[i]) === sg.lastIndexOf(sg[i]) && [...sg[i]].reduce((x, y) => x + +y, 0) >= 2); if (ok.length < c.length) continue; const at = R.shuffle(ok).slice(0, c.length), dc = fill(R, K, c, MW * MH); let k = 0; if (dc.length < fr.length - c.length) return null; return { w, g: seq(MW * MH).map(i => (w.includes(i) ? '' : at.includes(i) ? c[at.indexOf(i)] : dc[k++])), e: at.map(i => far8(w, i)) }; } return null; },
  solve: d => { let o = ['']; for (const e of d.e) { const h = seq(MW * MH).filter(i => d.g[i] && far8(d.w, i).join() === e.join()); o = o.flatMap(p => h.map(i => p + d.g[i])); } return o; },
  hints: (d, a) => { const e = d.e[0]; return ['音は、かべに当たって返ってくる。かべが遠いほど、音の波は多くなる。', `手をたたいて、1の場所を調べる。かべまでの波は、${['上', '右', '下', '左'].map((n, i) => (e[i] ? `${n}に${e[i]}つ` : `${n}はすぐかべ`)).join('、')}。波1つが、地図の1マス。四方とも同じになるマスは、地図に1つだけ。そのマスの字を、場所の番号の順に読む。`, head(a)]; },
  view: (d, h, th) => say(th, '洞くつの地図。人は、暗やみの中。') + box('cave8', `<div class="cv8">${d.g.map(c => (c ? `<b>${h.esc(c)}</b>` : '<i></i>')).join('')}</div><svg class="cs-svg dk8" data-e="${d.e.map(e => e.join('')).join()}" data-i="-1" viewBox="0 0 264 140" width="264" height="140" role="img" aria-label="暗やみの中の人"><rect width="264" height="140" rx="6" fill="#14181f"/><g class="wv8"></g><text x="132" y="77" text-anchor="middle" font-size="20">🧑</text><g class="nx8">${d.e.map((_, i) => `<g><circle cx="${16 + i * 24}" cy="15" r="10"/><text x="${16 + i * 24}" y="20.5" text-anchor="middle" font-size="16">${i + 1}</text></g>`).join('')}</g></svg>`, '👏 たたく') });
ON.cave8 = b => { const t = Date.now(); if (t - (b._t || 0) < 450) return; b._t = t; const s = b.querySelector('.dk8'), q = s.dataset.e.split(','), i = (+s.dataset.i + 1) % q.length; s.dataset.i = i; s.querySelectorAll('.nx8 g').forEach((e, k) => e.classList.toggle('on', k === i));
  const w = s.querySelector('.wv8'); w.innerHTML = [...q[i]].map((n, k) => `<g transform="translate(132 70) rotate(${k * 90 - 90})">${seq(+n).map(j => `<path d="M${17 + j * 10} -${7 + j}Q${22 + j * 10} 0 ${17 + j * 10} ${7 + j}" fill="none" stroke="#8fd3ff" stroke-width="3" stroke-linecap="round"/>`).join('')}<path d="M${17 + n * 10} -14V14" stroke="#c79a63" stroke-width="6"/></g>`).join(''); if (w.animate) w.animate([{ opacity: 0 }, { opacity: 1 }], 320); };

addAny(`bingo8|ビンゴの札|ビンゴの札と玉の機械|ビンゴの札と、玉の入った機械。|ビンゴの札と、玉の入った機械がある。玉は、まだ1つも出ていない。|3
kite8|凧の絵|凧の絵|草の上の凧と、番号をつけた子どもたち。|凧の絵が、掛けてある。風のない日らしく、凧はどれも草の上だ。|3
tie8|糸の人形|台の上の人形|台の上の人形と、下にさがった字の札。|人形ののった台がある。人形の糸は、台の下までのびているようだ。|3
dice8|いかさまのさいころ|字の札のさいころ|字の札をつけたさいころ。いかさまが、まざっているという。|さいころが9つ、並んでいる。「いかさまの分だけ、番号の順に」と、走り書きがある。|4
bug8|虫の箱|暗いガラスの箱|葉のかげの見える、暗いガラスの箱。|暗いガラスの箱がある。近づいたとたん、小さな光が、葉のかげに隠れた。|4
kaza8|点のある風車|点の描かれた風車|点の描かれた風車と、回る風車を写した紙。|紙の風車が、並んでいる。風がないので、どれも止まっている。|4
echo8|穴のある岩山|岩山の模型|岩山の穴と、岩山を横から切った図。|岩山の模型がある。穴の奥は、暗くて見えない。足音が、少し遅れて返ってきた。|4
pend8|振り子の箱|振り子の箱|糸の見える振り子と、糸のかくれた振り子。|振り子の並んだ箱がある。右のほうは、字の板にかくれて、おもりしか見えない。|5
cave8|洞くつの地図|洞くつの地図|洞くつの地図。人は、暗やみの中。|洞くつの地図がある。そばの黒い画面に、人がひとり。まわりは、何も見えない。|5
boat8|舟の水そう|舟の水そう|水そうの舟と、紙に描いた舟。|水そうに、小さな舟がうかんでいる。帆の数も、積んだ荷も、ばらばらだ。|5`);
