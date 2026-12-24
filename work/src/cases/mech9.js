// 内カメラ（手で覆う＝夜）のしかけ5種と、外カメラ（色を映す）のしかけ4種（2026-12-24）。印は 9
// neon9 つかない管／tsuki9 月の絵日記／yado9 留守の部屋／mado9 夜の窓／yomi9 夜道／nurie9 ぬりえ／hanga9 版画／sen9 路線図／kame9 カメレオン
import { head } from './mech.js';
import { ST } from './mech6.js';
import { def, ON, wrap, board, fill, say, seq, okST, path, len, COL, addAny } from './mech7.js';

const N4 = Object.keys(COL); // 赤・黄・緑・青
const PAL9 = `<span class="pal">${Object.entries(COL).map(([n, c]) => `<button type="button" data-toy="cs_col" data-c="${n}" style="background:${c}" aria-label="${n}"></button>`).join('')}</span>`;
const cam = id => body => wrap(id, `${body}<video class="cam" muted playsinline hidden></video>`, PAL9);
// 夜と昼：指のときは切り替え。同じ値が続けて来ても、1回と数える。変わったときだけ f
const night = f => (b, v) => { const was = b.classList.contains('on'), on = v == null ? !was : !!v; if (on === was) return; b.classList.toggle('on', on); if (f) f(b, on); };
// 色：同じ色の読み取りが続けざまに来たら、1回と数える
const once = (b, v) => { const t = Date.now(); if (!v || !COL[v] || (b._cv === v && t - b._ct < 500)) return false; b._cv = v; b._ct = t; return true; };
// 字のマス目：答えの字が、すき間なく続いて並ぶ回は作らない
const grid9 = (a, R, K, n) => { let b; for (let t = 0; t < 20; t++) { b = board(a, R, K, n, true); if (b.at[b.at.length - 1] - b.at[0] >= b.at.length) break; } return b; };
const noDbl = (w, c) => len(3, 5)(w, c) && [...w].every((x, i, a) => !i || x !== a[i - 1]); // 同じ字が続く言葉は使わない
const not = (ok, ws) => (w, c) => ok(w, c) && !ws.some(x => x.includes(w)); // 説明の文に出る言葉は、答えに使わない

// ==== 夜 ====
// ---- つかない管：夜になると、ともる管と、ともらない管に分かれる。直すのは、ともらないほう ----
def('neon9', 'dark', { ok: not(okST(3, 5), ['なのか', 'かんばん', 'ちがう', 'ひかる']),
  gen(a, R, ctx) { const c = [...a], f = R.shuffle(ctx.dict.list.map(e => e.kana)).find(w => ctx.K.ok(w) && [...w].length === c.length && [...w].every((x, i) => ST[x] && x !== c[i])); return f ? { c, f: [...f] } : null; },
  solve: d => [d.c.join('')], near: d => [d.f.join(''), 'それは、ともっている管。直すのは、そちらではない。'],
  hints: (d, a) => ['昼は、どの管も同じ灰色。こわれた管がどれなのかは、灯りの入る時間にならないと分からない。', `カメラを手で覆うと、夜になる。左はしのマスでは、桃色にともる管が「${d.f[0]}」のカタカナ。そこに重なって、灰色のまま残った管が、別のカタカナになっている。残ったほうを、左から読む。`, head(a)],
  view(d, h, th) { const p = 296 / d.c.length, k = Math.min(p * 0.72, 56) / 10, H = 120, y = (H - 12 * k) / 2; const g = (x, i, on) => `<path class="${on ? 'lt9' : 'dd9'}" transform="translate(${(2 + i * p + (p - k * 10) / 2 + (on ? -0.7 : 0.7) * k).toFixed(1)} ${(y + (on ? -0.6 : 0.6) * k).toFixed(1)}) scale(${k.toFixed(2)})" d="${path(ST[x])}" stroke-width="${(4.6 / k).toFixed(2)}"/>`;
    return say(th, 'ネオンの看板。つかない管を、直してほしいという。') + wrap('neon9', `<svg class="cs-svg" viewBox="0 0 300 ${H}" width="300" height="${H}" role="img" aria-label="ネオンの看板"><rect class="bd9" x="2" y="2" width="296" height="${H - 4}" rx="8"/>${d.c.map((c, i) => g(d.f[i], i, 1) + g(c, i, 0)).join('')}</svg>`); } });
ON.neon9 = night();

// ---- 月の絵日記：夜が明けるたびに、こよみが1日進む。月は、夜ごとに形が変わる ----
const FR = [0, 0.15, 0.36, 0.66, 0.87, 1, 0.87, 0.66, 0.36, 0.15];
const moon = (p, r) => { const f = FR[p], s = `<circle r="${r}" fill="#3b4767"/>`; return s + (f ? `<path transform="scale(${p > 5 ? -1 : 1} 1)" d="M0 ${-r}A${r} ${r} 0 0 1 0 ${r}A${Math.abs(r * (1 - 2 * f)).toFixed(2)} ${r} 0 0 ${f < 0.5 ? 0 : 1} 0 ${-r}z" fill="#ffe9a0"/>` : ''); };
def('tsuki9', 'dark', { ok: not(noDbl, ['ろうか', 'にっき', 'こよみ', 'つき']),
  gen(a, R, { K }) { const c = [...a], u = [...new Set(c)], ph = R.int(1, 9), days = R.shuffle(seq(10).filter(i => (i + ph) % 10)).slice(0, u.length); const dc = fill(R, K, c, 10), t = R.pick(seq(10).filter(i => i !== days[u.indexOf(c[0])])); return { g: seq(10).map(i => (days.includes(i) ? u[days.indexOf(i)] : dc[i])), t, ph, m: c.map(x => (days[u.indexOf(x)] + ph) % 10) }; },
  solve: d => [d.m.map(m => d.g[(m - d.ph + 10) % 10]).join('')],
  hints: (d, a) => ['日記には、日付がない。描いてあるのは、その夜の月だけ。月の形は、毎晩同じだろうか。', `カメラを手で覆うと夜、はなすと次の朝になり、赤い枠が1日進む。今日は${d.t + 1}日。まず今夜の月を見て、日記の1枚目と同じ月が出るのは何日かを調べる。その日の字が、1文字目。`, head(a)],
  view: (d, h, th) => say(th, '日付の落ちた、月の絵日記。どの夜も、窓の下のこよみの中にある。') + `<p class="nk9">${d.m.map(m => `<svg viewBox="-20 -20 40 40" width="44" height="44" aria-hidden="true"><rect x="-20" y="-20" width="40" height="40" fill="#1d2745"/>${moon(m, 15)}</svg>`).join('')}</p>` + wrap('tsuki9', `<svg class="cs-svg wd9" viewBox="0 0 290 104" width="290" height="104" role="img" aria-label="窓"><rect class="sk9" width="290" height="104"/><circle class="su9" cx="145" cy="46" r="24" fill="#ffb52e"/><g transform="translate(145 46)">${seq(10).map(p => `<g class="mo9${p === (d.t + d.ph) % 10 ? ' at9' : ''}">${moon(p, 30)}</g>`).join('')}</g><path class="hl9" d="M0 104V88L40 78L88 90L140 82L200 92L250 80L290 88V104z"/><rect x="3" y="3" width="284" height="98" fill="none" stroke="#6d4a2c" stroke-width="6"/></svg><div class="ky9" data-t="${d.t}" data-p="${d.ph}">${d.g.map((c, i) => `<span class="${i === d.t ? 'td9' : ''}"><small>${i + 1}日</small><b>${h.esc(c)}</b></span>`).join('')}</div>`) });
ON.tsuki9 = night((b, on) => { const k = b.querySelector('.ky9'); if (on) return; const t = (+k.dataset.t + 1) % 10; k.dataset.t = t; k.querySelectorAll('span').forEach((e, i) => e.classList.toggle('td9', i === t)); const m = (t + +k.dataset.p) % 10; b.querySelectorAll('.mo9').forEach((e, i) => e.classList.toggle('at9', i === m)); });

// ---- 留守の部屋：鍵が棚にある（出かけた）のに、夜、窓に灯りがつく部屋 ----
const WIN = [8, 9, 10, 11, 4, 5, 6, 7, 0, 1, 2, 3]; // 建物は、1階が下
def('yado9', 'dark', { look: 'マス目', ok: not(len(3, 6), ['おかし', 'きゃく', 'へや', 'かぎ']),
  gen(a, R, { K }) { const n = [...a].length, b = grid9(a, R, K, 12), o = R.shuffle(seq(12).filter(i => !b.at.includes(i))), key = Array(12).fill(0), lit = Array(12).fill(0); b.at.forEach(i => { key[i] = lit[i] = 1; }); const q = n > 5 ? 2 : 3; o.forEach((i, k) => { if (k < q) key[i] = 1; else if (k < q * 2) lit[i] = 1; }); const w = WIN.filter(i => key[i] && lit[i]).map(i => b.g[i]).join(''); return w === a ? null : { g: b.g, key, lit }; },
  solve: d => [seq(12).filter(i => d.key[i] && d.lit[i]).map(i => d.g[i]).join('')], near: d => [WIN.filter(i => d.key[i] && d.lit[i]).map(i => d.g[i]).join(''), '部屋は、それで合っている。部屋には、番号がある。'],
  hints(d, a) { const x = d.key.findIndex((k, i) => k && !d.lit[i]) + 1, y = d.key.findIndex((k, i) => !k && d.lit[i]) + 1; return ['棚に鍵があれば、その客は外にいる。鍵が無ければ、部屋にいる。では、夜の窓は、どう見えるはずだろう。', `カメラを手で覆うと、夜になる。${x}号室は、鍵があって窓も暗いので、おかしくない。${y}号室は、鍵が無くて灯りがつくので、これもおかしくない。話の合わない部屋だけを拾い、番号の小さい順に、棚の字を読む。`, head(a)]; },
  view: (d, h, th) => say(th, '宿の窓と、鍵の棚。出かける客は、ここに鍵を預けていく。今夜は、いるはずのない客がいるという。') + wrap('yado9', `<div class="ho9">${WIN.map(i => `<i class="${d.lit[i] ? 'li9' : ''}">${i + 1}</i>`).join('')}</div><div class="kb9">${d.g.map((c, i) => `<span><small>${i + 1}</small><b>${h.esc(c)}</b><u>${d.key[i] ? '🔑' : ''}</u></span>`).join('')}</div>`) });
ON.yado9 = night();

// ---- 夜の窓：外が暗くなると、窓は鏡になる。背中の壁の紙が、左右逆に映る ----
const DV = { r: [1, 0], l: [-1, 0], u: [0, -1], d: [0, 1] }, FLIP = { r: 'l', l: 'r', u: 'u', d: 'd' }, W9 = 6, H9 = 4;
const walk = (s, m, g) => { let x = s % W9, y = Math.floor(s / W9), o = ''; for (const k of m) { x += DV[k][0]; y += DV[k][1]; if (x < 0 || y < 0 || x >= W9 || y >= H9) return ''; o += g[y * W9 + x]; } return o; };
const AR = { r: '', l: 'rotate(180)', u: 'rotate(-90)', d: 'rotate(90)' };
def('mado9', 'dark', { look: 'マス目', ok: not(len(3, 6), ['こちら', 'むこう', 'まど', 'みぎ', 'ひだり', 'かみ']),
  gen(a, R, { K }) { const c = [...a]; for (let t = 0; t < 80; t++) { const s = R.int(0, W9 * H9 - 1), at = [s], m = []; for (const _ of c) { const p = at[at.length - 1], x = p % W9, y = Math.floor(p / W9), o = Object.keys(DV).filter(k => { const i = x + DV[k][0], j = y + DV[k][1]; return i >= 0 && j >= 0 && i < W9 && j < H9 && !at.includes(j * W9 + i); }); if (!o.length) break; const k = R.pick(o); m.push(k); at.push((y + DV[k][1]) * W9 + x + DV[k][0]); } if (m.length < c.length || m.filter(k => k === 'r' || k === 'l').length < 2 || !m.some(k => k === 'u' || k === 'd')) continue; const dc = R.shuffle(K.G.slice(0, 45).filter(x => !c.includes(x))), g = seq(W9 * H9).map(i => (i === s ? '★' : at.includes(i) ? c[at.indexOf(i) - 1] : dc[i % dc.length])), w = walk(s, m.map(k => FLIP[k]), g); if (t < 60 && (!w || w.includes('★'))) continue; if (w === a) continue; return { s, m, g }; } return null; },
  solve: d => [walk(d.s, d.m, d.g)], near: d => { const w = walk(d.s, d.m.map(k => FLIP[k]), d.g); return w && !w.includes('★') ? [w, '窓は、ものを、そのままには映さない。'] : ['', '']; },
  hints: (d, a) => ['外が明るいうちは、窓のむこうが見える。外が暗くなると、窓に見えるのは、こちら側の部屋。', `カメラを手で覆うと、夜になる。窓に、背中の壁の紙が映る。鏡と同じなので、数字も矢印も左右が逆。${(k => (k === 'u' || k === 'd' ? `1の矢印は${k === 'u' ? '上' : '下'}向きで、これは本当も同じ。左右の矢印だけを、反対にする` : `1の矢印は、窓では${k === 'r' ? '左' : '右'}向きだが、本当は${k === 'r' ? '右' : '左'}向き`))(d.m[0])}。★から1マスずつ進み、入ったマスの字を読む。`, head(a)],
  view(d, h, th) { const n = d.m.length, q = 38, w = n * q + 12, x0 = (290 - w) / 2; return say(th, '窓と、床の字。道順の紙は、背中の壁に貼ってある。') + wrap('mado9', `<svg class="cs-svg wd9" viewBox="0 0 290 124" width="290" height="124" role="img" aria-label="窓"><rect class="sk9" width="290" height="124"/><g class="dy9"><circle cx="232" cy="34" r="15" fill="#ffb52e"/><path d="M0 124V84L70 58L130 88L200 66L290 92V124z" fill="#6f9d5c"/><path d="M48 70h8v22h-8z" fill="#5a3d22"/><path d="M34 74H70L52 36z" fill="#3f6f43"/></g><g class="rf9"><g transform="translate(290 0) scale(-1 1)"><rect x="${x0}" y="24" width="${w}" height="74" fill="#e9dcbc"/><circle cx="145" cy="28" r="3.5" fill="#d0402b"/>${d.m.map((k, i) => { const x = x0 + 6 + (i + 0.5) * q; return `<text x="${x}" y="54" text-anchor="middle" font-size="20" font-weight="700" fill="#33220e">${i + 1}</text><path transform="translate(${x} 77) ${AR[k]}" d="M-13 -3.5H2V-11L14 0L2 11V3.5H-13z" fill="#a8321f"/>`; }).join('')}</g></g><rect x="3" y="3" width="284" height="118" fill="none" stroke="#6d4a2c" stroke-width="6"/></svg><div class="fl9">${d.g.map(c => `<b${c === '★' ? ' class="s9"' : ''}>${h.esc(c)}</b>`).join('')}</div>`); } });
ON.mado9 = night();

// ---- 夜道：道は昼しか見えず、灯りは夜しかつかない。灯りのある角だけを、道のとおりに通る ----
const X5 = 5, Y5 = 4, nb = i => { const x = i % X5, y = Math.floor(i / X5); return [x > 0 && i - 1, x < X5 - 1 && i + 1, y > 0 && i - X5, y < Y5 - 1 && i + X5].filter(v => v !== false); }, eK = (a, b) => Math.min(a, b) * 100 + Math.max(a, b);
const routes = (s, e, can, cap) => { const out = [], go = (p, P) => { if (out.length >= cap) return; if (p === e) { out.push(P); return; } for (const q of nb(p)) if (!P.includes(q) && can(p, q)) go(q, [...P, q]); }; go(s, [s]); return out; };
const outs = i => { const x = i % X5, y = Math.floor(i / X5); return [x === X5 - 1 && 'r', y === 0 && 'u', y === Y5 - 1 && 'd'].filter(Boolean); };
def('yomi9', 'dark', { look: '床', ok: not(len(3, 6), ['となり', 'まち', 'みち', 'いえ']),
  gen(a, R, { K }) { const c = [...a], L = c.length; for (let t = 0; t < 400; t++) {
    const P = [R.int(0, Y5 - 1) * X5]; while (P.length < L) { const o = nb(P[P.length - 1]).filter(q => !P.includes(q)); if (!o.length) break; P.push(R.pick(o)); } const e = P[L - 1], eo = outs(e); if (P.length < L || !eo.length || P.every((p, i) => !i || p > P[i - 1])) continue; /* 上の段の左から読んでも同じになる道は、使わない */
    const rd = new Set(); P.forEach((p, i) => i && rd.add(eK(P[i - 1], p))); seq(20).forEach(i => nb(i).forEach(j => { if (i < j && R.int(0, 99) < 62) rd.add(eK(i, j)); }));
    const lit = new Set(P); R.shuffle(seq(20).filter(i => !P.includes(i))).slice(0, R.int(5, 7)).forEach(i => lit.add(i));
    const both = routes(P[0], e, (p, q) => lit.has(q) && rd.has(eK(p, q)), 2); if (both.length !== 1 || both[0].join() !== P.join()) continue;
    if (routes(P[0], e, (p, q) => lit.has(q), 3).length < 2 || routes(P[0], e, (p, q) => rd.has(eK(p, q)), 5).length < 5) continue;
    if (seq(20).some(i => !nb(i).some(j => rd.has(eK(i, j))))) continue;
    const dc = R.shuffle(K.G.slice(0, 45).filter(x => !c.includes(x))); return { g: seq(20).map(i => (P.includes(i) ? c[P.indexOf(i)] : dc[i])), s: P[0], e, x: R.pick(eo), rd: [...rd], lit: [...lit].sort((x, y) => x - y) }; } return null; },
  solve: d => routes(d.s, d.e, (p, q) => d.lit.includes(q) && d.rd.includes(eK(p, q)), 5).map(P => P.map(i => d.g[i]).join('')),
  hints: (d, a) => ['道は、昼でないと見えない。灯りは、夜でないとつかない。どちらか片方の地図では、帰れない。', `カメラを手で覆うと、夜になる。はじめの角は「${d.g[d.s]}」。となりの角へは、道がつながっていて、しかも夜に灯りがつく所だけへ進める。昼と夜を見くらべて🏠まで行き、通った角の字を順に読む。`, head(a)],
  view(d, h, th) { const X = i => 44 + (i % X5) * 53, Y = i => 44 + Math.floor(i / X5) * 49, o = { r: [30, 0], u: [0, -30], d: [0, 30] }[d.x], ln = (x, y, u, v) => `M${x} ${y}L${u} ${v}`; const rd = d.rd.map(k => ln(X(Math.floor(k / 100)), Y(Math.floor(k / 100)), X(k % 100), Y(k % 100))).join('') + ln(X(d.s), Y(d.s), X(d.s) - 30, Y(d.s)) + ln(X(d.e), Y(d.e), X(d.e) + o[0], Y(d.e) + o[1]);
    return say(th, '町の地図。夜は、灯りのある角だけを通って、🚶から🏠へ帰る。') + wrap('yomi9', `<svg class="cs-svg" viewBox="0 0 296 236" width="296" height="236" role="img" aria-label="町の地図"><rect class="gd9" width="296" height="236" rx="6"/><path class="r19" d="${rd}"/><path class="r29" d="${rd}"/>${d.g.map((c, i) => `<g class="${d.lit.includes(i) ? 'lp9' : 'nl9'}"><circle cx="${X(i)}" cy="${Y(i)}" r="15.5"/><text x="${X(i)}" y="${Y(i) + 6}" text-anchor="middle">${h.esc(c)}</text></g>`).join('')}<text x="${X(d.s) - 29}" y="${Y(d.s) + 7}" text-anchor="middle" font-size="21">🚶</text><text x="${X(d.e) + o[0]}" y="${Y(d.e) + o[1] + 7}" text-anchor="middle" font-size="21">🏠</text></svg>`); } });
ON.yomi9 = night();

// ==== 色 ====
// ---- ぬりえ：映した色の絵の具で、ぬった所が見える。色のおかしい物がまざっている ----
// 絵：本当の色、まちがいに使ってよい色（本当にありそうな色は使わない）、線
const PT = {
  りんご: ['赤', '青', '<path class="c9" d="M24 16C18 11 7 13 7 26C7 36 15 44 20 43C22 42.5 26 42.5 28 43C33 44 41 36 41 26C41 13 30 11 24 16z"/><path d="M24 16C24 11 25 8 28 5"/><path d="M27 11C31 5 37 6 39 8C35 13 30 13 27 11z"/>'],
  いちご: ['赤', '青', '<path class="c9" d="M24 45C14 39 6 27 9 17C14 12 34 12 39 17C42 27 34 39 24 45z"/><path fill="#fff" d="M24 17L13 11L20 9L24 3L28 9L35 11z"/><path d="M17 22v3M24 24v3M31 22v3M20 30v3M28 30v3M24 36v3"/>'],
  ポスト: ['赤', '緑黄', '<path class="c9" d="M11 11Q11 5 17 5H31Q37 5 37 11V35H11z"/><path d="M20 35V45H28V35"/><path stroke-width="4" d="M16 12H32"/><path d="M18 19H30M18 23.5H30M24 23.5V31"/>'],
  バナナ: ['黄', '青赤', '<path class="c9" d="M8 9C6 28 20 44 41 39C44 38 43 34 41 33C28 33 18 24 14 8C13 5 8 6 8 9z"/><path d="M11 14C14 28 25 37 38 36"/>'],
  ひよこ: ['黄', '青緑', '<path class="c9" d="M16 25a11 11 0 1 1 18 -2C44 24 44 41 30 42H20C8 42 7 30 16 25z"/><path d="M14 15L5 19L14 22z"/><circle cx="20" cy="15" r="1.6" fill="#33291c"/><path d="M26 30Q32 36 37 29M21 42V46M29 42V46"/>'],
  ひまわり: ['黄', '青緑', `<path d="M24 28V46M24 41Q32 41 34 35Q26 34 24 41"/>${seq(10).map(i => `<ellipse class="c9" transform="rotate(${i * 36} 24 18)" cx="24" cy="6.5" rx="4.2" ry="6"/>`).join('')}<circle cx="24" cy="18" r="7.5" fill="#7a5330"/>`],
  かえる: ['緑', '赤青', '<ellipse class="c9" cx="24" cy="30" rx="19" ry="14"/><circle class="c9" cx="13" cy="15" r="7"/><circle class="c9" cx="35" cy="15" r="7"/><circle cx="13" cy="15" r="2.4" fill="#33291c"/><circle cx="35" cy="15" r="2.4" fill="#33291c"/><path d="M13 31Q24 41 35 31"/>'],
  クローバー: ['緑', '赤青', `<path d="M25 23Q29 36 23 46"/>${seq(4).map(i => `<path class="c9" transform="rotate(${i * 90 + 45} 24 21)" d="M24 21C13 17 13 6 18 4C22 3 24 6 24 9C24 6 26 3 30 4C35 6 35 17 24 21z"/>`).join('')}`],
  サボテン: ['緑', '赤青', '<path class="c9" d="M19 40V34H15A7 7 0 0 1 8 27V22a3.5 3.5 0 0 1 7 0V25a2 2 0 0 0 2 2H19V9a5 5 0 0 1 10 0V22H31a2 2 0 0 0 2-2V17a3.5 3.5 0 0 1 7 0V22a7 7 0 0 1-7 7H29V40z"/><path fill="#fff" d="M13 38H35L32 46H16z"/><path d="M24 10v4M24 19v4M24 28v4"/>'],
  しずく: ['青', '赤黄', '<path class="c9" d="M24 3C30 14 38 22 38 31a14 14 0 0 1-28 0C10 22 18 14 24 3z"/><path d="M16 31a8 8 0 0 0 7 8"/>'],
  くじら: ['青', '赤黄緑', '<path class="c9" d="M3 29C3 19 13 15 23 17C32 19 34 27 37 26C40 24 35 18 36 13C40 13 42 16 43 18C44 15 46 13 48 13C49 24 44 38 32 40H14C7 40 3 35 3 29z"/><circle cx="11" cy="27" r="1.8" fill="#33291c"/><path d="M4 33Q10 36 16 33M16 14V7M16 7Q12 2 9 7M16 7Q20 2 23 7"/>'],
  なみ: ['青', '赤黄', '<path class="c9" d="M2 43V31C7 14 24 5 37 13C44 18 43 27 36 28C37 22 31 19 27 23C23 28 28 35 46 34V43z"/><path d="M10 36C12 26 18 19 26 17M18 38C18 33 19 30 21 28"/>']
}, PN = Object.keys(PT);
def('nurie9', 'color', { look: 'マス目', ok: not(len(3, 6), [...PN, 'ろうか', 'おかし', 'とおり', 'いろ', 'まちがい']),
  gen(a, R, { K }) { for (let t = 0; t < 30; t++) { const b = grid9(a, R, K, 12), e = R.shuffle(PN), k = e.map((n, i) => (b.at.includes(i) ? R.pick([...PT[n][1]]) : PT[n][0])); if (N4.some(c => !k.includes(c)) || new Set(b.at.map(i => k[i])).size < 2) continue; return { g: b.g, e, k }; } return null; },
  solve: d => [d.e.map((n, i) => (d.k[i] !== PT[n][0] ? d.g[i] : '')).join('')],
  hints(d, a) { const o = d.e.findIndex((n, i) => d.k[i] === PT[n][0]); return ['ぬりえの絵は、どれも、もとの色がすぐ思いうかぶ物ばかり。見習いは、そのとおりにぬっただろうか。', `赤・黄・緑・青の物を、カメラに映すと、その色でぬった所が見えてくる。${d.e[o]}が${d.k[o]}なのは、おかしくない。本物とはちがう色にぬられた絵の字だけを、上の段の左から読む。`, head(a)]; },
  view: (d, h, th) => say(th, '色の消えたぬりえ。見習いは、いくつか色をまちがえたという。') + cam('nurie9')(`<div class="nu9">${d.g.map((c, i) => `<span data-k="${d.k[i]}" style="--c:${COL[d.k[i]]}"><svg viewBox="0 0 50 48" width="50" height="48" aria-hidden="true">${PT[d.e[i]][2]}</svg><b>${h.esc(c)}</b></span>`).join('')}</div>`) });
ON.nurie9 = (b, v) => { b.querySelectorAll('.nu9 span').forEach(e => { if (e.dataset.k === v) e.classList.add('on'); }); };

// ---- 版画：色ごとに版がある。あとから刷った色が、上に重なる ----
const T9 = [[20, 110], [10, 21], [82, 95]], tri = (x, y) => { const s = T9.map(([a, b], i) => { const [c, d] = T9[(i + 1) % 3]; return (c - a) * (y - b) - (d - b) * (x - a); }); return s.every(v => v > 0) || s.every(v => v < 0); };
const SH = [['<rect x="4" y="52" width="112" height="30"/>', (x, y) => y >= 52 && y < 82 && x >= 4 && x < 116], ['<rect x="54" y="4" width="30" height="112"/>', (x, y) => x >= 54 && x < 84 && y >= 4 && y < 116], ['<circle cx="45" cy="42" r="34"/>', (x, y) => Math.hypot(x - 45, y - 42) < 34], [`<path d="M${T9.map(p => p.join(' ')).join('L')}z"/>`, tri]];
const pix = o => { let s = ''; for (let y = 5; y < 120; y += 6) for (let x = 5; x < 120; x += 6) s += [...o].reverse().find(i => SH[i][1](x, y)) ?? '-'; return s; };
const perm = a => (a.length < 2 ? [a] : a.flatMap((x, i) => perm([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p])));
const diffN = (a, b) => [...a].filter((x, i) => x !== b[i]).length;
const GOOD = perm(seq(4)).filter(o => { const p = pix(o); return seq(4).every(i => [...p].filter(x => x === String(i)).length >= 14) && perm(seq(4)).every(q => q.join() === o.join() || diffN(p, pix(q)) >= 8); }); // ほかの刷り方と、見て区別できる順だけ
def('hanga9', 'color', { ok: not(len(3, 6), ['しまう', 'はんが', 'みほん', 'いちばん', 'だいめい']),
  gen: (a, R) => ({ c: [...a], o: R.pick(GOOD), k: R.shuffle(N4), r: R.int(0, 3) }),
  solve: d => (GOOD.some(o => o.join() === d.o.join()) ? [d.c.join('')] : []),
  hints(d, a) { const n = d.o.map(i => d.k[i]); return ['色は4つ。でも、同じ4色を使っても、見本とはちがう版画ができてしまう。色の重なった所を、よく見る。', `色の物をカメラに映すと、その色が刷られ、前の色の上に重なる。見本でいちばん下にあるのは、${n[0]}。${n[0]}から始めて、下にある色から順に刷る。見本と同じになると、題名が入る。`, head(a)]; },
  view: (d, h, th) => say(th, '版画の見本と、刷りかけの紙。題名は、見本どおりに刷れたら入れるという。') + cam('hanga9')(`<div class="ha9" data-o="${d.o.map(i => d.k[i]).join('')}"><figure><svg viewBox="0 0 120 120" width="136" height="136" role="img" aria-label="見本"><rect width="120" height="120" fill="#fff"/><g transform="rotate(${d.r * 90} 60 60)">${d.o.map(i => `<g fill="${COL[d.k[i]]}">${SH[i][0]}</g>`).join('')}</g></svg><figcaption>見本</figcaption></figure><figure><svg class="pr9" viewBox="0 0 120 120" width="136" height="136" role="img" aria-label="刷る紙"><rect width="120" height="120" fill="#fff"/><g class="in9" transform="rotate(${d.r * 90} 60 60)">${seq(4).map(i => `<g data-k="${d.k[i]}" fill="${COL[d.k[i]]}" visibility="hidden">${SH[i][0]}</g>`).join('')}</g></svg><figcaption>紙</figcaption></figure></div><p class="ti9">${d.c.map(c => `<b data-c="${h.esc(c)}"></b>`).join('')}</p>`) });
ON.hanga9 = (b, v) => { if (!once(b, v) || b.classList.contains('ok9')) return; const s = b.querySelector('.in9'), g = s.querySelector(`[data-k="${v}"]`); if (!g) return; g.setAttribute('visibility', 'visible'); s.appendChild(g); const o = [...s.querySelectorAll('[data-k]')].filter(e => e.getAttribute('visibility') !== 'hidden').map(e => e.dataset.k).join(''); if (o === b.querySelector('.ha9').dataset.o) { b.classList.add('ok9'); b.querySelectorAll('.ti9 b').forEach(e => { e.textContent = e.dataset.c; }); } };

// ---- 路線図：線の色が、あせている。切符の色の順に乗りつぎ、乗りかえた駅の字を読む ----
const cross = (p, q) => { const [a, b, c, d] = p, [e, f, g, k] = q, z = (c - a) * (k - f) - (d - b) * (g - e); if (!z) return null; const t = ((e - a) * (k - f) - (f - b) * (g - e)) / z, u = ((e - a) * (d - b) - (f - b) * (c - a)) / z; return t > 0.07 && t < 0.93 && u > 0.07 && u < 0.93 ? [Math.round(a + t * (c - a)), Math.round(b + t * (d - b))] : null; };
const PAIR = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]], pk = (a, b) => PAIR.findIndex(([x, y]) => x === Math.min(a, b) && y === Math.max(a, b));
// 4本の線が、どの2本も1回ずつ交わる図。駅どうしと、駅と関係のない線の間が、じゅうぶんあくものだけ（左右・上下を返して使う）
const MAP9 = [[[109, 209, 277, 18], [67, 18, 173, 212], [274, 65, 35, 114], [243, 129, 21, 27]], [[98, 23, 282, 190], [276, 145, 59, 123], [28, 208, 271, 63], [73, 212, 156, 18]], [[54, 126, 282, 30], [174, 212, 59, 26], [127, 212, 238, 19], [18, 44, 263, 123]], [[281, 18, 117, 204], [60, 34, 176, 210], [276, 63, 35, 131], [18, 49, 252, 130]], [[280, 110, 42, 108], [62, 25, 135, 212], [282, 65, 61, 208], [270, 199, 18, 24]], [[28, 212, 190, 18], [49, 88, 276, 140], [282, 184, 131, 19], [244, 80, 38, 165]], [[262, 90, 34, 133], [260, 166, 24, 62], [32, 18, 154, 212], [93, 206, 277, 48]], [[79, 20, 154, 212], [282, 45, 93, 210], [278, 176, 35, 24], [277, 90, 67, 107]], [[271, 164, 38, 56], [252, 101, 42, 126], [207, 24, 19, 173], [145, 18, 271, 209]], [[152, 18, 228, 207], [37, 49, 273, 205], [19, 127, 260, 121], [18, 171, 223, 18]]];
def('sen9', 'color', { ok: not((w, c) => noDbl(w, c) && [...w].every((x, i, a) => i < 2 || x !== a[i - 2]), ['きっぷ', 'いろ', 'えき']),
  gen(a, R, { K }) { const c = [...a];
    // 線の順：となりどうしは別の線、同じ乗りかえ駅は同じ字のときだけ
    let q = null; for (let t = 0; t < 200 && !q; t++) { const s = [R.int(0, 3)], u = {}; for (const x of c) { const l = s[s.length - 1], o = R.shuffle(seq(4)).find(j => { if (j === l) return false; const p = pk(l, j); return u[p] ? u[p] === x : !Object.values(u).includes(x); }); if (o == null) break; u[pk(l, o)] = x; s.push(o); } if (s.length === c.length + 1 && new Set(s).size > 2) q = { s, u }; } if (!q) return null;
    const fx = R.int(0, 1), fy = R.int(0, 1), ln = R.shuffle(R.pick(MAP9)).map(l => l.map((v, i) => (i % 2 ? (fy ? 230 - v : v) : (fx ? 300 - v : v)))), xs = PAIR.map(([x, y]) => cross(ln[x], ln[y])), ends = ln.flatMap(l => [[l[0], l[1]], [l[2], l[3]]]);
    const dc = fill(R, K, c, 14); return { ln, st: [...xs.map((p, i) => [...p, q.u[i] || dc[i]]), ...ends.map((p, i) => [...p, dc[6 + i]])], k: R.shuffle(N4), s: q.s }; },
  solve: d => [d.s.slice(1).map((x, i) => { const p = cross(d.ln[d.s[i]], d.ln[x]), p2 = cross(d.ln[x], d.ln[d.s[i]]), z = d.st.find(v => [p, p2].some(w => Math.hypot(v[0] - w[0], v[1] - w[1]) < 3)); return z ? z[2] : ''; }).join('')],
  hints(d, a) { const n = d.s.map(i => d.k[i]); return ['切符の帯の色は、乗った線の色。けれど路線図のほうは、色がすっかりあせている。', `色の物をカメラに映すと、同じ色の線に、色がもどる。切符では、はじめが${n[0]}の線、つぎが${n[1]}の線。乗りかえられるのは、その2本が交わる駅だけ。そこが1文字目。同じように、乗りかえた駅の字を順に読む。`, head(a)]; },
  view: (d, h, th) => say(th, '色のあせた路線図と、乗りつぎの切符。旅の人は、乗りかえた駅の名を、順に覚えている。') + `<p class="tk9"><i>🎫</i>${d.s.map(i => `<b style="background:${COL[d.k[i]]}"></b>`).join('<em>▶</em>')}</p>` + cam('sen9')(`<svg class="cs-svg" viewBox="0 0 300 230" width="300" height="230" role="img" aria-label="路線図"><rect width="300" height="230" rx="4" fill="#fbf6e6"/>${d.ln.map((l, i) => `<path class="ln9" data-k="${d.k[i]}" style="--c:${COL[d.k[i]]}" d="M${l[0]} ${l[1]}L${l[2]} ${l[3]}"/>`).join('')}${d.st.map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="15" fill="#fff" stroke="#4a4438" stroke-width="2.5"/><text x="${x}" y="${y + 6}" text-anchor="middle" font-size="17" font-weight="700" fill="#33291c">${h.esc(c)}</text>`).join('')}</svg>`) });
ON.sen9 = (b, v) => { b.querySelectorAll('.ln9').forEach(e => { if (e.dataset.k === v) e.classList.add('on'); }); };

// ---- カメレオン：先頭が見た色が、1匹ずつ、うしろへ伝わる。全員が、うしろの板と同じ色になれば隠れられる ----
const CHM = '<i class="cm9"></i>';
def('kame9', 'color', { ok: not(len(3, 5), ['いろ', 'たか', 'せんとう', 'いちばん', 'うしろ']),
  gen(a, R) { const n = [...a].length; for (let t = 0; t < 60; t++) { const b = [R.pick(N4)]; while (b.length < n) b.push(R.pick(N4.filter(x => x !== b[b.length - 1]))); if (new Set(b).size < 3 || b.join() === [...b].reverse().join()) continue; return { c: [...a], b, s: R.int(0, 1) }; } return null; },
  // 板の色から、先頭に見せる順を求め、そのとおりに伝えて全員が隠れるかを確かめる
  solve(d) { const line = d.s ? [...d.b].reverse() : d.b; let col = d.b.map(() => ''); [...line].reverse().forEach(v => { col = [v, ...col.slice(0, -1)]; }); return col.join() === line.join() ? [d.c.join('')] : []; },
  hints(d, a) { const line = d.s ? [...d.b].reverse() : d.b; return ['目を開けているのは、先頭の1匹だけ。ほかの仲間は、前のしっぽにさわっている。2回、ちがう色を見せて、くらべてみる。', `色の物をカメラに映すと、先頭がその色になり、前の色は、1匹うしろへ伝わる。全員が、背中の板と同じ色になれば隠れられる。先に見せた色ほど、うしろへ行くので、はじめに見せるのは、列のおしりの板の${line[line.length - 1]}。隠れると、板の字が見える。左から読む。`, head(a)]; },
  view: (d, h, th) => say(th, 'カメレオンの列を、タカがねらっている。板には、字が隠してある。') + cam('kame9')(`<div class="ka9"><i class="tk9k9">🦅</i><div class="rw9${d.s ? ' rv9' : ''}" data-b="${d.b.join('')}" data-s="${d.s}">${d.c.map((c, i) => { const f = i === (d.s ? d.c.length - 1 : 0); return `<span style="--b:${COL[d.b[i]]}"><b data-c="${h.esc(c)}"></b>${CHM}${f ? '<svg class="ey9" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8.5" fill="#fff" stroke="#1c1712" stroke-width="2"/><circle cx="7.500" cy="10" r="4.500" fill="#1c1712"/></svg>' : ''}</span>`; }).join('')}</div></div>`) });
ON.kame9 = (b, v) => { if (!once(b, v) || b.classList.contains('ok9')) return; const r = b.querySelector('.rw9'), sp = [...r.children], L = r.dataset.s === '1' ? [...sp].reverse() : sp, col = [v, ...L.map(e => e.dataset.k || '')]; L.forEach((e, i) => { e.dataset.k = col[i]; e.style.setProperty('--k', COL[col[i]] || '#d9d2c0'); }); const bg = [...r.dataset.b]; if (sp.every((e, i) => e.dataset.k === bg[i])) { b.classList.add('ok9'); r.querySelectorAll('b').forEach(e => { e.textContent = e.dataset.c; }); } };

addAny(`neon9|つかない管|ネオンの看板|ネオンの看板。つかない管を、直してほしいという。|ネオンの看板が、立てかけてある。灯りの入る時間には、まだ早い。|4
tsuki9|月の絵日記|月の絵日記とこよみ|日付の落ちた、月の絵日記。どの夜も、窓の下のこよみの中にある。|月ばかり描いた絵日記がある。毎晩、同じ窓から見たものらしい。|5
yado9|鍵の棚|宿の模型と鍵の棚|宿の窓と、鍵の棚。出かける客は、ここに鍵を預けていく。今夜は、いるはずのない客がいるという。|宿の模型と、鍵の棚がある。模型の窓には、豆電球が入っている。|4
mado9|夜の窓|窓と床の字|窓と、床の字。道順の紙は、背中の壁に貼ってある。|明るい窓の前に、字を書いた床がある。夜は、ちがって見えるらしい。|5
yomi9|夜の帰り道|町の地図|町の地図。夜は、灯りのある角だけを通って、🚶から🏠へ帰る。|町の地図が、広げてある。街灯のしるしは、どこにも描かれていない。|5
nurie9|見習いのぬりえ|色の消えたぬりえ|色の消えたぬりえ。見習いは、いくつか色をまちがえたという。|色の消えたぬりえがある。そばに、赤・黄・緑・青の、からの絵の具皿。|3
hanga9|刷りかけの版画|版画の見本と紙|版画の見本と、刷りかけの紙。題名は、見本どおりに刷れたら入れるという。|版画の道具がある。版は4枚。1枚に、1つの色。|3
sen9|色あせた路線図|色あせた路線図|色のあせた路線図と、乗りつぎの切符。旅の人は、乗りかえた駅の名を、順に覚えている。|古い路線図が、貼ってある。日に焼けて、線の色がみんな同じになっている。|4
kame9|カメレオンの列|カメレオンの列|カメレオンの列を、タカがねらっている。板には、字が隠してある。|カメレオンの置き物が、1列に並んでいる。前のしっぽに、手をのせて。|4`);
