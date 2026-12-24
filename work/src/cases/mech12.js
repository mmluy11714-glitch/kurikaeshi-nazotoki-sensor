// 既存の謎に、端末の機能を足した別版（2026-12-24）。元の謎と同じ話には出ない（kin）。名前の末尾は 12
import { TOYS } from '../ui/toy.js';
import { MECH, head } from './mech.js';
import { def as def7, ON, addAny, wrap, fill, say, seq, len, MORE, DRIVE, GRP, NEED, LAB, emit } from './mech7.js';

{ // ==== 担当D ====
  // 別版7種：torn12 裏の地図でつなぐ紙（伏せる）／overlay12 灯りと札の影（つまむ）／split12 裏返す穴の紙（伏せる）／plug12 電気の来ている口（充電）
  //          hasty12 紙を回せという言葉（回す）／hastyl12 時刻をいう言葉（時刻）／swap12 音のちがうつぼ（振る）
  const uniq = a => [...new Set(a)], calm = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches);
  const uq = (a, b) => (w, c) => len(a, b)(w, c) && uniq([...w]).length === [...w].length;
  // ヒントの文に、答えの言葉がたまたま入る回は、作り直す
  const def = (id, sense, o) => def7(id, sense, { ...o, gen: (a, ...q) => { const d = o.gen(a, ...q); return d && o.hints(d, a).slice(0, 2).some(t => t.includes(a)) ? null : d; } });
  const btn = (toy, t, at = '') => `<button type="button" class="cs-btn" data-toy="${toy}"${at}>${t}</button>`, hand = t => btn('cs_hand', t);
  // 答えと同じ字数の、ほかの言葉（おとり）。ng(言葉の字の並び) が真の物は使わない
  const words = (a, R, ctx, n, ng = () => false) => { const out = [], L = [...a].length; for (const w of R.shuffle(ctx.dict.list.map(e => e.kana))) { if (out.length >= n) break; if (w !== a && [...w].length === L && ctx.K.ok(w) && !out.includes(w) && !ng([...w])) out.push(w); } return out; };

  // ---- 破れた紙の別版：切り口はまっすぐ。裏の地図でつなぐと、表の字は、左右が逆の順になる ----
  const HT = [13, 34, 55, 76], PW = 42, PH = 88;
  def('torn12', 'face', { kin: 'torn', ok: uq(4, 5),
    gen(a, R, ctx) {
      const t = MECH.torn.gen(a, R, ctx, 4); if (!t) return null; // まざる2枚の字は、元の謎と同じ選び方（別の言葉も作れる字）
      const ed = R.shuffle(seq(16).filter(i => i >> 2 !== i % 4)), k = R.shuffle(seq(8)), of = c => ed[k.indexOf(c)]; let e = 8; if (ed.length < 8) return null;
      // 裏から見るので、左右が入れかわる。-1 は、紙の端（枠の線）
      const ps = t.ps.map(p => ({ c: p.c, l: p.r < 0 ? -1 : of(p.r), r: p.l < 0 ? -1 : of(p.l), e: ed[e++ % ed.length] })), s = ps.map(p => p.c).join('');
      return s.includes(a) || s.includes([...a].reverse().join('')) || ps.some((p, i) => i && ps[i - 1].l >= 0 && ps[i - 1].l === p.r) ? null : { ps };
    },
    // 裏で、左の端から右の端までつながる並びを求め、表へ返す（逆の順）
    solve: d => { const out = [], go = (p, s) => { if (p.r < 0) { if (s.length > 1) out.push([...s].reverse().join('')); return; } d.ps.filter(q => q.l === p.r && !s.includes(q.c)).forEach(q => go(q, [...s, q.c])); }; d.ps.filter(p => p.l < 0).forEach(p => go(p, [p.c])); return out; },
    near: d => [[...MECH.torn12.solve(d)[0]].reverse().join(''), 'それは、裏から見たときの順らしい。'],
    hints: (d, a) => { const s = [...a], x = d.ps.find(p => !s.includes(p.c)).c; return ['切り口は、どれもまっすぐ。字の面には、つなぐ手がかりが無い。紙には、もう1つ面がある。', `裏は、青い川と茶色の道の地図。左に枠の線のある紙から、川と道の高さが両方そろう紙を、右へつないでいく。「${x}」の紙は、べつの地図。つながったら、表に返す。裏と表では左右が逆なので、字の順も逆になる。`, head(a)]; },
    view: (d, h, th) => {
      const ln = (y1, y2) => `M-1 ${y1}C${PW * 0.5} ${y1} ${PW * 0.5} ${y2} ${PW + 1} ${y2}`;
      const back = p => { const l = p.l < 0 ? p.e : p.l, r = p.r < 0 ? p.e : p.r, rv = ln(HT[l >> 2], HT[r >> 2]), rd = ln(HT[l % 4], HT[r % 4]); return `<svg class="bk_d12" viewBox="0 0 ${PW} ${PH}" width="${PW}" height="${PH}" aria-hidden="true"><rect width="${PW}" height="${PH}" fill="#e6ecc9"/><path d="M0 1.5H${PW}M0 ${PH - 1.5}H${PW}" stroke="#5a4326" stroke-width="3"/><path d="${rv}" fill="none" stroke="#2f78b7" stroke-width="8"/><path d="${rd}" fill="none" stroke="#fffaf0" stroke-width="7"/><path d="${rd}" fill="none" stroke="#8a4b1c" stroke-width="4" stroke-dasharray="6 3"/>${p.l < 0 ? `<path d="M3 0V${PH}" stroke="#5a4326" stroke-width="6"/>` : ''}${p.r < 0 ? `<path d="M${PW - 3} 0V${PH}" stroke="#5a4326" stroke-width="6"/>` : ''}</svg>`; };
      return say(th, 'まっすぐに切られた、字の紙。') + wrap('torn12', `<div class="tr_d12">${d.ps.map(p => `<button type="button" data-toy="cs_torn_d12"><b>${h.esc(p.c)}</b>${back(p)}</button>`).join('')}</div>`, hand('👆 裏返す'));
    } });
  ON.torn12 = b => { b.classList.toggle('on'); const t = b.querySelector('.tr_d12'); if (t.animate && !calm()) t.animate([{ transform: 'perspective(700px) rotateY(80deg)' }, { transform: 'none' }], 320); };
  TOYS.cs_torn_d12 = el => { const a = el.parentNode.querySelector('.now'); if (!a) { el.classList.add('now'); return; } a.classList.remove('now'); if (a === el) return; const m = document.createElement('i'); a.before(m); el.before(a); m.replaceWith(el); };

  // ---- 重ね紙の別版：灯りの前の、穴のあいた札。影の大きさは、灯りとの近さで変わる ----
  const GP = 36, CH = 49.5, turn = ([x, y], q) => { for (let i = 0; i < q; i++) [x, y] = [-y, x]; return [x, y]; }, D8 = [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]];
  const spot = (o, q, S) => { const [x, y] = turn(o, q); return (3 + y * S) * 7 + 3 + x * S; };
  const cardP = (k, s, n) => 'M' + [[-CH + n, -CH], [CH, -CH], [CH, CH], [-CH, CH], [-CH, -CH + n]].map(p => turn(p, k).map(v => +(v * s).toFixed(1)).join(' ')).join('L') + 'z';
  const CNR = ['左上', '右上', '右下', '左下'];
  def('overlay12', '', { kin: 'overlay', ok: len(3, 6),
    gen(a, R, ctx) {
      const c = [...a], L = c.length, S = R.pick([2, 3]), q = R.int(1, 3), hc = R.int(0, 3), off = R.shuffle(D8).slice(0, L), at = off.map(o => spot(o, q, S)).sort((x, y) => x - y), ot = off.map(o => spot(o, q, 5 - S)).sort((x, y) => x - y);
      // 向きは合っていて、大きさだけがちがう所にも、別の言葉を置く
      const [f] = words(a, R, ctx, 1, w => w.some((x, i) => x === c[i])); if (!f) return null; const dc = fill(R, ctx.K, c, 45), g = seq(49).map(i => dc[i % dc.length]); at.forEach((p, i) => { g[p] = c[i]; }); ot.forEach((p, i) => { g[p] = [...f][i]; });
      const rd = (Q, Z) => off.map(o => spot(o, Q, Z)).sort((x, y) => x - y).map(p => g[p]).join(''); for (const Z of [2, 3]) for (let Q = 0; Q < 4; Q++) if ((Z !== S || Q !== q) && rd(Q, Z) === a) return null;
      return { g, off, hc, tc: (hc + q) % 4, S };
    },
    solve: d => [d.off.map(o => spot(o, (d.tc - d.hc + 4) % 4, d.S)).sort((x, y) => x - y).map(p => d.g[p]).join('')],
    near: d => [d.off.map(o => spot(o, (d.tc - d.hc + 4) % 4, 5 - d.S)).sort((x, y) => x - y).map(p => d.g[p]).join(''), '影のふちが、赤い線と合っていないようだ。'],
    hints: (d, a) => ['壁の赤い線は、前に影のふちをなぞったあと。いまの影とは、大きさも、欠けた角の場所もちがう。', `灯りを札に近づけるほど、影は大きくなる。札を回して、欠けた角を${CNR[d.tc]}にし、影のふちが赤い線と重なる大きさに合わせる。影の中の、光のもれた${d.off.length}つの穴の字を、上の段の左から読む。`, head(a)],
    view: (d, h, th) => say(th, '灯りの前の札。壁の赤い線は、影のあと。') + `<div class="ol_d12" style="--s:1.3;--r:0deg" data-r="0"><svg class="cs-svg" viewBox="0 0 300 300" width="300" height="300" role="img" aria-label="札の影が落ちた、字の壁"><rect width="300" height="300" rx="6" fill="#f7e6b8"/>${d.g.map((c, i) => `<text x="${150 + (i % 7 - 3) * GP}" y="${158 + (Math.floor(i / 7) - 3) * GP}" text-anchor="middle" font-size="21" font-weight="700" fill="#33220e">${h.esc(c)}</text>`).join('')}<g transform="translate(150 150)"><path class="sh_d12" d="${cardP(d.hc, 1, 14)}${d.off.map(([x, y]) => `M${x * GP - 6.5} ${y * GP - 6.5}h13v13h-13z`).join('')}" fill="#2c2a36" fill-opacity=".94" fill-rule="evenodd"/><path d="${cardP(d.tc, d.S, 14)}" fill="none" stroke="#e2442e" stroke-width="4" stroke-dasharray="10 6"/></g></svg><p class="sl_d12"><span>灯り</span><small>遠く</small><input type="range" data-toyin="cs_lamp_d12" min="120" max="320" value="130" aria-label="灯りの場所"><small>近く</small></p><p class="cs-c cs-sb">${btn('cs_card_d12', '↻ 札を回す')}</p></div>` });
  const lampSet = (b, s) => { s = Math.max(1.2, Math.min(3.2, s)); [2, 3].forEach(v => { if (Math.abs(s - v) < 0.07) s = v; }); b.style.setProperty('--s', s); b.querySelector('input').value = s * 100; };
  TOYS.cs_lamp_d12 = el => lampSet(el.closest('.ol_d12'), el.value / 100);
  TOYS.cs_card_d12 = el => { const b = el.closest('.ol_d12'), r = +b.dataset.r + 1; b.dataset.r = r; b.style.setProperty('--r', `${r * 90}deg`); };
  MORE.push(root => { // 2本指でひろげる・つまむ（1本なら、まん中から外へ引く）。PC のタッチパッドのつまむ動きも
    const P = new Map(); let g = null; const dist = () => { const [a, b] = [...P.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); }, far = (el, e) => { const r = el.getBoundingClientRect(); return Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2); };
    root.addEventListener('pointerdown', e => { const el = e.target.closest && e.target.closest('.ol_d12 svg'); if (!el) return; if (e.isPrimary) P.clear(); P.set(e.pointerId, [e.clientX, e.clientY]); const b = el.closest('.ol_d12'); g = { el, b, s: +b.style.getPropertyValue('--s'), d: P.size === 2 ? dist() : 0, r: far(el, e) }; });
    addEventListener('pointermove', e => { if (!P.has(e.pointerId)) return; P.set(e.pointerId, [e.clientX, e.clientY]); if (g) lampSet(g.b, g.s + (g.d ? (dist() - g.d) / 90 : (far(g.el, e) - g.r) / 60)); });
    ['pointerup', 'pointercancel'].forEach(k => addEventListener(k, e => { if (P.delete(e.pointerId)) g = null; }));
    root.addEventListener('wheel', e => { const b = e.ctrlKey && e.target.closest('.ol_d12'); if (!b) return; e.preventDefault(); lampSet(b, +b.style.getPropertyValue('--s') - e.deltaY / 100); }, { passive: false });
  });

  // ---- ふた部屋で1問の別版：角と切りこみ。落ちている紙は裏返しで、回すだけでは両方は合わない ----
  // 紙の形：k 欠けた角（0左上 1右上 2右下 3左下）、e 三角の切りこみのある辺（0上 1右 2下 3左）。並べる順は、回して→裏返す、のどちらでも同じに扱う
  const rc = (i, q, f) => { let r = i >> 2, c = i & 3; if (f) c = 3 - c; for (let k = 0; k < q; k++) [r, c] = [c, 3 - r]; return r * 4 + c; }, shp = ([k, e], q, f) => (f ? [(5 - k) % 4, (4 - e) % 4] : [k, e]).map(v => (v + q) % 4), same = (a, b) => a[0] === b[0] && a[1] === b[1];
  def('split12', 'face', { kin: 'split', far: 'sheet', ok: len(3, 6),
    gen(a, R, { K }) {
      const c = [...a], L = c.length; for (let t = 0; t < 60; t++) {
        const at = R.shuffle(seq(16)).slice(0, L).sort((x, y) => x - y); if (at[L - 1] - at[0] < L + 2) continue; const dc = fill(R, K, c, 16 - L); let k = 0; const face = seq(16).map(i => (at.includes(i) ? c[at.indexOf(i)] : dc[k++]));
        const k0 = R.int(0, 3), P = [k0, R.pick([k0, (k0 + 3) % 4])], q = R.int(0, 3), S = seq(16).map(i => [i % 4, i >> 2]).find(s => same(shp(s, q, 1), P)), holes = seq(16).filter(i => at.includes(rc(i, q, 1)));
        // 裏返さずに、角だけを合わせて読んだときも、答えにならない
        const q2 = (P[0] - S[0] + 4) % 4, no = holes.map(i => rc(i, q2, 0)).sort((x, y) => x - y); if (no.join() === at.join() || no.filter(i => at.includes(i)).length > L - 2) continue;
        return { face, holes, P, S, hcut: `x sk_d12 s${S.join('')}_d12` }; // hcut：別の場所に落ちている紙（mech5.js の sheetHtml）の形にも使う
      } return null;
    },
    solve: d => uniq([0, 1].flatMap(f => seq(4).filter(q => same(shp(d.S, q, f), d.P)).map(q => d.holes.map(i => rc(i, q, f)).sort((x, y) => x - y).map(i => d.face[i]).join('')))),
    hints: (d, a) => { const e = ['上', '右', '下', '左']; return ['紙のふちには、欠けた角と、三角の切りこみ。もう1枚の紙と合わせるための形だとしたら、その1枚は、この部屋には無い。', `入口か、人のいる場所に、四角い穴のあいた紙が落ちている。欠けた角は${CNR[d.P[0]]}、三角は${e[d.P[1]]}のふち。穴の紙は、どう回しても、両方は合わない。裏返してから回して重ね、穴の字を、上の段の左から読む。`, head(a)]; },
    view: (d, h, th) => {
      const pg = `<div class="pg pz_d12 s${d.P.join('')}_d12">${d.face.map(c => `<b>${h.esc(c)}</b>`).join('')}</div>`; if (h.found === false) return say(th, '字の書かれた紙が、1枚だけ。') + `<div class="cs-ovl">${pg}</div>`;
      return say({}, '字の紙と、手帳にはさんでおいた、穴のあいた紙。') + wrap('split12', `<div class="cs-ovl" data-q="0">${pg}<div class="sh c${d.hcut}">${seq(16).map(i => `<i class="${d.holes.includes(i) ? 'o' : ''}"></i>`).join('')}</div></div>`, `${hand('👆 裏返す')} ${btn('cs_ovl_d12', '↻ 回す', ' data-k="q"')} ${btn('cs_ovl_d12', '重ねる', ' data-k="on" aria-pressed="false"')}`);
    } });
  const place = (b, q) => { b.dataset.q = q; b.querySelector('.sh').style.rotate = `${q * 90}deg`; };
  ON.split12 = b => { const o = b.querySelector('.cs-ovl'), s = o && o.querySelector('.sh'); if (!s) return; s.style.transition = 'none'; s.classList.toggle('fl_d12'); place(o, -o.dataset.q); void s.offsetWidth; s.style.transition = ''; }; // 画面の左右に裏返す
  TOYS.cs_ovl_d12 = el => { const b = el.closest('.cs-sens').querySelector('.cs-ovl'); if (el.dataset.k === 'q') { place(b, +b.dataset.q + 1); return; } const on = b.classList.toggle('on'); el.textContent = on ? 'はずす' : '重ねる'; el.setAttribute('aria-pressed', String(on)); };

  // ---- 部品と差しこみ口の別版：同じ形の口が2つずつ。電気の来ているほうは、充電すると分かる ----
  const rv = p => (p & 1) * 8 + (p & 2) * 2 + (p & 4) / 2 + (p & 8) / 8;
  def('plug12', 'charge', { kin: 'plug', ok: uq(3, 5),
    gen(a, R, ctx) {
      const c = [...a], L = c.length, [f] = words(a, R, ctx, 1, w => uniq(w).length < L || w.some(x => c.includes(x))); if (!f) return null;
      const P = [], N = R.shuffle([1, 2, 3, 4, 5, 7, 8, 10, 11, 12, 13, 14, 6, 9].slice(0, 12)); for (const p of N) if (P.length < L && !P.includes(rv(p))) P.push(p); if (P.length < L) return null;
      // 電気は来ているが、部品を回さずに見たときの形の口も、2つまぜる（灯りのついた字を並べるだけでは、読めない）
      const X = R.shuffle(P).slice(0, 2).map(rv), dc = fill(R, ctx.K, c.concat([...f]), 2), so = R.shuffle([...c.map((x, i) => ({ c: x, p: P[i], v: 1 })), ...[...f].map((x, i) => ({ c: x, p: P[i], v: 0 })), ...X.map((p, i) => ({ c: dc[i], p, v: 1 }))]);
      const s = so.map(x => x.c).join(''), lit = so.filter(x => x.v).map(x => x.c).join(''); return s.includes(a) || lit.includes(a) || so.filter(x => c.includes(x.c)).map(x => x.c).join('') === a ? null : { so, m: P.map(rv) };
    },
    solve: d => { const r = d.m.map(m => d.so.filter(x => x.v && x.p === rv(m))); return r.every(x => x.length === 1) ? [r.map(x => x[0].c).join('')] : []; },
    near: d => [d.m.map(m => d.so.find(x => !x.v && x.p === rv(m)).c).join(''), 'その口には、電気が来ていないらしい。'],
    hints: (d, a) => { const [x, y] = d.so.filter(q => q.p === rv(d.m[0])).map(q => q.c); return ['差しこみ口を、形で見くらべる。まったく同じ形の口が、2つずつある。', `部品をくるりと回して、足を下に向ける（左右の並びも逆になる）。左はしの部品に合う形は「${x}」と「${y}」。端末に電気をつなぐと、壁にも電気が来て、片方だけランプがともる。ともったほうの字を、左の部品から順に読む。`, head(a)]; },
    view: (d, h, th) => {
      const part = m => `<button type="button" data-toy="cs_part_d12" aria-label="部品"><svg viewBox="0 0 56 50" width="56" height="50" aria-hidden="true"><g fill="#8f9bb0" stroke="#2f3a4c" stroke-width="1.5"><rect x="4" y="26" width="48" height="20" rx="3"/>${[8, 4, 2, 1].map((b, k) => `<rect x="${6 + k * 11.6}" y="${m & b ? 4 : 17}" width="9" height="${m & b ? 24 : 11}" rx="1.5"/>`).join('')}</g><path d="M22 36h12" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg></button>`;
      return say(th, '壁の差しこみ口と、逆さに置かれた部品。') + wrap('plug12', `<div class="pt_d12">${d.m.map(part).join('')}</div><div class="so_d12" style="--n:${d.so.length === 10 ? 5 : 4}">${d.so.map(x => `<span class="${x.v ? 'v_d12' : ''}"><svg viewBox="0 0 56 40" width="54" height="39" aria-hidden="true"><rect x="1" y="1" width="54" height="38" rx="4" fill="#5f6b80"/>${[8, 4, 2, 1].map((b, k) => `<rect x="${5.6 + k * 11.6}" y="0" width="10" height="${x.p & b ? 29 : 14}" fill="#f4f7fb"/>`).join('')}</svg><i></i><b>${h.esc(x.c)}</b></span>`).join('')}</div>`, hand('🔌 充電'));
    } });
  ON.plug12 = b => { b.classList.toggle('on'); };
  TOYS.cs_part_d12 = el => { const r = (+el.dataset.r || 0) + 180; el.dataset.r = r; el.querySelector('svg').style.transform = `rotate(${r}deg)`; };

  // ---- 早とちり（マス目）の別版：はじめに読める言葉は「紙を回せ」。番号はガラスに書いてあって、動かない ----
  GRP.turn_d12 = 't'; NEED.add('turn_d12'); LAB.turn_d12 = '📱 回す';
  DRIVE.turn_d12 = b => { const s = /iP(hone|ad|od)|Mac/.test(navigator.userAgent) ? -1 : 1; return DRIVE.mot(b, a => { if (Math.hypot(a.x, a.y) < 5) return; emit(b, { w: 180 - Math.atan2(-a.x * s, -a.y * s) * 180 / Math.PI, scr: (window.screen && screen.orientation && screen.orientation.angle) || 0 }); }); };
  const HO = { 3: [['さかさ', 2]], 4: [['さかさま', 2], ['さかさに', 2]], 5: [['みぎまわり', 1], ['さかさまに', 2]], 6: [['ひだりまわり', 3], ['みぎにまわす', 1], ['みぎへまわす', 1], ['さかさにする', 2]] }, HT12 = ['', '右へ1回', '2回', '左へ1回'];
  const r5 = (i, q) => { let r = Math.floor(i / 5), c = i % 5; for (let k = 0; k < q; k++) [r, c] = [c, 4 - r]; return r * 5 + c; }, under = (d, q) => d.m.map(p => d.g[r5(p, (4 - q) % 4)]).join(''); // 紙を右へ q 回まわしたとき、番号の下に来る字
  def('hasty12', 'turn_d12', { kin: 'hasty', ok: len(3, 6),
    gen(a, R, ctx) {
      const L = [...a].length, [o, T] = R.pick(HO[L]), f = words(a, R, ctx, 2); if (f.length < 2) return null; const w = ['', '', '', '']; w[0] = o; w[T] = a; w.forEach((x, q) => { if (!x) w[q] = f.pop(); }); // どの向きでも、言葉になる
      const orb = R.shuffle([0, 1, 2, 3, 6, 7]).slice(0, L), m = R.shuffle(orb).map(p => r5(p, R.int(0, 3))), dc = R.shuffle(ctx.K.G.slice(0, 45)), g = seq(25).map(i => dc[i]);
      m.forEach((p, k) => w.forEach((x, q) => { g[r5(p, (4 - q) % 4)] = [...x][k]; })); return { g, m };
    },
    solve: d => { const o = under(d, 0), x = HO[d.m.length].find(y => y[0] === o); return x ? [under(d, x[1])] : []; },
    near: d => [under(d, 0), 'それは、答えではないらしい。'],
    hints: (d, a) => { const o = under(d, 0), T = HO[d.m.length].find(y => y[0] === o)[1]; return ['番号のとおりに読むと、もう言葉になっている。けれど、それは物の名前だろうか。番号はガラスの上、字は紙の上にある。', `はじめに出る「${o}」は、次にすること。紙を${HT12[T]}回すと、番号の輪の下に、別の字が来る。もう一度、番号の順に読む。ほかの向きでも言葉になるが、それは言われていない向き。`, head(a)]; },
    view: (d, h, th) => say(th, '字の紙に、番号を書いたガラスがのせてある。') + wrap('hasty12', `<div class="hs_d12" data-a="0"><div class="pp_d12">${d.g.map(c => `<b>${h.esc(c)}</b>`).join('')}</div><div class="gl_d12" aria-hidden="true">${seq(25).map(i => { const k = d.m.indexOf(i); return `<span>${k < 0 ? '' : `<i><u>${k + 1}</u></i>`}</span>`; }).join('')}</div></div>`, `紙を ${btn('cs_turn_d12', '↺', ' data-k="-1" aria-label="左へ回す"')} ${btn('cs_turn_d12', '↻', ' data-k="1" aria-label="右へ回す"')}`) });
  const turnTo = (b, p, m) => { const e = b.querySelector('.hs_d12'); e.style.setProperty('--p', `${p}deg`); e.style.setProperty('--m', `${m}deg`); };
  // v.w：端末を右へ回した角度。紙と字は端末といっしょに回り、番号のガラスは、いつも上を向く。中途はんぱな角度では、動かさない
  ON.hasty12 = (b, v) => { if (!v) return; const e = b.querySelector('.hs_d12'), o = +e.dataset.a, w = o + ((v.w / 90 - o) % 4 + 6) % 4 - 2, a = Math.round(w); if (Math.abs(w - a) > 0.35) return; e.dataset.a = a; turnTo(b, -v.scr, -a * 90 - v.scr); };
  TOYS.cs_turn_d12 = el => { const b = el.closest('.cs-sens'), e = b.querySelector('.hs_d12'), a = +e.dataset.a + +el.dataset.k; e.dataset.a = a; turnTo(b, a * 90, 0); };

  // ---- 早とちり（書きつけ）の別版：赤い点の言葉は、時刻。その時刻の日の光が、答えの字に当たる ----
  const TM = { 3: { いちじ: 13, さんじ: 15, ろくじ: 6, しちじ: 7, はちじ: 8 }, 4: { いちじに: 13, さんじに: 15, しちじに: 7, はちじに: 8, じゅうじ: 10, ごごにじ: 14, ごごよじ: 16, あさくじ: 9 }, 5: { ごごいちじ: 13, ごごさんじ: 15, あさしちじ: 7, あさはちじ: 8, じゅうにじ: 12, じゅうじに: 10, ごごにじに: 14, ごごよじに: 16, あさくじに: 9 }, 6: { ごごいちじに: 13, ごごさんじに: 15, あさしちじに: 7, あさはちじに: 8, じゅうにじに: 12, じゅういちじ: 11 } }, BW = 9, BH = 5;
  const cell = (s, t) => { const x = s[0] + t - 6; return x >= 0 && x < BW ? s[1] * BW + x : -1; }, sun = (d, t) => d.s.map(s => cell(s, t)), clk = t => (t < 5 ? `夜中の${t || 12}時` : t < 12 ? `午前${t}時` : t === 12 ? '正午' : t < 18 ? `午後${t - 12}時` : `夜の${t - 12}時`);
  def('hastyl12', '', { kin: 'hastyl', ok: len(3, 6),
    gen(a, R, ctx) {
      const c = [...a], L = c.length, [o, T] = R.pick(Object.entries(TM[L])), [f] = words(a, R, ctx, 1); if (!f) return null;
      for (let t = 0; t < 80; t++) {
        const W = 5, x0 = R.int(Math.max(0, T - 6 - 6), Math.min(BW - W, T - 6 + 5)) - (T - 6), s = R.shuffle(seq(W * BH)).slice(0, L).sort((x, y) => x - y).map(i => [x0 + i % W, Math.floor(i / W)]), at = s.map(q => cell(q, T)); if (at.some(p => p < 0) || new Set(s.map(q => q[1])).size < 3) continue;
        // 別の時刻の光も、1つは別の言葉になる
        const T2 = R.shuffle(seq(12).map(i => i + 6)).find(h => h !== T && s.every(q => cell(q, h) >= 0 && !at.includes(cell(q, h)))); if (T2 == null) continue; const a2 = s.map(q => cell(q, T2));
        const free = seq(BW * BH).filter(i => !at.includes(i) && !a2.includes(i)), rd = R.shuffle(free).slice(0, L).sort((x, y) => x - y), dc = R.shuffle(ctx.K.G.slice(0, 45)), g = seq(BW * BH).map(i => dc[i]);
        at.forEach((p, i) => { g[p] = c[i]; }); a2.forEach((p, i) => { g[p] = [...f][i]; }); rd.forEach((p, i) => { g[p] = [...o][i]; }); if (g.join('').includes(a)) continue; return { g, r: rd, s };
      } return null;
    },
    solve: d => { const T = TM[d.r.length][d.r.map(i => d.g[i]).join('')]; return T ? [sun(d, T).map(p => d.g[p] || '？').join('')] : []; },
    near: d => [d.r.map(i => d.g[i]).join(''), 'それは、名前ではなく、時刻らしい。'],
    hints: (d, a) => { const o = d.r.map(i => d.g[i]).join(''); return ['赤い点の字を順に読むと、言葉になる。けれど、それは物の名前だろうか。下には、時計がある。', `赤い点は「${o}」。時計を${clk(TM[d.r.length][o])}に合わせると、窓から入る光が動く。光の当たった${d.r.length}字を、上の行の左から順に読む。`, head(a)]; },
    view: (d, h, th) => { const now = new Date().getHours(); return say(th, '窓ぎわの書きつけ。赤い点と、日の光。') + `<div class="su_d12${now > 5 && now < 18 ? '' : ' nt_d12'}" data-s="${d.s.map(s => s.join('.')).join()}"><div class="no_d12">${d.g.map((c, i) => `<b class="${[d.r.includes(i) ? 'rd_d12' : '', now > 5 && now < 18 && sun(d, now).includes(i) ? 'li_d12' : ''].join(' ').trim()}"><span>${h.esc(c)}</span></b>`).join('')}</div><p class="ck_d12"><i>🕰</i><em>${clk(now)}</em></p><input type="range" data-toyin="cs_sun_d12" min="0" max="23" value="${now}" aria-label="時計"></div>`; } });
  TOYS.cs_sun_d12 = el => { const b = el.closest('.su_d12'), t = +el.value, day = t > 5 && t < 18, p = day ? b.dataset.s.split(',').map(s => cell(s.split('.').map(Number), t)) : []; b.classList.toggle('nt_d12', !day); b.querySelector('em').textContent = clk(t); b.querySelectorAll('.no_d12 b').forEach((e, i) => e.classList.toggle('li_d12', p.includes(i))); };

  // ---- 入れかわったつぼの別版：揺らすと、中身の音がする。ラベルと音の合わないつぼどうしが、入れかわっている ----
  const JAR = ['塩', '砂糖', '小麦粉', '水', '油', '牛乳', '豆', 'あめ玉', 'ビー玉'], SND = ['サラサラ', 'チャプン', 'コロコロ'], cls = i => Math.floor(i / 3), inn = (d, i) => { const p = d.pr.find(x => x.includes(i)); return p ? p[0] + p[1] - i : i; };
  def('swap12', 'shake', { kin: 'swap', ok: len(3, 6),
    gen(a, R, { K }) {
      const c = [...a], u = uniq(c), k = seq(3).map(i => R.shuffle(seq(3).map(j => i * 3 + j))), pr = [[k[0][0], k[1][0]], [k[1][1], k[2][0]], [k[2][1], k[0][1]]].map(p => R.shuffle(p)), at = R.shuffle(seq(9)).slice(0, u.length), dc = fill(R, K, c, 9), g = seq(9).map(i => (at.includes(i) ? u[at.indexOf(i)] : dc[i])), z = R.shuffle(seq(9));
      const d = { g, z, pr, s: seq(9).map(i => 0) }; d.s = seq(9).map(i => cls(inn(d, i))); d.m = c.map(x => inn(d, g.indexOf(x))); delete d.pr;
      if (d.m.filter((m, i) => g[m] !== c[i]).length < 2 || z.map(i => g[i]).join('').includes(a)) return null; return d; // g・s は物の番号の順、z は棚の並び、m は取り出す物
    },
    // ラベルと音がちがい、たがいに相手の音で鳴るつぼが、1つに決まる
    solve: d => { const t = seq(9).map(i => (cls(i) === d.s[i] ? [i] : seq(9).filter(j => cls(j) === d.s[i] && d.s[j] === cls(i)))); if (t.some(x => x.length !== 1)) return []; return [d.m.map(m => d.g[t.findIndex(x => x[0] === m)]).join('')]; },
    near: d => [d.m.map(m => d.g[m]).join(''), 'ラベルどおりの物が、入っているとはかぎらない。'],
    hints: (d, a) => { const i = d.m.find(m => cls(m) !== d.s[m]), j = seq(9).find(q => cls(q) === d.s[i] && d.s[q] === cls(i)); return ['ふたを開けなくても、中身のことが分かる方法がある。ラベルは、あとからはりかえた物。', `つぼを揺らして、音を聞く。「${JAR[i]}」のつぼは${SND[d.s[i]]}、「${JAR[j]}」のつぼは${SND[d.s[j]]}。どちらもラベルと音が合わないので、この2つが入れかわっている。残りの2組も、同じように見つける。紙の上の物が、本当に入っているつぼの字を、左から順に読む。`, head(a)]; },
    view: (d, h, th) => say(th, '9つのつぼと、取り出したい物の紙。') + `<p class="mm7 od_d12">${d.m.map(m => `<b>${JAR[m]}</b>`).join('<i>→</i>')}</p>` + wrap('swap12', `<p class="me_d12">ラベルを2枚ずつ、3組、入れかえた。</p><div class="ja_d12">${d.z.map((i, n) => `<span style="--k:${n}"><i>${JAR[i]}</i><b>${h.esc(d.g[i])}</b><small class="q${d.s[i]}_d12">${SND[d.s[i]]}</small></span>`).join('')}</div>`, hand('👆 揺らす')) });
  ON.swap12 = b => { b.classList.add('on'); b.classList.remove('go_d12'); void b.offsetWidth; b.classList.add('go_d12'); };

  addAny(`torn12|切られた紙|切られた字の紙|まっすぐに切られた、字の紙。|細長く切られた紙が、ならべてある。1枚だけ、めくれた裏に、青い線が見えた。|4
overlay12|影をなぞった線|灯りの前の札|灯りの前の札。壁の赤い線は、影のあと。|灯りの前に、穴のあいた札がつるしてある。だれかが壁に、影のふちを赤くなぞっている。|4
split12|切りこみのある紙|切りこみのある字の紙|字の書かれた紙が、1枚だけ。ふちに、切りこみがある。|字の書かれた紙が、1枚だけ置いてある。ふちの形が、どこか、はんぱだ。|5
plug12|壁の差しこみ口|壁の差しこみ口|壁の差しこみ口と、逆さに置かれた部品。|壁に、同じような差しこみ口が、いくつも並んでいる。口のランプは、どれも消えている。|5
hasty12|ガラスの番号|ガラスをのせた紙|字の紙に、番号を書いたガラスがのせてある。|字の紙の上に、ガラスがのせてある。紙だけは、くるくると回るようだ。|4
hastyl12|窓ぎわの書きつけ|窓ぎわの書きつけ|窓ぎわの書きつけ。赤い点と、日の光。|窓ぎわに、書きつけが置いてある。昼のあいだは、格子のすき間から、日の光が点々と落ちるらしい。|4
swap12|いたずらなラベル|ラベルのついたつぼ|9つのつぼと、取り出したい物の紙。|棚に、つぼが並んでいる。棚が揺れたとき、「水」のつぼから、かたい音がした気がする。|4`);
}
