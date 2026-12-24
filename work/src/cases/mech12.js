// 既存の謎に、端末の機能を足した別版（2026-12-24）。元の謎と同じ話には出ない（kin）。名前の末尾は 12
import { head, MECH } from './mech.js';
import { BANK } from './words.js';
import { def as def7, ON, addAny, wrap, fill, say, seq, len, later, COL, board, LAB, GRP, NEED, DRIVE, emit, MORE } from './mech7.js';
import { TOYS } from '../ui/toy.js';

// 既存の謎に、端末の機能を足した別版（2026-12-24）。書き方は mech8.js と同じ。どれも kin に元の謎の id を書く（同じ話には、元の謎と両方は出ない）
{ // ==== 担当A（息・じっと・拍手） ====
  const calm = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches);
  const box = (id, body, t, more = '') => wrap(id, body, `<button type="button" class="cs-btn" data-toy="cs_hand">${t}</button>${more}`);
  const uniq = a => [...new Set(a)], Hx = { esc: String }, flat = s => { const b = s.replace(/<p class="cs-say">.*?<\/p>/g, ''); return b.replace(/<[^>]*>/g, '').replace(/\s+/g, '') + '|' + b.replace(/<[^>]*>/g, ' ').split(/\s+/).filter(x => /^[ぁ-ん]$/.test(x)).join(''); };
  // 答えの言葉が、ヒントの文や盤の字の並びに、たまたま出る回は作らない
  const def = (id, sense, o) => def7(id, sense, { ...o, gen: (a, ...r) => { const d = o.gen(a, ...r); return d && (o.hints(d, a).slice(0, 2).some(x => x.includes(a)) || flat(o.view(d, Hx, {})).includes(a)) ? null : d; } });
  const uq = (a, b) => (w, c) => len(a, b)(w, c) && uniq([...w]).length === [...w].length;
  // 息は、長く吹くと何度も届く。続けて届いた分は、ひと吹きに数える
  const puff = b => { const t = Date.now(), run = t - (b._e || 0) < 420 && t - (b._p || 0) < 1800; b._e = t; if (run || t - (b._p || 0) < 600) return false; b._p = t; return true; };
  const tx = (x, y, c, s = 20, col = '#33220e') => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${s}" font-weight="700" fill="${col}">${c}</text>`;
  const svg = (w, h, lab, body, cls = '') => `<svg class="cs-svg ${cls}" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${lab}">${body}</svg>`;

  // ==== 息（元：風向きの板）：矢印は無い。葉の動きで、場所ごとの風を知り、まだ動けない帽子の道すじを組み立てる ====
  const GW = 5, GC = 56, LEAF = ['🍁', '🍃', '🌸', '🌼'], xyW = i => [(i % GW) * GC, Math.floor(i / GW) * GC];
  const nb = i => { const x = i % GW, y = Math.floor(i / GW); return [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]].filter(([p, q]) => p >= 0 && q >= 0 && p < GW && q < GW).map(([p, q]) => q * GW + p); };
  def('winds12', 'blow', { kin: 'winds', ok: len(3, 5),
    // t[j]：葉 j のいる所を、はじめから3度の風まで。at：帽子　goal：木
    gen(a, R, { K }) {
      const c = [...a], n = c.length, BR = 3;
      for (let q = 0; q < 300; q++) {
        const p = [R.int(0, GW * GW - 1)]; while (p.length <= n) { const o = nb(p[p.length - 1]).filter(x => !p.includes(x)); if (!o.length) break; p.push(R.pick(o)); } if (p.length <= n) continue;
        const goal = p[n], to = {}, st = []; p.slice(0, n).forEach((x, i) => { to[x] = p[i + 1]; });
        const side = k => { const o = nb(p[k]).filter(x => !p.includes(x) && to[x] == null); if (!o.length) return null; const s = R.pick(o); to[s] = p[k]; st.push(s); return s; };
        if (side(0) == null || side(2) == null || (n === 5 && side(4) == null)) continue;
        while (st.length < 4) { let x = R.pick(seq(GW * GW).filter(i => !p.includes(i) && to[i] == null)), ok = x != null; const s = x; for (let i = 0; i < BR && ok; i++) { const o = nb(x).filter(y => !p.includes(y) && to[y] == null && y !== s); if (!o.length) ok = false; else { to[x] = R.pick(o); x = to[x]; } } if (!ok) break; st.push(s); }
        if (st.length < 4) continue;
        const t = st.map(s => { const o = [s]; for (let i = 0; i < BR; i++) { const x = o[o.length - 1]; o.push(to[x] == null ? x : to[x]); } return o; });
        if (seq(BR + 1).some(i => uniq(t.map(x => x[i])).length < 4)) continue;
        const dc = fill(R, K, c, GW * GW); let k = 0, o = R.shuffle(seq(4)), d = { g: seq(GW * GW).map(i => (i === goal ? '' : p.includes(i) ? c[p.indexOf(i)] : dc[k++])), at: p[0], goal, t: o.map(i => t[i]) };
        if (this.solve(d)[0] === a) return d;
      }
      return null;
    },
    solve(d) { const w = {}; d.t.forEach(t => t.slice(1).forEach((x, i) => { if (x !== t[i]) w[t[i]] = x; })); let x = d.at, o = ''; for (let i = 0; i < 25 && x != null; i++) { if (x === d.goal) return [o]; o += d.g[x]; x = w[x]; } return []; },
    hints(d, a) { const j = d.t.findIndex(t => t.includes(d.at)); return ['帽子は、石にとめられて動かない。けれど、帽子のいる場所を、通っていく物がある。', `風の向きは、場所ごとに決まっている。${LEAF[j]}は帽子の「${d.g[d.at]}」を通って、つぎに「${d.g[d.t[j][d.t[j].indexOf(d.at) + 1]]}」へ行く。帽子も、同じ道を行くはず。その先は、ほかの葉や花の動きで知る。帽子の下の字から、木に着くまでの字を順に読む。`, head(a)]; },
    view(d, h, th) {
      const S = GW * GC, [hx, hy] = xyW(d.at), [gx, gy] = xyW(d.goal);
      return say(th, '見えない風の吹く庭。石をどければ、帽子は字をひろいながら、木まで飛ぶ。') + box('winds12', svg(S, S, '字の書かれた庭と、葉', d.g.map((c, i) => { const [x, y] = xyW(i); return `<rect x="${x + 1}" y="${y + 1}" width="${GC - 2}" height="${GC - 2}" rx="3" fill="${(i % 2) ? '#dcebc3' : '#cfe2b2'}"/>${c ? tx(x + 14, y + 21, h.esc(c), 19) : ''}`; }).join('') + `<text x="${gx + 28}" y="${gy + 42}" text-anchor="middle" font-size="38">🌳</text><text x="${hx + 37}" y="${hy + 39}" text-anchor="middle" font-size="24">👒</text><path d="M${hx + 26} ${hy + 53}q-2 -12 10 -12q14 -1 13 12z" fill="#8b8a85" stroke="#3f3e3b" stroke-width="1.5"/>`
        + d.t.map((t, j) => `<g class="tl_a12" data-t="${t.map(i => xyW(i).map(v => v + 28).join(' ')).join()}"><path d=""/><g class="lf_a12" style="transform:translate(${xyW(t[0])[0]}px,${xyW(t[0])[1]}px)"><circle cx="35" cy="34" r="16" fill="#fffdf6" stroke="#5a7a3c" stroke-width="1.5"/><text x="35" y="42" text-anchor="middle" font-size="22">${LEAF[j]}</text></g></g>`).join('')) + '<p class="br_a12" data-i="0"><i>💨</i><i>💨</i><i>💨</i></p>', '👆 吹く');
    } });
  ON.winds12 = b => { if (!puff(b)) return; const m = b.querySelector('.br_a12'), i = (+m.dataset.i + 1) % 4; m.dataset.i = i; m.querySelectorAll('i').forEach((e, k) => e.classList.toggle('on', k < i));
    b.querySelectorAll('.tl_a12').forEach(e => { const p = e.dataset.t.split(',').map(s => s.split(' ').map(Number)), [x, y] = p[i]; e.querySelector('.lf_a12').style.transform = `translate(${x - 28}px,${y - 28}px)`; e.querySelector('path').setAttribute('d', i && p[i].join() !== p[i - 1].join() ? `M${p[i - 1][0] + 7} ${p[i - 1][1] + 6}L${x + 7} ${y + 6}` : ''); }); };

  // ==== じっとする（元：石の重さ）：軽いほうの皿に、同じ重さの鳥がとまっていく。釣り合うまでの羽数が、重さの差 ====
  const BIRD = '<path d="M1 9q4 -1 6 -4q3 -5 8 -4q3 1 3 4l3 1.500l-3 1q-1 7 -8 7q-5 0 -9 -5.500z" fill="#7a5638" stroke="#33220e" stroke-width="1"/><circle cx="15" cy="4.500" r="1.200" fill="#fff"/>';
  def('scale12', 'still', { kin: 'scale', ok: uq(3, 4),
    // b：[左, 右, 左−右]。棚は1〜9の9段。star：★の石の段　ring：丸のある段
    gen(a, R, { K }) {
      const c = [...a], n = c.length + 2;
      for (let q = 0; q < 200; q++) {
        const w = R.shuffle(seq(9)).slice(0, n + 1).sort((x, y) => x - y), si = R.int(1, n - 1), star = w[si], rest = w.filter(x => x !== star), at = R.shuffle(seq(n)).slice(0, c.length).sort((x, y) => x - y), dc = fill(R, K, c, 2); let k = 0;
        const nd = rest.map((v, i) => ({ v, c: at.includes(i) ? c[at.indexOf(i)] : dc[k++] })), in1 = [{ v: star, c: '★' }], left = R.shuffle(nd), b = []; if (at[at.length - 1] - at[0] < c.length) continue; // 答えの石のあいだに、ほかの石がまざる
        const dg = {}; let bad = false;
        while (left.length && !bad) { const pr = left.flatMap(x => in1.filter(y => Math.abs(x.v - y.v) <= 4 && (dg[y.c] || 0) < (y.c === '★' ? 2 : 3)).map(y => [x, y])); if (!pr.length) { bad = true; break; } const [x, y] = R.pick(pr); left.splice(left.indexOf(x), 1); in1.push(x); dg[y.c] = (dg[y.c] || 0) + 1; dg[x.c] = 1; const [l, r] = R.shuffle([x, y]); b.push([l.c, r.c, l.v - r.v]); }
        if (bad || uniq(b.map(x => Math.abs(x[2]))).length < 3) continue;
        const d = { star, ring: at.map(i => rest[i]), b: R.shuffle(b) }; if (this.solve(d)[0] === a) return d;
      }
      return null;
    },
    solve(d) { const w = { '★': d.star }; for (let i = 0; i < d.b.length; i++) d.b.forEach(([l, r, v]) => { if (w[l] != null && w[r] == null) w[r] = w[l] - v; else if (w[r] != null && w[l] == null) w[l] = w[r] + v; }); return [d.ring.map(p => Object.keys(w).find(k => w[k] === p) || '').join('')]; },
    hints(d, a) { const [l, r, v] = d.b.find(x => x[0] === '★' || x[1] === '★'), o = l === '★' ? r : l, up = l === '★' ? -v : v; return ['天びんは、どちらが重いかを教えるだけ。けれど、皿に来る鳥は、どれも同じ重さ。', `じっとしていると、軽いほうの皿に鳥がとまり、釣り合うと、もう来ない。★と「${o}」の天びんは、${Math.abs(v)}羽で釣り合う。だから「${o}」は、棚の★から${up > 0 ? '右' : '左'}へ${Math.abs(v)}つ目。わかった石から、つぎの天びんへ進む。丸のある段に来る石の字を、棚の左から読む。`, head(a)]; },
    view(d, h, th) {
      const W = 144, H = 88, pan = (x, y, c, s) => `<g class="pn_a12 ${s}"><path d="M${x} ${y}l-24 28M${x} ${y}l24 28" stroke="#5a4632" stroke-width="1.5" fill="none"/><path d="M${x - 33} ${y + 28}h66l-7 6h-52z" fill="#c79a4a" stroke="#5a3a1c" stroke-width="1.2"/>${c}</g>`;
      const st = (x, y, c) => `<path d="M${x - 14} ${y}v-15q0 -9 9 -9h10q9 0 9 9v15z" fill="${c === '★' ? '#ffe08a' : '#d5d0c6'}" stroke="#4a463f" stroke-width="1.5"/>${tx(x, y - 5, h.esc(c), 18)}`, bd = x => seq(4).map(k => `<g class="bd_a12 k${k}" transform="translate(${x + (k % 2) * 18} ${34 - (k > 1 ? 13 : 0)}) scale(.86)">${BIRD}</g>`).join('');
      return say(th, '天びんと、鳥1羽ぶんずつ重くなる棚。丸の段に来る石が、名になるという。') + box('scale12', `<div class="sc_a12">${d.b.map(([l, r, v]) => `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" class="${v > 0 ? 'dl' : 'dr'}" data-h="${v > 0 ? 'dl' : 'dr'}" data-v="${Math.abs(v)}" role="img" aria-label="石ののった天びん"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="5" fill="#eef2ea"/><path d="M72 16V80M56 81h32" stroke="#5a3a1c" stroke-width="4" stroke-linecap="round"/><g class="bm_a12"><path d="M36 16H108" stroke="#5a3a1c" stroke-width="4" stroke-linecap="round"/></g><circle cx="72" cy="16" r="4" fill="#c79a4a" stroke="#5a3a1c"/>${[[l, 36, 'pl', v < 0], [r, 108, 'pr', v > 0]].map(([c, x, s, lt]) => pan(x, 18, `<g transform="translate(0 46)">${st(lt ? x - 19 : x, 0, c)}</g>${lt ? bd(x - 4) : ''}`, s)).join('')}</svg>`).join('')}</div>`
        + svg(300, 58, '石をならべる棚', seq(9).map(i => `<rect x="${8 + i * 32}" y="16" width="28" height="30" rx="3" fill="#fbf3dc" stroke="#8a6138" stroke-width="1.5"/>${d.ring.includes(i) ? `<circle cx="${22 + i * 32}" cy="31" r="11" fill="none" stroke="#c0392b" stroke-width="3"/>` : ''}${i === d.star ? tx(22 + i * 32, 38, '★', 20, '#c98a00') : ''}`).join('') + '<path d="M4 48H296" stroke="#8a6138" stroke-width="5"/>' + `<text x="8" y="12" font-size="13" font-weight="700" fill="#33220e">軽</text><text x="292" y="12" text-anchor="end" font-size="13" font-weight="700" fill="#33220e">重</text>`, 'sf_a12'), '👆 待つ');
    } });
  const birds = (b, k) => b.querySelectorAll('.sc_a12 svg').forEach(e => { const v = +e.dataset.v; e.querySelectorAll('.bd_a12').forEach((x, i) => x.classList.toggle('on', i < Math.min(k, v))); e.classList.toggle(e.dataset.h, k < v); });
  ON.scale12 = (b, v) => { if (v === true && b._on) return; clearInterval(b._iv); b._on = false; birds(b, 0); if (v === false) return; let k = 0; b._on = true; b._iv = setInterval(() => { birds(b, ++k); if (k > 3 || !b.isConnected) clearInterval(b._iv); }, 620); };

  // ==== 手をたたく（元：見張りのおうむ）：落ち着いているときと、おどろいたときで、まねの仕方がちがう ====
  const G50 = 'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわん', shf = (w, q) => { const o = [...w].map(c => G50.indexOf(c) + q); return o.some(i => i < 0 || i > 43) || [...w].some(c => G50.indexOf(c) > 43) ? null : o.map(i => G50[i]).join(''); }, rev = w => [...w].reverse().join('');
  const TALK = { rev: [rev, rev], next: [w => shf(w, 1), w => shf(w, -1)], prev: [w => shf(w, -1), w => shf(w, 1)], rnext: [w => { const x = shf(w, 1); return x && rev(x); }, w => shf(rev(w), -1)], rprev: [w => { const x = shf(w, -1); return x && rev(x); }, w => shf(rev(w), 1)], rot: [w => w.slice(1) + w[0], w => w.slice(-1) + w.slice(0, -1)] };
  const fits = (d, k) => Object.values(TALK).filter(([f]) => d.sm.every(s => f(s[0]) === s[k]));
  const POLLY = (cls, up) => `<svg class="po_a12 ${cls}" viewBox="0 0 90 90" width="78" height="78" aria-hidden="true"><path d="M8 78H82" stroke="#7a5330" stroke-width="6" stroke-linecap="round"/><path d="M52 60L74 88L58 82z" fill="#2f7d46"/><ellipse cx="45" cy="50" rx="20" ry="27" fill="#3f9c50" stroke="#1f4d2b" stroke-width="2"/>${up ? '<path d="M28 44L4 22L10 48L30 62zM62 44L86 22L80 48L60 62z" fill="#2f7d46" stroke="#1f4d2b" stroke-width="2"/><path d="M38 14L30 -1L42 9L46 -4L49 9L61 0L53 14z" fill="#f0bf2c" stroke="#7a5a1a" stroke-width="1.500" transform="translate(0 5)"/>' : '<path d="M58 40Q70 56 56 72Q48 58 58 40z" fill="#2f7d46" stroke="#1f4d2b" stroke-width="2"/>'}<circle cx="45" cy="28" r="17" fill="#e0503a" stroke="#7a2a1c" stroke-width="2"/><circle cx="39" cy="25" r="${up ? 7 : 4.5}" fill="#fff" stroke="#22262e"/><circle cx="39" cy="25" r="${up ? 2.4 : 2.6}" fill="#22262e"/><path d="M29 28Q18 30 23 41Q30 40 33 34z" fill="#33291c"/></svg>`;
  def('doll12', 'clap', { kin: 'doll', ok: (w, c) => len(3, 6)(w, c) && uniq([...w]).length >= 3 && rev(w) !== w && [...w].every(x => { const i = G50.indexOf(x); return i > 0 && i < 43; }),
    gen(a, R, { K }) {
      const s = R.pick([1, -1]), f = w => shf(w, s), g = w => { const x = f(w); return x && rev(x); }, out = g(a); if (!out || out === a || rev(a) === out) return null;
      const sm = R.shuffle(BANK.filter(w => { const L = [...w]; return K.ok(w) && L.length > 2 && L.length < 5 && w !== a && uniq(L).length === L.length && f(w); })).slice(0, 3).map(w => [w, f(w), g(w)]), d = { sm, out }; return sm.length === 3 && this.solve(d).length === 1 ? d : null;
    },
    solve: d => uniq(fits(d, 2).map(r => r[1](d.out)).filter(Boolean)), near: d => [fits(d, 1)[0][1](d.out), 'おうむは、そのとき、落ち着いていただろうか。'],
    hints: (d, a) => { const [w, x, y] = d.sm[0], up = G50.indexOf(x[0]) > G50.indexOf(w[0]); return ['戸が、ばたんと閉まった。おうむは、そのとき、どんな様子だったろう。吹き出しの形も、いつもとちがう。', `手をたたいて、おどろかせてから話しかける。「${w}」は、ふだんなら「${x}」、おどろくと「${y}」。どちらも、五十音の1つ${up ? '次' : '前'}の字に変わり、おどろいたときだけ、うしろから言う。絵の言葉は、うしろから読んで、どの字も1つ${up ? '前' : '次'}の字へ戻す。`, head(a)]; },
    view: (d, h, th) => say(th, '見張りのおうむ。戸がばたんと閉まったとき、聞いた言葉をまねしたという。') + `<div class="ev_a12">${POLLY('', 1)}<b class="jg_a12">${h.esc(d.out)}</b></div>` + box('doll12', `<div class="tk_a12"><p>${POLLY('cm', 0)}${POLLY('su', 1)}</p><div>${d.sm.map(([w, x, y]) => `<button type="button" class="cs-btn" data-toy="cs_say_a12" data-x="${h.esc(x)}" data-y="${h.esc(y)}">${h.esc(w)}</button><i></i><i></i>`).join('')}</div></div>`, '👏 たたく') });
  ON.doll12 = b => { b.classList.add('on'); const e = b.querySelector('.su'); if (e.animate && !calm()) e.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-12px)' }, { transform: 'translateY(0)' }], 260); };
  // おどろくのは、つぎの1回だけ
  TOYS.cs_say_a12 = el => { const b = el.closest('.cs-sens'), up = b.classList.contains('on'), e = up ? el.nextElementSibling.nextElementSibling : el.nextElementSibling; e.innerHTML = `<b class="${up ? 'jg_a12' : 'rd_a12'}"></b>`; e.firstChild.textContent = up ? el.dataset.y : el.dataset.x; b.classList.remove('on'); };

  // ==== 息（元：柱時計のからくり）：回した輪は、いつも重いほうを下にして止まる。おもりが2つなら、そのまん中が下 ====
  const NW = 8, mid = w => (w.length < 2 ? w[0] : (w[1] - w[0] + NW) % NW === 2 ? (w[0] + 1) % NW : (w[1] + 1) % NW), pt = (r, i) => [r * Math.sin(i * Math.PI / 4), -r * Math.cos(i * Math.PI / 4)].map(v => +v.toFixed(1));
  const knob = (r, i, s) => `<circle cx="${pt(r, i)[0]}" cy="${pt(r, i)[1]}" r="${s}" fill="#2b2f36" stroke="#fff" stroke-width="1.5"/>`;
  def('turn12', 'blow', { kin: 'turn', ok: len(3, 6),
    // ring：★から右まわりの字。w0：盤のおもり（2つ）　w：紙ごとのおもり
    gen(a, R, { K }) {
      const c = [...a], u = uniq(c), at = R.shuffle(seq(NW)).slice(0, u.length), dc = fill(R, K, c, NW), ring = seq(NW).map(i => (at.includes(i) ? u[at.indexOf(i)] : dc[i])), one = R.shuffle(c.map((_, i) => i % 2));
      if (c.length === 3 && !one.includes(1)) return null; const w = c.map((x, i) => { const m = (at[u.indexOf(x)] + 4) % NW; return one[i] ? [m] : R.shuffle([(m + 7) % NW, (m + 1) % NW]); });
      const ms = w.map(mid), m0 = R.pick(seq(NW).filter(i => i && i !== 4 && !(w.some(x => x.length > 1 && mid(x) === i)))); if (m0 == null || ms.every(m => m === ms[0])) return null;
      return { ring, w, w0: [(m0 + 7) % NW, (m0 + 1) % NW] };
    },
    solve: d => [d.w.map(w => d.ring[(mid(w) + 4) % NW]).join('')], near: d => [d.w.map(w => d.ring[mid(w)]).join(''), '旗は、輪の上に立っている。'],
    hints(d, a) { const i = d.w.findIndex(w => w.length > 1), m = mid(d.w[i]), q = d.ring[(m + 4) % NW]; return ['何度回しても、輪は同じ向きで止まる。止まったとき、黒いおもりは、どこにあるだろう。', `輪は、重いほうを下にして止まる。おもりが2つなら、2つのまん中が下に来る。だから旗の前に来るのは、そのちょうど反対がわの字。${i + 1}枚目の紙なら、${(m + 4) % NW ? `★から右まわりに${(m + 4) % NW}つ目` : '★の所'}の「${q}」。1枚目の紙から順に、同じようにして読む。`, head(a)]; },
    view(d, h, th) {
      return say(th, 'おもりをつけて回す、字の輪。紙の1枚が、旗の前で止まった1字。') + `<p class="wp_a12${d.w.length > 5 ? ' n6' : ''}">${d.w.map((w, i) => `<span><svg viewBox="-36 -36 72 72" width="${[72, 66, 56, 62][d.w.length - 3]}" height="${[72, 66, 56, 62][d.w.length - 3]}" aria-hidden="true"><circle r="28" fill="#fffdf6" stroke="#7a5330" stroke-width="2"/>${seq(NW).map(k => `<path transform="rotate(${k * 45 + 22.5})" d="M0 -28V-8" stroke="#cdb98a" stroke-width="1.5"/>`).join('')}<circle r="3" fill="#7a5330"/>${tx(0, -12, '★', 14, '#c98a00')}${w.map(k => knob(28, k, 6.5)).join('')}</svg><small>${i + 1}</small></span>`).join('')}</p>`
        + box('turn12', svg(236, 232, '旗と、おもりのついた字の輪', `<path d="M118 4V30" stroke="#5a3a24" stroke-width="4"/><path d="M120 4L146 11L120 18z" fill="#d0402b"/><path d="M110 22h16l-8 13z" fill="#d0402b"/><g transform="translate(118 132)"><g class="wh_a12"><circle r="82" fill="#f6e8c4" stroke="#7a5330" stroke-width="6"/>${seq(NW).map(k => `<path transform="rotate(${k * 45 + 22.5})" d="M0 -80V-16" stroke="#d9c48f" stroke-width="2"/>`).join('')}<circle r="14" fill="#7a5330"/>${d.ring.map((c, i) => `<g transform="translate(${pt(58, i).join(' ')})"><g class="ch_a12">${tx(0, 8, h.esc(c), 23)}</g></g>`).join('')}${tx(0, -22, '★', 17, '#c98a00')}${d.w0.map(k => knob(82, k, 11)).join('')}</g></g>`), '👆 吹く', ' <button type="button" class="cs-btn" data-toy="cs_top_a12">★を上へ</button>');
    } });
  const spin = (b, r) => { b.dataset.r = r; b.style.setProperty('--r', `${r}deg`); };
  ON.turn12 = b => { if (!puff(b)) return; const w = [...b.querySelectorAll('.wh_a12>circle[r="11"]')].map(e => [+e.getAttribute('cx'), +e.getAttribute('cy')]), g = Math.round(Math.atan2(w[0][0] + w[1][0], -(w[0][1] + w[1][1])) * 4 / Math.PI) * 45, r = +b.dataset.r || 0; b.classList.add('on'); spin(b, (Math.floor(r / 360) + 3) * 360 + 180 - g); };
  TOYS.cs_top_a12 = el => { const b = el.closest('.cs-sens'); b.classList.remove('on'); spin(b, Math.round((+b.dataset.r || 0) / 360) * 360); };

  // ==== 息（元：発掘現場の足あと）：砂は毎晩1枚ずつ積もる。1枚ずつ吹きとばすと、日をさかのぼる。毎日来た1人を見つける ====
  const FOOT = [
    '<path d="M-6 -3q7 -5 13 0q3 9 -1 13q1 8 -5 9q-7 0 -6 -9q-4 -5 -1 -13z"/><circle cx="-7.500" cy="-9" r="3.300"/><circle cx="-1" cy="-12" r="2.800"/><circle cx="4.500" cy="-11.500" r="2.400"/><circle cx="9" cy="-8" r="2.100"/>',
    '<rect x="-8" y="-17" width="16" height="35" rx="5" fill="none" stroke-width="2.500"/><rect x="-8" y="-8" width="16" height="6"/><rect x="-8" y="6" width="16" height="6"/>',
    '<path d="M0 -18q10 5 8 16q-3 5 -1 11q0 9 -7 9t-7 -9q2 -6 -1 -11q-2 -11 8 -16z"/><path d="M-6 -9l6 4l6 -4M-6 -3l6 4l6 -4M-5 8l5 4l5 -4" stroke="#f8eed4" stroke-width="2.200" fill="none"/>',
    '<path d="M0 -18q8 8 7 16q-1 7 -7 7t-7 -7q-1 -8 7 -16z"/><circle cx="0" cy="14" r="3.600"/>',
    '<path d="M0 -2q9 4 9 11q-1 7 -9 4q-8 3 -9 -4q0 -7 9 -11z"/><ellipse cx="-10" cy="-3" rx="3.400" ry="4.600"/><ellipse cx="-4" cy="-10" rx="3.400" ry="4.800"/><ellipse cx="4" cy="-10" rx="3.400" ry="4.800"/><ellipse cx="10" cy="-3" rx="3.400" ry="4.600"/>',
    '<path d="M0 16V-16M0 6L-11 -9M0 6L11 -9" fill="none" stroke-width="4.500" stroke-linecap="round"/>'], FN = ['はだし', '下駄', 'しま模様のくつ', 'かかとの細いくつ', '犬', '鳥'];
  const daily = d => seq(6).filter(k => d.y.every(l => l.some(x => x[0] === k)));
  def('steps12', 'blow', { kin: 'steps', ok: len(3, 5),
    // y[i]：上から i 枚目の砂の足あと [だれ, どこ]
    gen(a, R, { K }) {
      const c = [...a], n = c.length, SW = 5, N = SW * 4; if (rev(a) === a) return null;
      for (let q = 0; q < 60; q++) {
        const u = uniq(c), at = R.shuffle(seq(N)).slice(0, u.length), dc = fill(R, K, c, N), g = seq(N).map(i => (at.includes(i) ? u[at.indexOf(i)] : dc[i])), who = R.shuffle(seq(6)), me = who[0];
        const off = who.slice(1).map((k, i) => ({ k, no: R.shuffle(seq(n)).slice(0, n === 3 || i < 3 ? 1 : 2) })), y = seq(n).map(i => { const ks = off.filter(o => !o.no.includes(i)).map(o => o.k).slice(0, 4), my = at[u.indexOf(c[n - 1 - i])], ps = R.shuffle(seq(N).filter(p => p !== my)); return R.shuffle([[me, my], ...ks.map((k, j) => [k, ps[j]])]); });
        if (y.some(l => l.length < 4)) continue; const d = { g, y }; if (daily(d).length === 1) return d;
      }
      return null;
    },
    solve: d => daily(d).map(k => d.y.map(l => d.g[l.find(x => x[0] === k)[1]]).reverse().join('')), near: d => [d.y.map(l => d.g[l.find(x => x[0] === daily(d)[0])[1]]).join(''), '砂は、上に積もる。先にあったのは、どちらだろう。'],
    hints(d, a) { const k = daily(d)[0], L = d.y[d.y.length - 1]; return ['砂の下にも、砂がある。いちばん上の足あとは、いつの物だろう。', `息で、砂を1枚ずつ飛ばす。下の砂ほど、古い日。どの日にもいるのは、足あとが「${FN[k]}」の1つだけ。いちばん下の砂、つまりはじめの日には「${d.g[L.find(x => x[0] === k)[1]]}」にいる。そこから新しい日へ、下の砂から上の砂へ順に読む。`, head(a)]; },
    view(d, h, th) {
      const C = 58, H = 52, n = d.y.length, xy = p => [(p % 5) * C, Math.floor(p / 5) * H], SC = ['#ecd9a8', '#e0c78c', '#e8cfa6', '#d9bd8b', '#e3c08f'];
      return say(th, '毎晩、砂が1枚ずつ積もる床。毎日来た者が、踏んだ字で、名を残したという。') + box('steps12', `<div class="sn_a12" data-i="0"><p>${d.y.map((_, i) => `<i style="background:${SC[i]}"></i>`).join('')}<u></u></p>${svg(C * 5, H * 4, '砂をかぶった、字の床', `<rect width="${C * 5}" height="${H * 4}" fill="#8f6a44"/>` + [...d.y].reverse().map((l, j) => { const i = n - 1 - j; return `<g class="ly_a12"><rect width="${C * 5}" height="${H * 4}" fill="${SC[i]}"/>${l.map(([k, p]) => `<g transform="translate(${xy(p)[0] + 39} ${xy(p)[1] + 27}) scale(1.150)" fill="#4a3118" stroke="#4a3118" stroke-width="0">${FOOT[k]}</g>`).join('')}</g>`; }).join('') + seq(4).map(i => `<path d="M0 ${i * H}H${C * 5}" stroke="#6b4c2c" stroke-opacity=".45"/>`).join('') + seq(4).map(i => `<path d="M${(i + 1) * C} 0V${H * 4}" stroke="#6b4c2c" stroke-opacity=".45"/>`).join('') + d.g.map((c, p) => `<circle cx="${xy(p)[0] + 14}" cy="${xy(p)[1] + 15}" r="11.500" fill="#fffdf6" fill-opacity=".8"/>${tx(xy(p)[0] + 14, xy(p)[1] + 21.5, h.esc(c), 18)}`).join(''))}</div>`, '👆 吹く');
    } });
  // いちばん下の床まで吹いたら、つぎは、はじめの砂へもどる
  ON.steps12 = b => { if (!puff(b)) return; const m = b.querySelector('.sn_a12'), l = [...m.querySelectorAll('.ly_a12')].reverse(), i = (+m.dataset.i + 1) % (l.length + 1); m.dataset.i = i; l.forEach((e, k) => e.classList.toggle('go', k < i)); m.querySelectorAll('p i').forEach((e, k) => e.classList.toggle('go', k < i)); };

  // ==== じっとする（元：見回りの書きつけ）：時刻の見出しは無い。窓の外を見ていると一日が過ぎて、書きつけの出来事が順に起こる ====
  const EV = [['🚂', '汽車'], ['🐈', '猫'], ['🎈', '風船'], ['🚲', '自転車'], ['🐎', '馬'], ['🐕', '犬'], ['🐑', 'ひつじ'], ['🚗', '車'], ['🦆', 'あひる'], ['🐇', 'うさぎ']], AIR = new Set([2]);
  const NOTE = `あ|あつい茶を飲む。
い|いすをみがく。
う|うわぎをぬぐ。
え|えんぴつをけずる。
お|おなかがすく。
か|かさをたたむ。
き|きっぷを切る。
く|くつをみがく。
け|けしごむをさがす。
こ|こまかい字を読む。
さ|さらを洗う。
し|しずかに歌う。
す|すこし休む。
せ|せのびをする。
そ|そうじをする。
た|たなをふく。
ち|ちずを広げる。
つ|つくえをふく。
て|てがみを書く。
と|とけいを巻く。
な|なべをみがく。
に|にもつを運ぶ。
ぬ|ぬのをたたむ。
ね|ねむくなる。
の|のりではる。
は|はがきを出す。
ひ|ひもを結ぶ。
ふ|ふうとうを開ける。
へ|へやを片づける。
ほ|ほうきで掃く。
ま|まくらをほす。
み|みずをくむ。
む|むぎ茶を飲む。
め|めがねをふく。
も|もうふをたたむ。
や|やかんをかける。
ゆ|ゆかをふく。
よ|よていを書く。
ら|らじおを聞く。
り|りんごをむく。
る|るすばんをする。
れ|れもんをしぼる。
ろ|ろうそくを出す。
わ|わすれ物に気づく。`.split('\n').reduce((o, l) => { const [k, s] = l.split('|'); o[k] = s; return o; }, {});
  def('note12', 'still', { kin: 'note', ok: (w, c) => uq(3, 5)(w, c) && [...w].every(x => NOTE[x]),
    // day：窓の外を通る物の順。nt：書きつけ [頭の字, 出来事]
    gen(a, R, ctx, lv) {
      const c = [...a], n = c.length, ev = R.shuffle(seq(EV.length)), day = ev.slice(0, n + 1), no = R.int(1, n - 1), use = day.filter((_, i) => i !== no), ex = R.shuffle(Object.keys(NOTE).filter(x => !c.includes(x))).slice(0, 2), nt = R.shuffle(c.map((x, i) => [x, use[i]]).concat(ex.map((x, i) => [x, ev[n + 1 + i]]))), rd = nt.map(x => x[0]).filter(x => c.includes(x)).join(''); void lv; void ctx;
      return rd === a || rev(rd) === a ? null : { day, nt };
    },
    solve: d => [d.day.map(e => (d.nt.find(x => x[1] === e) || [''])[0]).join('')],
    hints(d, a) { const f = d.nt.find(x => x[1] === d.day[0]), z = d.nt.find(x => !d.day.includes(x[1])); return ['書きつけには、時刻がない。その人は、書きながら、何を見ていたのだろう。', `じっとしていると、窓の外で、一日が過ぎていく。朝いちばんに通るのは${EV[d.day[0]][1]}。だから「${NOTE[f[0]]}」が、はじめの書きつけ。${EV[z[1]][1]}のように、この日には通らない物の紙は、別の日の物。窓を通った順に、書きつけの頭の字を読む。`, head(a)]; },
    view: (d, h, th) => say(th, '窓辺の書きつけ。ほかの日に書いた物も、まざっている。') + box('note12', `<div class="wn_a12" data-i="0" data-e="${d.day.map(e => EV[e][0] + (AIR.has(e) ? '^' : '')).join()}">${svg(290, 128, '窓', `<rect class="sk_a12" width="290" height="128"/><g class="su_a12"><circle r="13"/></g><path d="M0 84Q70 66 150 82T290 78V128H0z" fill="#7fa765"/><path d="M0 98H290V120H0z" fill="#cdb98a"/><text class="ev" x="215" y="116" text-anchor="middle" font-size="46"></text><rect class="dk_a12" width="290" height="128"/><path d="M145 0V128M0 3H290M0 125H290M3 0V128M287 0V128" stroke="#6d4a2c" stroke-width="6"/>`)}</div><ul class="nt_a12">${d.nt.map(([c, e]) => `<li><b>${h.esc(c)}</b>${h.esc([...NOTE[c]].slice(1).join(''))}<span>外に、${EV[e][1]}。</span></li>`).join('')}</ul>`, '👆 待つ') });
  const scene = (b, i) => { const m = b.querySelector('.wn_a12'), e = m.dataset.e.split(','), n = e.length, t = i ? (i - 1) / (n - 1) : 0, x = (e[i - 1] || ''), v = m.querySelector('.ev'); m.dataset.i = i; m.style.setProperty('--x', `${22 + t * 246}px`); m.style.setProperty('--y', `${62 - Math.sin(t * Math.PI) * 42}px`); m.style.setProperty('--d', i === n ? 0.42 : 0); m.style.setProperty('--k', i < 2 ? '#f7c9a0' : i === n ? '#e58f5a' : '#a9d6ee'); v.textContent = x.replace('^', ''); v.setAttribute('y', x.includes('^') ? 72 : 116); if (x && v.animate && !calm()) v.animate([{ transform: 'translateX(120px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 420); };
  // 夕方まで過ぎたら、つぎは、また同じ日の朝。動くと、そこで止まる
  ON.note12 = (b, v) => { const m = b.querySelector('.wn_a12'), n = m.dataset.e.split(',').length, go = () => scene(b, (+m.dataset.i + 1) % (n + 1)); if (v == null) { go(); return; } if (v === false) { clearInterval(b._iv); b._iv = 0; return; } if (b._iv) return; go(); b._iv = setInterval(() => { if (!b.isConnected || b._off || b.querySelector('[aria-pressed=false][data-toy=cs_sense]')) { clearInterval(b._iv); b._iv = 0; return; } go(); }, 2200); };

  // ==== じっとする（元：修理の聞きとり）：うそのときに揺れる人と、本当のときに揺れる人がいる。見れば分かる話で、人ごとのくせを知る ====
  const FACT = { left: (p, f) => p[f.a] < p[f.b], adj: (p, f) => Math.abs(p[f.a] - p[f.b]) === 1, end: (p, f, m) => p[f.a] === 0 || p[f.a] === m - 1, at: (p, f) => p[f.a] === f.q, half: (p, f, m) => p[f.a] < (m - 1) / 2 };
  const ftx = f => ({ left: `${f.a + 1}字めは、${f.b + 1}字めより左。`, adj: `${f.a + 1}字めと${f.b + 1}字めは、となり。`, end: `${f.a + 1}字めは、はしにある。`, at: `${f.a + 1}字めは、左から${f.q + 1}つめ。`, half: `${f.a + 1}字めは、中央より左。` })[f.k];
  const perm = (m, n) => { const out = [], go = p => { if (p.length === n) { out.push(p); return; } for (let i = 0; i < m; i++) if (!p.includes(i)) go([...p, i]); }; go([]); return out; };
  const LOOKS = [['帽子をかぶっている。', '帽子'], ['めがねをかけている。', 'めがね'], ['ひげをはやしている。', 'ひげ'], ['リボンをつけている。', 'リボン']], CLO = ['#c4694a', '#4f7fa8', '#7a8f4a'];
  const mug = (l, i) => `<svg viewBox="0 0 60 70" width="50" height="58" aria-hidden="true"><path d="M8 70Q10 52 30 52Q50 52 52 70z" fill="${CLO[i]}"/><circle cx="30" cy="34" r="18" fill="#f5d3ad" stroke="#5a3a24" stroke-width="1.5"/><circle cx="23" cy="33" r="2.200" fill="#33220e"/><circle cx="37" cy="33" r="2.200" fill="#33220e"/><path d="M25 44h10" stroke="#8a3a2a" stroke-width="2"/>${l[2] ? '<path d="M17 41Q30 34 43 41Q42 56 30 56Q18 56 17 41z" fill="#5a4030"/><path d="M26 45h8" stroke="#f0b8a0" stroke-width="2.500"/>' : ''}${l[1] ? '<g fill="#ffffff66" stroke="#22262e" stroke-width="2.500"><circle cx="22" cy="33" r="7"/><circle cx="38" cy="33" r="7"/><path d="M29 33h2"/></g>' : ''}${l[0] ? '<path d="M8 21H52M16 20V5H44V20z" fill="#33405a" stroke="#1c2436" stroke-width="4" stroke-linejoin="round"/>' : '<path d="M12 30Q12 13 30 13Q48 13 48 30Q40 20 30 21Q20 20 12 30z" fill="#4a3322"/>'}${l[3] ? '<path d="M30 60L16 52V68zM30 60L44 52V68z" fill="#e0402f" stroke="#7a1c12" stroke-width="1.500"/><circle cx="30" cy="60" r="3.500" fill="#e0402f" stroke="#7a1c12"/>' : ''}</svg>`;
  const line = big => `<svg viewBox="0 0 54 24" width="54" height="24" aria-hidden="true"><rect width="54" height="24" rx="3" fill="#eef4ee" stroke="#9db09d"/><path class="ns_a12" d="M2 6L7 19L10 3L14 21L17 8L21 17L24 2L28 20L32 5L36 22L39 9L43 18L47 4L52 16M2 16L8 5L13 20L19 4L25 21L31 8L37 19L42 3L48 21L52 8"/><path class="wv_a12" d="${big ? 'M2 12H8L12 3L18 21L24 3L30 21L36 3L42 21L46 12H52' : 'M2 12H12L15 10L19 14L23 10L27 14L31 10L35 14L39 12H52'}"/></svg>`;
  // 人ごとに、見れば分かる話1つと、線の大小から、うそのときの線を決める
  const truth = (d, s) => { const [q, z] = s.chk, lieBig = (d.lk[d.s.indexOf(s)][q] ? 1 : 0) !== z; return s.f.map(([f, w]) => [f, (w === 1) !== lieBig]); };
  // z：線が大きいか（1 大・0 小）。見れば分かる話が本当で線が大なら、本当のときに揺れる人
  def('liar12', 'still', { kin: 'liar', ok: uq(3, 4),
    gen(a, R, { K }) {
      const c = [...a], n = c.length, m = n + 2, ws = perm(m, n);
      for (let t = 0; t < 40; t++) {
        const p = R.shuffle(seq(m)).slice(0, n), dc = fill(R, K, c, 2), lk = seq(3).map(() => LOOKS.map(() => R.int(0, 1))), lie = R.shuffle([1, 0, R.int(0, 1)]), qs = R.shuffle(seq(4)); let k = 0, left = ws; if (uniq(lk.map(x => x.join(''))).length < 3 || lk.some(x => !x.includes(1))) continue; // lie[i]：1 ならうそのときに揺れる人
        const row = seq(m).map(i => (p.includes(i) ? c[p.indexOf(i)] : dc[k++])), s = seq(3).map(i => ({ chk: [qs[i], 0], f: [] })), all = [], sw = (i, tr) => (tr ? 1 - lie[i] : lie[i]);
        s.forEach((x, i) => { x.chk[1] = sw(i, !!lk[i][x.chk[0]]); }); if (uniq(s.map((x, i) => lk[i][x.chk[0]])).length < 2) continue;
        for (let q = 0; q < 6; q++) { const i = q % 3; let best = null; for (let z = 0; z < 16; z++) { const [x, y] = R.shuffle(seq(n)), f = { k: R.pick(['left', 'left', 'adj', 'end', 'at', 'half']), a: x }; if (f.k === 'left' || f.k === 'adj') f.b = y; if (f.k === 'at') f.q = R.int(0, m - 1); const tr = FACT[f.k](p, f, m); if (all.some(o => o.k === f.k && o.a === f.a && (o.b === f.b || f.k === 'at')) || (f.k === 'adj' && all.some(o => o.k === 'adj' && o.a === f.b && o.b === f.a)) || (f.k === 'at' && tr) || (f.k === 'at' && all.filter(o => o.k === 'at').length > 1)) continue; const nx = left.filter(w => FACT[f.k](w, f, m) === tr); if (!best || nx.length < best.nx.length) best = { f, tr, nx }; } if (!best) break; all.push(best.f); s[i].f.push([best.f, sw(i, best.tr)]); left = best.nx; }
        if (left.length !== 1 || s.some(x => x.f.length < 2)) continue; const d = { row, n, lk, s }, r = this.solve(d); if (r.length === 1 && r[0] === a) return d;
      }
      return null;
    },
    solve(d) { const m = d.row.length, fs = d.s.flatMap(s => truth(d, s)); return uniq(perm(m, d.n).filter(p => fs.every(([f, t]) => FACT[f.k](p, f, m) === t)).map(p => p.map(i => d.row[i]).join(''))); },
    hints(d, a) { const s = d.s[0], [q, z] = s.chk, has = !!d.lk[0][q], lieBig = has !== !!z, w = z ? '大きく揺れた' : '小さいまま', [f, v] = s.f[0], tr = truth(d, s)[0][1]; return ['顔を見れば、本当かどうかを確かめられる話が、1人に1つずつある。', `じっとすると、機械の線が読める。いちばん上の人は、${has ? `${LOOKS[q][1]}があるので、「${LOOKS[q][0].slice(0, -1)}」は本当` : `${LOOKS[q][1]}がないのに「${LOOKS[q][0].slice(0, -1)}」と言うので、うそ`}。そのとき線は${w}。つまりこの人は、${lieBig ? 'うそ' : '本当のこと'}を言うときに、大きく揺れる。だから、線の${v ? '大きい' : '小さい'}「${ftx(f)}」は、${tr ? '本当' : 'うそ'}。くせは人ごとにちがう。3人ぶんを合わせて、1字めから${d.n}字めまでの札を決める。`, head(a)]; },
    view: (d, h, th) => say(th, 'うそ発見器と、3人の話。札の中に、言葉の字がある。') + `<div class="jr_a12">${d.row.map(c => `<b>${h.esc(c)}</b>`).join('')}</div><p class="cs-sm">このうち${d.n}字で、1つの言葉。</p>` + box('liar12', `<div class="ld_a12">${d.s.map((s, i) => `<div>${mug(d.lk[i], i)}<ul><li><span>${LOOKS[s.chk[0]][0]}</span>${line(s.chk[1])}</li>${s.f.map(([f, w]) => `<li><span>${ftx(f)}</span>${line(w)}</li>`).join('')}</ul></div>`).join('')}</div>`, '👆 待つ') });
  ON.liar12 = (b, v) => { if (v === false) { clearTimeout(b._t); b._t = 0; b.classList.remove('on'); } else if (v === true) b.classList.add('on'); else later(b, '_t', () => b.classList.add('on'), 900); };

  addAny(`steps12|砂の積もる床|砂の積もる床|毎晩、砂が1枚ずつ積もる床。毎日来た者が、踏んだ字で、名を残したという。|床に、砂が積もっている。ふちを見ると、砂は何枚も重なっている。|3
note12|窓辺の書きつけ|窓辺の書きつけ|窓辺の書きつけ。ほかの日に書いた物も、まざっている。|窓辺に、書きつけが散らばっている。いすが、窓のほうを向いたままになっている。|3
winds12|風の庭|風の庭の模型|見えない風の吹く庭。石をどければ、帽子は字をひろいながら、木まで飛ぶ。|庭の模型がある。どこからか風が入って、葉がかすかにゆれた。帽子だけは、石でとめてある。|4
doll12|おどろくおうむ|見張りのおうむ|見張りのおうむ。戸がばたんと閉まったとき、聞いた言葉をまねしたという。|見張りのおうむがいる。物音がすると、羽を広げて、ひどくおどろく。|4
turn12|おもりの輪|おもりの輪|おもりをつけて回す、字の輪。紙の1枚が、旗の前で止まった1字。|旗の下に、字の輪がある。ふちに、黒いおもりが2つ。軽くふれただけで、よく回る。|4
scale12|鳥の来る天びん|鳥の来る天びん|天びんと、鳥1羽ぶんずつ重くなる棚。丸の段に来る石が、名になるという。|天びんが並んでいる。近づくと、小さな鳥が、いっせいに飛び立った。|5
liar12|うそ発見器|うそ発見器|うそ発見器と、3人の話。札の中に、言葉の字がある。|うそ発見器が置いてある。歩くだけで、針の線が乱れてしまう。|5`);
}

// 元からある謎の「別版」（2026-12-24）。どれも kin に元の謎の id を書く（同じ話に、元の謎といっしょには出ない）
{ // ==== 担当B ====
  // ヒントに答えが出る盤・読みまちがいが答えと同じになる盤は、作らない
  const shown = v => v.replace(/<p class="cs-say">.*?<\/p>/g, '').replace(/<[^>]*>/g, '').replace(/[^ぁ-ん]/g, '');
  const def = (id, sense, o) => def7(id, sense, { ...o, gen: (a, R, ctx, lv, th) => { const d = o.gen(a, R, ctx, lv, th); return !d || o.hints(d, a).slice(0, 2).some(t => t.includes(a)) || (o.near && o.near(d)[0] === a) || shown(o.view(d, { esc: String }, {})).includes(a) ? null : d; } });
  const uniq = a => [...new Set(a)], noDbl = (p, q) => (w, c) => len(p, q)(w, c) && [...w].every((x, i, a) => !i || x !== a[i - 1]);
  const not = (ok, ws) => (w, c) => ok(w, c) && !ws.some(x => x.includes(w)); // 説明の文に出る言葉は、答えに使わない
  const night = f => (b, v) => { const was = b.classList.contains('on'), on = v == null ? !was : !!v; if (on === was) return; b.classList.toggle('on', on); if (f) f(b, on); };
  const svg = (w, h, body, label, cls = '') => `<svg class="cs-svg ${cls}" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${label}">${body}</svg>`;
  const f1 = v => +v.toFixed(1);

  // ---- ghosts の別版：光るインクは、昼に浴びた光のぶんだけ光る。カーテンの影の下にあった所は、夜になっても光らない ----
  const half = i => (i % 4 > 1 ? 1 : 0);
  def('ghosts12', 'dark', { kin: 'ghosts', ok: not(len(3, 5), ['カーテン', 'ひかり', 'インク', 'かげ', 'ひるま']),
    gen(a, R, { K }) { const c = [...a], L = c.length; for (let t = 0; t < 60; t++) {
      const at = R.shuffle(seq(12)).slice(0, L), s = R.int(0, 1), vis = seq(L).filter(k => half(at[k]) !== s), mis = seq(L).filter(k => half(at[k]) === s);
      if (!mis.length || !vis.length || Math.min(...mis) > Math.max(...vis) || at.every((x, i) => !i || x > at[i - 1])) continue; // はじめの夜は、数がとびとびになる
      const dc = fill(R, K, c, 12 - L); let k = 0; return { s, g: seq(12).map(i => (at.includes(i) ? { c: c[at.indexOf(i)], n: at.indexOf(i) + 1 } : { c: dc[k++], n: 0 })) }; } return null; },
    solve: d => [d.g.filter(x => x.n).sort((x, y) => x.n - y.n).map(x => x.c).join('')],
    hints(d, a) { const v = d.g.filter((x, i) => x.n && half(i) !== d.s).map(x => x.n).sort(), m = d.g.filter((x, i) => x.n && half(i) === d.s).map(x => x.n).sort(); return ['光るインクは、自分では光を作れない。昼のあいだに浴びた光を、夜になってはき出している。', `カメラを手で覆うと、夜になる。はじめのままだと、光るのは、点が${v.join('つと')}つの所だけ。${m.join('つと')}つの所は、カーテンの影で、光を浴びていない。明るいうちにカーテンを反対側へ引いてから、もう一度夜にする。点の少ない順に、その場所の字を読む。`, head(a)]; },
    view: (d, h, th) => say(th, '光るインクで書いた紙と、窓のカーテン。') + wrap('ghosts12', `<div class="gh_b12" data-s="${d.s}"><div class="wn_b12"><button type="button" data-toy="cs_curt_b12">↔ カーテン</button></div><div class="pp_b12">${d.g.map(x => `<span><b>${h.esc(x.c)}</b><i>${'<u></u>'.repeat(x.n)}</i></span>`).join('')}</div></div>`) });
  TOYS.cs_curt_b12 = el => { const g = el.closest('.gh_b12'); g.dataset.s = 1 - g.dataset.s; };
  ON.ghosts12 = night((b, on) => { const g = b.querySelector('.gh_b12'); if (on) g.querySelectorAll('.pp_b12 span').forEach((e, i) => e.classList.toggle('gw_b12', half(i) !== +g.dataset.s)); });

  // ---- mix の別版：びんを振ると、絵の具はまざって1つの色になる。油は、また2つに分かれる ----
  const DYE = { r: '#d2402f', b: '#2f62b5', y: '#f2c52e', w: '#ffffff', k: '#2b2b2b' }, DN = { r: '赤', b: '青', y: '黄', w: '白', k: '黒' };
  const MIXED = [['緑', '#3f9a4d', 'by'], ['だいだい', '#ee8a2a', 'ry'], ['紫', '#7c4a9e', 'br'], ['桃色', '#f3a3b0', 'rw'], ['水色', '#9cc9ec', 'bw'], ['灰色', '#9a9a9a', 'kw']];
  const BT = 'M17 4H31V16Q42 21 42 33V66Q42 72 36 72H12Q6 72 6 66V33Q6 21 17 16z';
  def('mix12', 'shake', { kin: 'mix', ok: not((w, c) => len(3, 6)(w, c) && uniq([...w]).length <= 5, ['だいだい', 'みずいろ', 'あぶら', 'えのぐ', 'はいいろ']),
    gen(a, R, { K }) { const c = [...a], u = uniq(c), M = R.shuffle(seq(6)), dc = fill(R, K, c, 8), it = u.map((x, i) => ({ c: x, m: M[i], o: 0 }));
      R.shuffle(u.map((_, i) => i)).slice(0, Math.min(u.length, 3)).forEach(i => it.push({ c: dc.pop(), m: M[i], o: 1 })); // 同じ2色の、油のびん
      let k = u.length; while (it.length < 8) { it.push({ c: dc.pop(), m: M[k % 6], o: k > 5 || R.int(0, 1) }); k++; }
      return { it: R.shuffle(it).map(x => ({ ...x, f: R.int(0, 1) })), p: c.map(x => M[u.indexOf(x)]) }; },
    solve: d => { const o = d.p.map(m => d.it.filter(x => x.m === m && !x.o)); return o.every(x => x.length === 1) ? [o.map(x => x[0].c).join('')] : []; },
    hints(d, a) { const m = MIXED[d.p[0]], n = d.it.filter(x => x.m === d.p[0]).length; return ['紙のしみの色は、どのびんの中にも見あたらない。びんは長いあいだ、だれもさわっていない。', `紙の左はしは、${m[0]}。${DN[m[2][0]]}と${DN[m[2][1]]}に分かれたびんなら、端末を振ると${m[0]}になりそうだ。${n > 1 ? `そのびんは${n}本ある。ところが、片方は油で、振ってもまた分かれてしまう。` : ''}振ったあとの色が紙と同じびんを探し、紙の左から順に、びんの字を読む。`, head(a)]; },
    view: (d, h, th) => say(th, '2色に分かれたびんと、しみのついた紙。') + `<p class="bl_b12">${d.p.map(m => `<svg viewBox="0 0 40 40" width="42" height="42" aria-hidden="true"><path d="M20 3C28 2 30 9 35 13C41 19 35 25 35 30C33 38 25 34 19 37C12 39 9 33 6 28C0 22 5 17 7 11C10 5 14 4 20 3z" fill="${MIXED[m][1]}" stroke="#0003"/></svg>`).join('<i>▶</i>')}</p>` + wrap('mix12', `<div class="bo_b12">${d.it.map((x, i) => { const [p, q] = x.f ? [...MIXED[x.m][2]].reverse() : [...MIXED[x.m][2]], y = 44; return `<span class="${x.o ? 'oi_b12' : 'pa_b12'}"><svg viewBox="0 0 48 76" width="54" height="84" aria-hidden="true"><clipPath id="bt${i}_b12"><path d="${BT}"/></clipPath><path d="${BT}" fill="#eef4f4"/><g clip-path="url(#bt${i}_b12)"><g class="ly_b12"><path d="M0 24H48V${y}H0z" fill="${DYE[p]}"/><path d="M0 ${y}H48V76H0z" fill="${DYE[q]}"/></g><path class="mx_b12" d="M0 24H48V76H0z" fill="${MIXED[x.m][1]}"/><g class="dr_b12">${[[13, 33, 4], [24, 38, 5], [35, 31, 4], [14, 54, 5], [27, 50, 4], [36, 60, 5], [20, 65, 4]].map(([X, Y, r], j) => `<circle cx="${X}" cy="${Y}" r="${r}" fill="${DYE[j < 3 ? q : p]}"/>`).join('')}</g></g><path d="${BT}" fill="none" stroke="#50606a" stroke-width="2.5"/><path d="M15 1H33V9H15z" fill="#a8743f" stroke="#5e4214"/></svg><b>${h.esc(x.c)}</b></span>`; }).join('')}</div>`) });
  ON.mix12 = b => { b.classList.remove('on', 'dn_b12'); void b.offsetWidth; b.classList.add('on'); later(b, '_t', () => b.classList.add('dn_b12'), 1100); };

  // ---- depth の別版：提灯の大きさは、ばらばら。夜、地面に落ちた灯りの輪で、ほんとうの遠さが分かる ----
  const DX = (i, n) => 8 + (i + 0.5) * 284 / n, DY = (k, L) => 218 - k * (92 / Math.max(1, L - 1));
  def('depth12', 'dark', { kin: 'depth', ok: not(len(3, 6), ['ひろば', 'ちょうちん', 'てまえ', 'まつり']),
    gen(a, R, { K }) { const c = [...a], L = c.length, n = Math.min(7, L + 2); for (let t = 0; t < 80; t++) {
      const x = R.shuffle(seq(n)), z = R.shuffle(seq(n)), dc = fill(R, K, c, n - L), it = seq(n).map(i => ({ c: i < L ? c[i] : dc[i - L], k: i < L ? i : -1, x: x[i], z: z[i], y: R.int(0, 2) })).sort((p, q) => p.x - q.x), li = it.filter(p => p.k >= 0);
      const by = f => li.slice().sort(f).map(p => p.c).join(''); if ([by((p, q) => q.z - p.z), by((p, q) => p.z - q.z), by((p, q) => p.x - q.x), by((p, q) => q.x - p.x)].includes(a) || it.find(p => p.z === n - 1).k === 0) continue; // 大きさや、並びのままでは読めない
      return { it, L }; } return null; },
    solve: d => [d.it.filter(p => p.k >= 0).sort((p, q) => p.k - q.k).map(p => p.c).join('')],
    near: d => [d.it.filter(p => p.k >= 0).sort((p, q) => q.z - p.z).map(p => p.c).join(''), 'それは、大きい順。提灯は、もとから大きさがちがう。'],
    hints(d, a) { const b = d.it.slice().sort((p, q) => q.z - p.z)[0], o = d.it.find(p => p.k === 0); return ['提灯は、もともと大きさがばらばら。大きいから近い、とは言えない。では、提灯の真下の地面は。', `カメラを手で覆うと、夜になる。灯りのついた提灯は、真下の地面に、光の輪を落とす。いちばん大きい「${b.c}」が、いちばん近いわけではない。いちばん手前の地面を照らすのは「${o.c}」。輪のある所が手前の物から、奥へ順に読む。輪のない提灯は、消えている。`, head(a)]; },
    view(d, h, th) { const n = d.it.length, HZ = 112; return say(th, '夜祭りの広場につるした、大小の提灯。見物の人は、手前から奥へ歩いていく。') + wrap('depth12', svg(300, 232, `<rect class="sk_b12" width="300" height="232" rx="6"/><path class="gr_b12" d="M0 ${HZ}H300V226Q300 232 294 232H6Q0 232 0 226z"/><path class="gl_b12" d="${seq(11).map(i => `M${150 + (i - 5) * 14} ${HZ}L${150 + (i - 5) * 74} 232`).join('')}${[118, 128, 143, 165, 196].map(y => `M0 ${y}H300`).join('')}"/>${d.it.map((p, i) => { const x = f1(DX(i, n)), r = 12.5 + p.z * (n > 6 ? 1.1 : 1.4), y = 34 + p.y * 17 + (r - 12) * 0.6; const q = p.k < 0 ? '' : (y2 => { const s = (y2 - HZ) / 106; return `<ellipse class="po_b12" cx="${x}" cy="${f1(y2)}" rx="${f1(8 + s * 14)}" ry="${f1(2.6 + s * 4.6)}"/>`; })(DY(p.k, d.L)); return `${q}<g class="${p.k < 0 ? 'of_b12' : 'lt_b12'}"><path d="M${x} 0V${f1(y - r)}" stroke="#6d5a45" stroke-width="1.5"/><ellipse cx="${x}" cy="${f1(y)}" rx="${f1(r)}" ry="${f1(r * 1.1)}"/><path d="M${f1(x - r * 0.5)} ${f1(y - r * 1.02)}h${f1(r)}M${f1(x - r * 0.5)} ${f1(y + r * 1.02)}h${f1(r)}" stroke="#3a2a1c" stroke-width="3.5"/><text x="${x}" y="${f1(y + 6)}" text-anchor="middle">${h.esc(p.c)}</text></g>`; }).join('')}`, '提灯をつるした広場')); } });
  ON.depth12 = night();

  // ---- price の別版：はかりをゆすると、荷物が1つずつ落ちる。目盛りの減ったぶんが、落ちた荷物の重さ ----
  const reads = d => { let s = d.w.reduce((x, y) => x + y, 0); return d.w.map(v => { const r = s; s -= v; return r; }); }, tagOf = (d, v) => (d.tags.find(t => t[0] === v) || [0, ''])[1];
  def('price12', 'shake', { kin: 'price', ok: not(len(3, 5), ['にもつ', 'はかり', 'おもさ', 'めもり', 'ひとつ']),
    gen(a, R, { K }) { const c = [...a], u = uniq(c); for (let t = 0; t < 80; t++) { const v = R.shuffle([2, 3, 4, 5, 6, 7, 8, 9]).slice(0, u.length), w = c.map(x => v[u.indexOf(x)]), rs = reads({ w }), ex = rs.slice(0, -1); if (ex.some(r => v.includes(r))) continue; const dc = fill(R, K, c, ex.length + 1), nx = R.pick([2, 3, 4, 5, 6, 7, 8, 9].filter(x => !v.includes(x)));
      return { w, tags: u.map((x, i) => [v[i], x]).concat(ex.map((r, i) => [r, dc[i]]), [[nx, dc[ex.length]]]).sort((x, y) => x[0] - y[0]) }; } return null; },
    solve: d => [d.w.map(v => tagOf(d, v)).join('')], near: d => [reads(d).map(v => tagOf(d, v)).join(''), 'それは、のこった荷物ぜんぶの重さ。'],
    hints(d, a) { const r = reads(d); return ['はかりの数は、のっている荷物ぜんぶの重さ。1つずつの重さは、どこにも出ていない。けれど、荷物はしっかり積んでなさそうだ。', `端末を振ると、はかりがゆれて、荷物が上から1つずつ落ちて、数が減る。はじめは${r[0]}、1つ落ちると${r[1]}。${r[0]}や${r[1]}の札ではなく、減ったぶんの数の札を見る。落ちた順に、札の字を読む。`, head(a)]; },
    view(d, h, th) { const L = d.w.length, by = 122, H = 21; return say(th, 'はかりに積んだ荷物と、中身の札。') + wrap('price12', svg(290, 178, `<path d="M0 170H290" stroke="#8a6d43" stroke-width="4"/><path d="M92 ${by}H198L190 ${by + 9}H100z" fill="#8f9aa3" stroke="#4a555e" stroke-width="2"/><path d="M104 ${by + 9}H186L196 168H94z" fill="#c4513a" stroke="#6f2417" stroke-width="2"/><rect x="116" y="${by + 14}" width="58" height="28" rx="3" fill="#fffdf4" stroke="#4a555e" stroke-width="2"/><text class="nm_b12" x="145" y="${by + 35}" text-anchor="middle">${reads(d)[0]}</text>${d.w.map((_, i) => { const k = L - 1 - i, x = 117 + [0, 5, -4, 3, -5][k % 5], y = by - H * (k + 1), tx = (i % 2 ? 224 : 10) - x, ty = 168 - H * (Math.floor(i / 2) + 1) - y; return `<g class="bx_b12" style="--x:${tx}px;--y:${ty}px"><rect x="${x}" y="${y}" width="56" height="${H - 1}" rx="2" fill="${['#d9b27c', '#cfa56c'][k % 2]}" stroke="#6b4a26" stroke-width="1.6"/><path d="M${x + 28} ${y}v${H - 1}M${x} ${y + 10}h56" stroke="#8a5f33" stroke-width="2"/></g>`; }).join('')}`, 'はかりと荷物') + `<p class="tp_b12" data-r="${reads(d).concat(0).join()}" data-i="0"><i>記録</i><span>${reads(d)[0]}</span></p><div class="tg_b12">${d.tags.map(([v, c]) => `<span><small>${v}</small><b>${h.esc(c)}</b></span>`).join('')}</div>`); } });
  ON.price12 = b => { const t = Date.now(); if (t - (b._t0 || 0) < 350) return; b._t0 = t; const p = b.querySelector('.tp_b12'), r = p.dataset.r.split(','), i = (+p.dataset.i + 1) % r.length; p.dataset.i = i; b.querySelectorAll('.bx_b12').forEach((e, k) => e.classList.toggle('fl_b12', k < i)); b.querySelector('.nm_b12').textContent = r[i]; p.querySelector('span').textContent = r.slice(0, i + 1).join(' ▶ '); };

  // ---- receipt の別版：赤い下じき・青い下じき。同じ色のインクの字は、消えて見える。残った字で数える ----
  const GOODS = 'りんごあめ わたあめ たこやき やきそば らむね かきごおり いかやき べっこうあめ とうもろこし からあげ かざぐるま みずふうせん こおりみず あまざけ いちごあめ ぶどうあめ もちだんご やきとり ひやしあめ ほしいも くろみつもち きなこもち ぬいぐるみ ねこのおめん さるのおめん うちわ はなび てぬぐい まめだいふく けむりだま むぎちゃ つりざお えびせん なつみかん あさりごはん のしいか そらまめ ほたるかご みかんあめ ゆでたまご ぬりえ しろくま ふうりん うめぼし のりまき おにぎり つけもの えんぴつ けしごむ てぶくろ ゆのみ へちますい せんべい よもぎもち ゆずしお わりばし つまようじ さつまいも はちみつ くつひも めざまし ものさし かみひこうき やまのゆ とりのふえ おりがみ こむぎこ にんじん れんこん ほうれんそう みそしる つめきり はぶらし いろえんぴつ ろうそく あぶらあげ わさび たわし ふろしき ゆびわ きつねうどん なべしき'.split(' ').filter(w => !/[ーゃゅょっぁぃぅぇぉ]/.test(w) && [...w].length >= 3 && [...w].length <= 6);
  const cut = (x, k) => [...x.g].filter((_, i) => x.k[i] !== k), rd = (x, k) => cut(x, k)[x.n - 1] || ''; // k の色のインクが消えたとき、n つ目の字
  const INK = ['', '赤', '青'];
  def('receipt12', 'color', { kin: 'receipt', ok: not((w, c) => len(3, 5)(w, c) && [...w].every(x => GOODS.some(g => [...g].indexOf(x) > 0)), ['なまえ', 'みほん', 'したじき']),
    gen(a, R, { K }) { for (let t = 0; t < 40; t++) {
      const T = R.int(1, 2), O = 3 - T, used = new Set([a]);
      const mk = w => { const out = []; for (const ch of w) { const o = R.shuffle(GOODS.filter(g => !used.has(g) && !g.includes(a) && [...g].indexOf(ch) > 0)); let hit = null; for (const g of o.slice(0, 12)) { const L = [...g], p = L.indexOf(ch); for (let q = 0; q < 12 && !hit; q++) { const k = L.map((_, i) => (i === p ? R.pick([0, 0, O]) : R.pick([0, T, T, O]))), x = { g, k }; if (k.slice(0, p).every(v => v !== T)) continue; x.n = p + 1 - k.slice(0, p).filter(v => v === T).length; if (rd(x, T) === ch && rd(x, 0.5) !== ch && rd(x, O) !== ch && cut(x, T).length > 1 && k.includes(O) && k.includes(0)) hit = x; } if (hit) break; } if (!hit) return null; used.add(hit.g); out.push(hit); } return out; };
      const it = mk([...a]); if (!it || uniq(it.map(x => x.n)).length < 2) continue;
      const nm = R.shuffle(BANK.filter(w => [...w].length === 3 && w !== a && K.ok(w) && uniq([...w]).length === 3))[0], ex = mk([...nm]); if (!ex || uniq(ex.map(x => x.n)).length < 2) continue;
      if (ex.filter(x => cut(x, T).length !== x.n).length < 2) continue; // 見本は「残った字の最後」でも合わないように
      return { it, ex, nm }; } return null; },
    solve: d => uniq([1, 2].filter(k => d.ex.map(x => rd(x, k)).join('') === d.nm).map(k => d.it.map(x => rd(x, k)).join(''))),
    hints(d, a) { const k = [1, 2].find(q => d.ex.map(x => rd(x, q)).join('') === d.nm), x = d.ex[0]; return ['見本のレシートは、名前が破れていない。品物の字と、個数と、名前の3字。そのまま見ても、つじつまが合わない。', `色の下じきを重ねると、同じ色のインクの字だけ、見えなくなる。${INK[k]}い物をカメラに映すと、見本の1行目は「${cut(x, k).join('')}」。その${x.n}つ目が、名前の「${rd(x, k)}」。個数は、残った字の何番目かを表している。破れたほうも同じに、上の行から順に読む。`, head(a)]; },
    view(d, h, th) { const rc = (l, nm, t) => `<div><small>${t}</small>${l.map(x => `<p><span>${[...x.g].map((c, i) => `<b class="${['', 'r_b12', 'b_b12'][x.k[i]]}">${h.esc(c)}</b>`).join('')}</span><u>${x.n}つ</u></p>`).join('')}<p class="no_b12"><i>名前</i><u>${nm}</u></p></div>`;
      return say(th, '3色のインクで打ったレシートが2枚。片方は、名前が破れている。') + wrap('receipt12', `<div class="rc_b12">${rc(d.ex, h.esc(d.nm), '見本')}${rc(d.it, '？'.repeat(d.it.length), '破れたほう')}</div><video class="cam" muted playsinline hidden></video>`, `<span class="pal">${Object.entries(COL).map(([n, c]) => `<button type="button" data-toy="cs_col" data-c="${n}" style="background:${c}" aria-label="${n}"></button>`).join('')}</span>`); } });
  ON.receipt12 = (b, v) => { if (COL[v]) b.querySelector('.rc_b12').dataset.k = v; };

  // ---- sora の別版：昼は建物のあいだの空、夜は窓の灯り。明るい所は、昼と夜で入れかわる ----
  const DOT = { あ: '1f 01 05 06 04 04 08', い: '01 02 04 0c 14 04 04', う: '04 1f 11 11 01 02 04', え: '00 1f 04 04 04 04 1f', お: '02 1f 02 06 0a 12 02', か: '08 1f 09 09 09 09 12', き: '04 1f 04 1f 04 04 04', く: '0f 09 11 01 01 02 0c', け: '08 0f 12 02 02 02 04', こ: '00 1f 01 01 01 01 1f', さ: '0a 1f 0a 0a 02 04 08', す: '00 1f 01 02 04 0a 11', せ: '08 1f 09 0a 08 08 07', た: '0f 09 15 03 01 02 0c', ち: '02 1c 04 1f 04 04 08', て: '0e 00 1f 04 04 04 08', と: '08 08 08 0c 0a 08 08', な: '04 04 1f 04 04 08 10', に: '00 0e 00 00 00 00 1f', ぬ: '00 1f 01 0a 04 0a 10', ね: '04 1f 02 04 0e 15 04', の: '01 01 01 01 02 04 18', は: '00 0a 0a 0a 0a 11 11', ひ: '10 10 1f 10 10 10 0f', ふ: '00 1f 01 01 01 02 0c', へ: '00 00 08 14 02 01 00', ほ: '04 1f 04 04 15 15 04', ま: '00 1f 01 01 0a 04 02', む: '04 04 08 08 11 1f 01', め: '01 01 0a 06 04 0a 10', も: '00 1f 08 1f 08 08 07', ゆ: '00 0e 02 02 02 02 1f', よ: '1f 01 01 1f 01 01 1f', ら: '0e 00 1f 01 01 02 0c', り: '11 11 11 11 01 02 04', る: '04 14 14 14 15 15 16', れ: '10 10 10 11 12 14 18', ろ: '00 1f 11 11 11 11 1f', わ: '00 1f 11 11 01 02 0c' };
  const bitsOf = c => DOT[c].split(' ').map(x => parseInt(x, 16).toString(2).padStart(5, '0')).join(''), DK = Object.keys(DOT);
  def('sora12', 'dark', { kin: 'sora', ok: not((w, c) => len(3, 5)(w, c) && MECH.sora.ok(w, c) && [...w].slice(2).every(x => DOT[x]), ['かげえ', 'たてもの', 'そら', 'まど', 'カタカナ']),
    gen(a, R, ctx) { const c = [...a], s = MECH.sora.gen(c.slice(0, 2).join(''), R, ctx, 3), n = c.length - 2, at = R.shuffle([0, 1, 2]).slice(0, n).sort(); return { g: s.g, b: seq(3).map(i => (at.includes(i) ? bitsOf(c[2 + at.indexOf(i)]) : '')), r: seq(3).map(() => [R.int(6, 18), R.int(0, 2)]) }; },
    solve: d => [MECH.sora.solve({ g: d.g })[0] + d.b.filter(Boolean).map(x => DK.find(k => bitsOf(k) === x)).join('')],
    near: d => { const u = MECH.sora.solve({ g: d.g })[0], v = d.b.filter(Boolean).map(x => DK.find(k => bitsOf(k) === x)).join(''); return [v + u, '題は「朝から夜まで」。始まりは、朝のほう。']; },
    hints(d, a) { const n = d.b.filter(Boolean).length; return ['建物は、昼も夜も、黒いかたまり。昼と夜で、明るいのはどこだろう。', `昼に明るいのは、建物と建物のあいだの空。その形が、カタカナ2字になっている。カメラを手で覆うと夜になり、こんどは窓の灯りが、カタカナ${n}字になる。題のとおり、昼の2字から夜の${n}字へ、どちらも左から読む。`, head(a)]; },
    view(d, h, th) { const BW = 58, GW = 44, T = 30, CH = 78, X = k => 4 + k * (BW + GW), W = 4 * 2 + BW * 3 + GW * 2, H = T + CH + 12;
      const gap = d.g.map((g, k) => { const v = MECH.sora.view({ g: [g], win: [], flip: 0, top: [[3, 0], [3, 0]], lv: 3 }, h, {}), p = (v.match(/<svg x=[^>]*>(.*?)<\/svg>/) || [0, ''])[1]; return `<svg x="${X(k) + BW}" y="${T}" width="${GW}" height="${CH}" viewBox="0 0 44 78" overflow="hidden">${p}</svg>`; }).join('');
      const bl = seq(3).map(k => { const [r, z] = d.r[k], x = X(k); return `<path d="M${x} ${T + 1}V${T - r}${z === 1 ? `L${x + BW / 2} ${T - r - 8}L${x + BW} ${T - r}` : z === 2 ? `H${x + 20}V${T - r - 7}H${x + 38}V${T - r}H${x + BW}` : `H${x + BW}`}V${T + 1}z"/>`; }).join('');
      const wins = seq(3).map(k => seq(35).map(i => `<rect class="${d.b[k][i] === '1' ? 'w_b12' : ''}" x="${X(k) + 6 + (i % 5) * 9.6}" y="${T + 4 + Math.floor(i / 5) * 10}" width="7.600" height="8"/>`).join('')).join('');
      return say(th, '町の影絵。題は「朝から夜まで」。') + wrap('sora12', svg(W, H, `<rect class="sk_b12" width="${W}" height="${H}"/><g class="bd_b12">${bl}<rect x="4" y="${T}" width="${W - 8}" height="${CH}"/></g><g class="gp_b12">${gap}</g><g class="wi_b12">${wins}</g><rect y="${H - 12}" width="${W}" height="12" fill="#5b4a3a"/>`, '町の影絵')); } });
  ON.sora12 = night();

  // ---- spots の別版：写っているのは、別の場所ではなく、別の時刻。夜の灯りのつき方で、場所を見分ける ----
  // 4種の絵：昼の色の絵、夜にともる所（6つ）
  const PL = {
    house: ['<path d="M8 66V32L36 8L64 32V66z" fill="#e8cfa6"/><path d="M3 34L36 5L69 34L64 38L36 14L8 38z" fill="#b4533b"/>', [[22, 36], [36, 36], [50, 36], [22, 54], [36, 54], [50, 54]]],
    ship: ['<path d="M4 44H68L60 66H12z" fill="#3f6d92"/><path d="M12 44V25H56V44z" fill="#f4f0e4"/><path d="M36 26V6H45V26z" fill="#c4513a"/>', [[20, 35], [34, 35], [48, 35], [18, 55], [36, 55], [54, 55]]],
    tree: ['<path d="M32 66V50H40V66z" fill="#7a5330"/><path d="M36 4L52 26H46L60 44H50L66 58H6L22 44H12L26 26H20z" fill="#4d8a4b"/>', [[36, 17], [27, 34], [45, 34], [18, 51], [36, 49], [54, 51]]],
    tower: ['<path d="M22 66L27 18H45L50 66z" fill="#f2efe4"/><path d="M24 48L25.500 34H46.500L48 48z" fill="#c4513a"/><path d="M24 18H48L36 4z" fill="#5a6a78"/>', [[36, 24], [30, 38], [42, 38], [29, 57], [43, 57], [36, 12]]]
  }, PKN = Object.keys(PL), SW = 74, SH = 102;
  const place = (p, x, y) => `<g transform="translate(${x} ${y})">${PL[p.k][0].replace(/\.500/g, '.5')}${PL[p.k][1].map(([X, Y], i) => `<circle class="${p.l[i] ? 'ln_b12' : 'l0_b12'}" cx="${X}" cy="${Y}" r="5"/>`).join('')}</g>`;
  def('spots12', 'dark', { kin: 'spots', ok: not(len(3, 5), ['みなと', 'しゃしん', 'まっくら', 'ばしょ']),
    gen(a, R, { K }) { const c = [...a], u = uniq(c), dc = fill(R, K, c, 8 - u.length); for (let t = 0; t < 60; t++) {
      const ls = []; for (const k of PKN) { let p, q, n = 0; do { p = seq(6).map(() => R.int(0, 1)); q = seq(6).map(() => R.int(0, 1)); n++; } while (n < 200 && (p.some((v, i) => v !== q[i]) ? p.filter((v, i) => v !== q[i]).length < 3 : true) || [p, q].some(z => { const s = z.reduce((x, y) => x + y, 0); return s < 2 || s > 4; })); ls.push({ k, l: p }, { k, l: q }); }
      const g = R.shuffle(ls), at = R.shuffle(seq(8)).slice(0, u.length), pick = c.map(x => at[u.indexOf(x)]); if (pick.every((x, i) => !i || x > pick[i - 1])) continue;
      let j = 0; return { g: g.map((p, i) => ({ ...p, c: at.includes(i) ? u[at.indexOf(i)] : dc[j++] })), f: pick.map(i => ({ k: g[i].k, l: g[i].l })) }; } return null; },
    solve: d => { const o = d.f.map(f => d.g.filter(p => p.k === f.k && p.l.join() === f.l.join())); return o.every(x => x.length === 1) ? [o.map(x => x[0].c).join('')] : []; },
    hints(d, a) { const n = d.f[0].l.reduce((x, y) => x + y, 0), nm = { house: '家', ship: '船', tree: '木', tower: '灯台' }[d.f[0].k]; return ['切れはしに写っているのは、この町のどこか。けれど、今ではない。', `カメラを手で覆うと、絵の町も夜になる。左はしの切れはしは、灯りが${n}つともった${nm}。${nm}は2つあるので、灯りのついた所をくらべて、同じほうを選ぶ。切れはしの左から順に、その札の字を読む。`, head(a)]; },
    view: (d, h, th) => say(th, '港町の絵と、写真の切れはし。') + `<p class="ph_b12">${d.f.map(f => `<svg viewBox="0 0 72 72" width="56" height="56" role="img" aria-label="写真の切れはし"><rect width="72" height="72" fill="#10152a"/>${place(f, 0, 0)}</svg>`).join('')}</p>` + wrap('spots12', svg(300, 212, `<rect class="sk_b12" width="300" height="212" rx="5"/>${[0, 1].map(r => `<rect class="gd_b12" y="${70 + r * 104}" width="300" height="38"/>`).join('')}${d.g.map((p, i) => { const x = 2 + (i % 4) * SW, y = 4 + Math.floor(i / 4) * (SH + 2); return `<g class="pl_b12">${place(p, x + 1, y)}</g><rect x="${x + 24}" y="${y + 70}" width="26" height="26" rx="2" fill="#fbf3dc" stroke="#6b5a3c"/><text x="${x + 37}" y="${y + 90}" text-anchor="middle" font-size="19" font-weight="700" fill="#33220e">${h.esc(p.c)}</text>`; }).join('')}`, '港町の絵')) });
  ON.spots12 = night();

  // ---- skyline の別版：夜は、灯りしか見えない。けれど、灯りの無い高い塔も、後ろの灯りを隠している ----
  const lineAt = ([s, k]) => { const r = seq(5).map(i => (s < 2 ? i * 5 + k : k * 5 + i)); return s % 2 ? r.reverse() : r; }; // s：0上から 1下から 2左から 3右から
  const towers = (g, p) => { let m = 0; return lineAt(p).filter(i => { if (g[i] <= m) return false; m = g[i]; return true; }); }, litN = (d, p) => towers(d.g, p).filter(i => d.l[i]).length, rawN = (d, p) => lineAt(p).filter(i => d.l[i]).length;
  const same = (d, p) => { let m = 0, n = 0; lineAt(p).forEach(i => { if (d.g[i] >= m) { m = d.g[i]; n += d.l[i]; } }); return n; };
  const sorted = (d, f) => d.at.map(x => [f(x.p), x.c]).sort((x, y) => x[0] - y[0]);
  def('skyline12', 'dark', { kin: 'skyline', ok: not(len(3, 4), ['にんぎょう', 'はこにわ', 'あかり', 'たかさ', 'いしの']),
    gen(a, R, { K }) { const c = [...a], L = c.length, dc = fill(R, K, c, 2); for (let t = 0; t < 3000; t++) { // e：同じ高さの塔も見えるとしたときの数。どちらで数えても同じ人形だけを使う

      const g = seq(5).flatMap(() => R.shuffle([1, 2, 3, 4, 5])), l = g.map(() => (R.int(0, 99) < 62 ? 1 : 0)), d = { g, l }, by = {};
      R.shuffle(seq(20).map(i => [i >> 2 > 4 ? 0 : i % 4, i >> 2])).forEach(p => { const n = litN(d, p), e = same(d, p); if (e === n && rawN(d, p) > Math.max(n, 1)) (by[n] = by[n] || []).push(p); });
      const ns = R.shuffle(Object.keys(by).map(Number).filter(n => n)).slice(0, L).sort((x, y) => x - y); if (ns.length < L || (by[0] || []).length < 2) continue;
      d.at = ns.map((n, i) => ({ p: by[n][0], c: c[i] })); if (new Set(d.at.map(x => x.p[0])).size < 2) continue;
      const w = f => { const v = sorted(d, f); return new Set(v.map(x => x[0])).size === L ? v.map(x => x[1]).join('') : ''; }; if (w(p => rawN(d, p)) === a || w(p => towers(g, p).length) === a || w(p => { let m = 0; return lineAt(p).filter(i => l[i] && g[i] > m && (m = g[i])).length; }) === a) continue; d.at = R.shuffle(d.at.concat(dc.map((x, i) => ({ p: by[0][i], c: x })))); // 灯りが1つも見えない人形は、おとり。灯りだけ・塔だけを数えても、灯りの無い塔を忘れても、答えにならない
      return d; } return null; },
    solve: d => { const v = sorted(d, p => litN(d, p)).filter(x => x[0]); return new Set(v.map(x => x[0])).size === v.length ? [v.map(x => x[1]).join('')] : []; },
    hints(d, a) { const x = d.at.find(q => litN(d, q.p) === 0), z = d.at.find(q => litN(d, q.p)), n = towers(d.g, z.p).length, m = litN(d, z.p); return ['夜は、灯りの無い塔が、闇にまぎれて見えない。見えないだけで、塔はそこに立っている。', `カメラを手で覆うと、夜になる。人形「${z.c}」から見える塔は、低い塔が高い塔に隠れて、${n}つ。そのうち、灯りがあるのは${m}つ。人形「${x.c}」の前の灯りは、ぜんぶ、灯りの無い高い塔のかげなので、「${x.c}」はだまっている。昼に高さ、夜に灯りを確かめ、見える灯りの少ない人形から順に、字を読む。`, head(a)]; },
    view(d, h, th) { const C = 40, O = 42, S = O * 2 + C * 5, sd = d.at.map(x => x.p[0]), y0 = sd.includes(0) ? 0 : 28, y1 = sd.includes(1) ? S : S - 32, col = ['', '#f3ead2', '#e6d3a6', '#d3b478', '#b38c4d', '#8a6431'];
      const cell = d.g.map((v, i) => { const x = O + (i % 5) * C, y = O + Math.floor(i / 5) * C, q = v * 1.6; return `<g class="${d.l[i] ? 'li_b12' : ''}"><rect class="tw_b12" x="${f1(x + 2 - q / 2)}" y="${f1(y + 2 - q)}" width="${C - 5}" height="${C - 5}" rx="3" fill="${col[v]}" stroke="#5b4327"/><text class="hi_b12" x="${f1(x + C / 2 - 1 - q / 2)}" y="${f1(y + C / 2 + 5 - q)}" text-anchor="middle" font-size="17" font-weight="700" fill="${v > 3 ? '#fffaf0' : '#3b2a16'}">${v}</text>${d.l[i] ? `<circle class="la_b12" cx="${f1(x + C / 2 - 1 - q / 2)}" cy="${f1(y + C / 2 - 1 - q)}" r="8"/>` : ''}</g>`; }).join('');
      const doll = d.at.map(({ p: [s, k], c }) => { const m = O + k * C + C / 2, x = s < 2 ? m : s === 2 ? 17 : S - 17, y = s === 0 ? 17 : s === 1 ? S - 17 : m; return `<g class="dl" data-toy="cs_sky"><rect x="${s < 2 ? O + k * C : O}" y="${s < 2 ? O : O + k * C}" width="${s < 2 ? C : C * 5}" height="${s < 2 ? C * 5 : C}" class="ln"/><path d="M0 -22l6 7h-12z" transform="translate(${x} ${y}) rotate(${[180, 0, 90, 270][s]})" fill="#b4552d"/><circle cx="${x}" cy="${y}" r="15" fill="#fffaf0" stroke="#b4552d" stroke-width="2"/><text x="${x}" y="${y + 6}" text-anchor="middle" font-size="18" font-weight="700" fill="#3b2a16">${h.esc(c)}</text></g>`; }).join('');
      return say(th, '箱庭を囲む、石の人形。灯りの見える人形だけが、見える数の少ない順に、口を開く。') + wrap('skyline12', svg(S, S, `<rect class="gd_b12" x="${O - 4}" y="${O - 8}" width="${C * 5 + 6}" height="${C * 5 + 10}" rx="4"/>${cell}${doll}`, '塔の箱庭と、まわりの人形', 'cs-sky').replace(`viewBox="0 0 ${S} ${S}" width="${S}" height="${S}"`, `viewBox="0 ${y0} ${S} ${y1 - y0}" width="${S}" height="${y1 - y0}"`) + '<p class="cs-sm">数字は、塔の高さ。</p>'); } });
  ON.skyline12 = night();

  // ---- shadow の別版：ランプは描かれていない。夜ごとの、杭の影を逆へのばすと、ランプの置かれた石で交わる ----
  const SX = i => 33 + (i % 5) * 58.5, SY = i => 33 + Math.floor(i / 5) * 57, PX = i => 62 + (i % 4) * 58.5, PY = i => 61.5 + Math.floor(i / 4) * 57, ang = (x, y) => Math.round(Math.atan2(y, x) * 180 / Math.PI), dif = (p, q) => Math.abs(((p - q) % 360 + 540) % 360 - 180);
  const lampAt = (d, n) => seq(20).filter(i => d.p.every((q, j) => dif(n[j][0], ang(PX(q) - SX(i), PY(q) - SY(i))) < 7)), W8 = ['右', '右ななめ下', '下', '左ななめ下', '左', '左ななめ上', '上', '右ななめ上'];
  def('shadow12', 'dark', { kin: 'shadow', ok: not(noDbl(3, 5), ['すなはま', 'ランプ', 'とうだい', 'かげの', 'みぎ', 'ひだり']),
    gen(a, R, { K }) { const c = [...a], u = uniq(c); for (let t = 0; t < 200; t++) {
      const p = R.shuffle(seq(12)).slice(0, 4), xs = p.map(i => i % 4), ys = p.map(i => Math.floor(i / 4)); if (Math.max(...xs) - Math.min(...xs) < 2 || Math.max(...ys) - Math.min(...ys) < 2 || uniq(xs).length < 3) continue;
      const nt = i => p.map(q => { const x = PX(q) - SX(i), y = PY(q) - SY(i); return [ang(x, y), Math.round(Math.min(62, 16 + Math.hypot(x, y) * 0.26))]; });
      const good = seq(20).filter(i => { const n = nt(i); return seq(20).every(j => j === i || p.filter((q, k) => dif(n[k][0], ang(PX(q) - SX(j), PY(q) - SY(j))) > 13).length >= 2); }); if (good.length < u.length + 3) continue;
      const at = R.shuffle(good).slice(0, u.length), dc = fill(R, K, c, 20); let k = 0; return { p, g: seq(20).map(i => (at.includes(i) ? u[at.indexOf(i)] : dc[k++])), n: c.map(x => nt(at[u.indexOf(x)])), s: R.int(0, 7) * 45 + 20 }; } return null; },
    solve: d => { let o = ['']; d.n.forEach(n => { const h = lampAt(d, n); o = o.flatMap(w => h.map(i => w + d.g[i])); }); return o; },
    hints(d, a) { const n = d.n[0], w = n.map(x => W8[Math.round(((x[0] + 360) % 360) / 45) % 8]); return ['昼の影は、どの杭も同じ向き。夜の影は、杭ごとに向きがちがう。夜の灯りは、ずっと近くにある。', `カメラを手で覆うと1夜目になり、はなして、また覆うと2夜目になる。1夜目、${d.p[0] === Math.min(...d.p) ? 'いちばん上の段の杭の影は' : '影のひとつは'}${w[0]}へ伸びている。ランプは、その反対側。2本の影を杭から逆へのばして、交わる所の石が、ランプの置かれた石。夜の順に、石の字を読む。`, head(a)]; },
    view(d, h, th) { const sh = (q, an, l) => `<path transform="translate(${PX(q)} ${PY(q)}) rotate(${an})" d="M0 -5L${l} -8V8L0 5z"/>`;
      return say(th, '砂浜の、石と杭。夜ごとに、どれかの石へ置かれるランプは、描かれていない。') + wrap('shadow12', svg(300, 238, `<rect class="sn_b12" width="300" height="238" rx="6"/>${d.g.map((_, i) => `<ellipse class="st_b12" cx="${SX(i)}" cy="${SY(i)}" rx="19" ry="17"/>`).join('')}<g class="dy_b12">${d.p.map(q => sh(q, d.s, 24)).join('')}</g>${d.n.map(n => `<g class="nt_b12">${d.p.map((q, j) => sh(q, n[j][0], n[j][1])).join('')}</g>`).join('')}${d.p.map(q => `<circle cx="${PX(q)}" cy="${PY(q)}" r="7.5" fill="#a8743f" stroke="#4d3117" stroke-width="2.5"/>`).join('')}${d.g.map((c, i) => `<text x="${SX(i)}" y="${SY(i) + 7}" text-anchor="middle">${h.esc(c)}</text>`).join('')}`, '砂浜の石と杭') + `<p class="ni_b12" data-i="-1">${d.n.map((_, i) => `<i>${i + 1}夜目</i>`).join('')}</p>`); } });
  ON.shadow12 = night((b, on) => { if (!on) return; const p = b.querySelector('.ni_b12'), g = b.querySelectorAll('.nt_b12'), i = (+p.dataset.i + 1) % g.length; p.dataset.i = i; g.forEach((e, k) => e.classList.toggle('at_b12', k === i)); p.querySelectorAll('i').forEach((e, k) => e.classList.toggle('at_b12', k === i)); });

  addAny(`ghosts12|日なたのインク|光るインクの紙|光るインクで書いた紙と、窓のカーテン。|窓ぎわに、字の紙が置いてある。「光るインク。日に当てること」と、びんの札にある。|4
mix12|分かれた絵の具|2色のびんと紙|2色に分かれたびんと、しみのついた紙。|びんが並んでいる。だれも長いあいださわっていないらしく、どれも2色に分かれている。|3
depth12|大小の提灯|提灯の広場の絵|夜祭りの広場につるした、大小の提灯。見物の人は、手前から奥へ歩いていく。|夜祭りの広場の絵がある。提灯は、大きいのも小さいのも、まぜてつるしてある。|4
price12|積みあげた荷物|はかりと荷物|はかりに積んだ荷物と、中身の札。|はかりの上に、荷物が積んである。そばを通っただけで、ぐらりとした。|3
receipt12|3色のレシート|3色のレシート|3色のインクで打ったレシートが2枚。片方は、名前が破れている。|レシートが2枚ある。わきに、勉強で使う、色つきの透けた下じきが重ねてある。|5
sora12|朝から夜まで|町の影絵|町の影絵。題は「朝から夜まで」。|町の影絵が、掛けてある。題のわりに、描いてあるのは昼の町だけに見える。|3
spots12|暗い切れはし|港町の絵|港町の絵と、写真の切れはし。|港町の絵が、掛けてある。わきの写真の切れはしは、どれもひどく暗い。|3
skyline12|灯りの箱庭|塔の箱庭|箱庭を囲む、石の人形。灯りの見える人形だけが、見える数の少ない順に、口を開く。|塔の並んだ箱庭がある。豆電球が入っているのは、塔のうちの、いくつかだけらしい。|5
shadow12|描かれないランプ|砂浜の杭の絵|砂浜の、石と杭。夜ごとに、どれかの石へ置かれるランプは、描かれていない。|砂浜の絵がある。杭の影が、どれも長く伸びている。|4`);
}

{ // ==== 担当C ====
  // 既存の謎に、端末の機能を足した別版6種：stars12 船の丸窓／strata12 砂の箱／compass12 北をささない羅針盤／rail12 つり革／mirror12 いびつなつぼ／strings12 ガラスの笛
  // ヒントの文に、答えの言葉がたまたま入る盤は作らない
  const def = (id, sense, o) => def7(id, sense, { ...o, gen: (a, R, ctx, lv, th) => { const d = o.gen(a, R, ctx, lv, th); return d && o.hints(d, a).slice(0, 2).some(t => t.includes(a)) ? null : d; } });
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), RD = Math.PI / 180, f1 = v => +v.toFixed(1), sum = a => a.reduce((x, y) => x + y, 0);
  const btn = (toy, attr, t, label = '') => `<button type="button" class="cs-btn" data-toy="${toy}" ${attr}${label ? ` aria-label="${label}"` : ''}>${t}</button>`;
  const other = (a, R, ctx) => R.shuffle(ctx.dict.list.map(e => e.kana)).find(w => ctx.K.ok(w) && [...w].length === [...a].length && w !== a);

  // 端末を回した角度（右が＋、-180〜180）。画面が自動で回ったぶんは引いて、いつも「画面から見た傾き」にそろえる
  LAB.rollc12 = '📱 回す'; GRP.rollc12 = 't'; NEED.add('rollc12');
  DRIVE.rollc12 = b => { const s = /iP(hone|ad|od)|Mac/.test(navigator.userAgent) ? -1 : 1; return DRIVE.mot(b, a => { if (Math.hypot(a.x, a.y) < 4) return; const v = 180 - Math.atan2(-a.x * s, -a.y * s) * 180 / Math.PI + ((window.screen && screen.orientation && screen.orientation.angle) || 0); emit(b, ((v % 360) + 540) % 360 - 180); }); };

  // ==== 星座の札 → 船の丸窓：窓に貼った紙の星は、窓といっしょに傾く。空の星は、傾かない ====
  const GR = seq(36).map(i => [i % 6, Math.floor(i / 6)]).filter(([x, y]) => Math.hypot(x - 2.5, y - 2.5) < 2.75), SP = 41;
  const spots = d => { const at = new Map(d.s.map((s, i) => [s.x + ',' + s.y, i])); return d.s.map(s => d.p.map(([x, y]) => at.get(`${s.x + x - d.p[0][0]},${s.y + y - d.p[0][1]}`))).filter(o => o.every(i => i !== undefined)); };
  const word = (d, o) => o.map(i => d.s[i].c).join('');
  def('stars12', 'rollc12', { kin: 'stars', ok: len(3, 5),
    gen(a, R, ctx) {
      const c = [...a], L = c.length, f = other(a, R, ctx); if (!f) return null; const inG = (x, y) => GR.some(g => g[0] === x && g[1] === y);
      for (let t = 0; t < 300; t++) {
        const p = [[R.int(0, 3), R.int(0, 3)]]; for (let q = 0; q < 40 && p.length < L; q++) { const n = [R.int(0, 3), R.int(0, 3)], l = p[p.length - 1], m = Math.abs(n[0] - l[0]) + Math.abs(n[1] - l[1]); if (m && m < 4 && !p.some(z => z[0] === n[0] && z[1] === n[1]) && !p.some(z => z !== l && Math.abs((n[0] - l[0]) * (z[1] - l[1]) - (n[1] - l[1]) * (z[0] - l[0])) < 0.01)) p.push(n); }
        if (p.length < L) continue;
        const of = R.shuffle(seq(81).map(i => [i % 9 - 4, Math.floor(i / 9) - 4]).filter(([i, j]) => p.every(([x, y]) => inG(x + i, y + j)))), A = of[0], B = of.find(o => A && !p.some(([x, y]) => p.some(([u, v]) => x + o[0] === u + A[0] && y + o[1] === v + A[1]))); if (!A || !B) continue;
        const pp = R.shuffle(seq(L)).slice(0, 2), s = p.map(([x, y], i) => ({ x: x + A[0], y: y + A[1], c: c[i], g: 0 })).concat(p.map(([x, y], i) => ({ x: x + B[0], y: y + B[1], c: [...f][i], g: pp.includes(i) ? 1 : 0 })));
        const n = Math.min(7, 18 - s.length), dc = fill(R, ctx.K, [...a, ...f], n); R.shuffle(GR.filter(([x, y]) => !s.some(z => z.x === x && z.y === y))).slice(0, n).forEach(([x, y], i) => s.push({ x, y, c: dc[i], g: i % 2 }));
        const d = { p, s: R.shuffle(s) }; if (spots(d).length === 2 && ![0, 1].some(g => d.s.filter(z => z.g === g).map(z => z.c).join('').includes(a)) && !d.s.filter(z => !z.g).concat(d.s.filter(z => z.g)).map(z => z.c).join('').includes(a)) return d;
      } return null;
    },
    // 札の形になる並びは2つ。そのうち、窓に貼った紙（g）がまざらないほうが、本物の星座
    solve: d => spots(d).filter(o => o.every(i => !d.s[i].g)).map(o => word(d, o)),
    near: d => { const o = spots(d).find(o => o.some(i => d.s[i].g)); return o ? [word(d, o), 'その形には、紙の星がまざっている。'] : ['', '']; },
    hints: (d, a) => { const r = d.s.find(s => s.g), o = spots(d); return ['船がゆれると、窓は船といっしょに傾く。窓のむこうの海と空は、どうだろう。', `窓を傾けて、星の動きを見る。「${r.c}」は、窓といっしょに動くから、窓に貼った紙。海と同じで動かないのが、本物の星。札と同じ形は2か所にあり、太い丸は「${o.map(x => d.s[x[0]].c).join('」か「')}」。本物の星だけでできているほうを、太い丸から線の順に読む。`, head(a)]; },
    view: (d, h, th) => {
      const st = g => d.s.filter(s => s.g === g).map(s => { const x = f1((s.x - 2.5) * SP), y = f1((s.y - 2.5) * SP - 6); return `<g class="cs-star" data-toy="cs_star"><circle cx="${x}" cy="${y}" r="20" fill="transparent"/><circle class="s" cx="${x}" cy="${y}" r="15.5"/><text x="${x}" y="${y + 7}" text-anchor="middle">${h.esc(s.c)}</text></g>`; }).join('');
      const xs = d.p.map(p => p[0]), ys = d.p.map(p => p[1]), c = 19, w = Math.max(...xs) - Math.min(...xs), hh = Math.max(...ys) - Math.min(...ys), P = d.p.map(([x, y]) => [(x - Math.min(...xs)) * c + 12, (y - Math.min(...ys)) * c + 12]);
      const card = `<svg viewBox="0 0 ${w * c + 24} ${hh * c + 24}" width="${w * c + 24}" height="${hh * c + 24}" role="img" aria-label="星座の札"><path d="M${P.map(p => p.join(' ')).join('L')}"/>${P.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="${i ? 4.5 : 8.5}"${i ? '' : ' class="b"'}/>`).join('')}</svg>`;
      return say(th, '船の丸窓と、星座の札。窓のガラスに、紙の星を貼った子がいるという。') + `<div class="cd_c12">${card}</div>` + wrap('stars12', `<svg class="cs-svg pw_c12" viewBox="-146 -146 292 292" width="286" height="286" role="img" aria-label="船の丸窓"><clipPath id="pwc12"><circle r="131"/></clipPath><g clip-path="url(#pwc12)"><g class="sk"><rect x="-220" y="-220" width="440" height="440" fill="#141c3c"/><path d="M-220 113H220V220H-220z" fill="#2f6a86"/><path d="M-220 113H220" stroke="#9fd0df" stroke-width="2.5"/><path d="M-60 121h26M10 124h34M-18 129h18" stroke="#9fd0df" stroke-width="2"/>${st(0)}</g><g class="gs"><path d="M-104 -60Q-88 -96 -52 -110" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="8" stroke-linecap="round"/>${st(1)}</g></g><g class="gs"><circle r="137" fill="none" stroke="#b98a3a" stroke-width="14"/><circle r="130" fill="none" stroke="#6d4a1c" stroke-width="2"/><circle r="144" fill="none" stroke="#6d4a1c" stroke-width="2"/>${seq(8).map(i => `<circle cx="${f1(Math.sin(i * 45 * RD) * 137)}" cy="${f1(-Math.cos(i * 45 * RD) * 137)}" r="4.6" fill="#6d4a1c"/>`).join('')}<path d="M-9 -146h18v18h-18z" fill="#6d4a1c"/></g></svg>`, `<span class="rw_c12">↺ <input type="range" data-toyin="cs_tiltc12" min="-32" max="32" value="0" aria-label="窓の傾き"> ↻</span>`);
    } });
  // 指のときは窓が、端末を回したときは（窓は端末にくっついているので）空のほうが、画面の上で動く
  const port = (b, v, dev) => { const e = b.querySelector('.pw_c12'); e.style.setProperty('--g', `${dev ? 0 : v}deg`); e.style.setProperty('--k', `${dev ? -v : 0}deg`); };
  ON.stars12 = (b, v) => { if (v == null) return; const a = clamp(v, -40, 40); port(b, a, true); const i = b.querySelector('input'); if (i) i.value = a; };
  TOYS.cs_tiltc12 = el => port(el.closest('.cs-sens'), +el.value, false);

  // ==== 地層 → 砂の箱：平らにならした砂が、ななめに重なっている。傾いていたのは、箱のほう ====
  const TH = 10, HW = 80, tn = n => Math.tan(n * TH * RD), SAND = ['#d9b36c', '#b98350', '#ecd9a6', '#9c6b4a', '#cfa07a', '#e6c27a', '#a88a5c'];
  const stack = s => { const c = [8 + HW * Math.abs(tn(s[0]))]; for (let i = 1; i < s.length; i++) { const q = Math.abs(tn(s[i]) - tn(s[i - 1])); c.push(c[i - 1] + Math.max(8 + HW * q, 33 - 34 * q)); } const e = Math.abs(tn(s[s.length - 1])); return { c, H: c[c.length - 1] + Math.max(HW * e + 8, 34) }; };
  // 積み木を n 個はさんだ箱の形（n>0 左の下、n<0 右の下）。k＝大きさの割合
  const bricks = (n, W, x0, T) => { const m = Math.abs(n), a = m * TH * RD, w = W * 0.24, bh = (W * Math.cos(a) - w * 0.6) * Math.tan(a) / (m || 1), cx = x0 - Math.sign(n) * (W / 2 * Math.cos(a) - w / 2 - 1); return seq(m).map(i => `<rect x="${f1(cx - w / 2)}" y="${f1(T - bh * (i + 1))}" width="${f1(w)}" height="${f1(bh)}" fill="#c8553d" stroke="#5a2114" stroke-width="${W > 100 ? 2 : 1.2}"/>`).join(''); };
  const poseB = (n, W, H, xm, T) => { const a = n * TH * RD, x0 = xm - Math.sin(a) * H / 2; return { x0, t: [f1(x0), f1(T - Math.abs(Math.sin(a)) * W / 2), n * TH] }; };
  const BT = 292;
  def('strata12', 'rollc12', { kin: 'strata', ok: len(3, 5),
    gen(a, R, { K }) {
      const c = [...a], u = [...new Set(c)], n = Math.max(5, u.length + 1), dc = fill(R, K, c, n - u.length);
      for (let t = 0; t < 400; t++) { const s = R.shuffle([-3, -2, -1, 0, 1, 2, 3]).slice(0, n); if (stack(s).H > 232) continue; const g = R.shuffle(u.concat(dc)), m = c.map(x => s[g.indexOf(x)]); if (Math.max(...m) < 1 || Math.min(...m) > -1 || g.join('').includes(a)) continue; return { g, s, m }; } return null;
    },
    // 絵と同じだけ傾けた箱の中で、水平になる砂の面は1つだけ
    solve: d => [d.m.map(k => d.g[d.s.indexOf(k)]).join('')],
    near: d => { const r = d.m.map(k => d.g[d.s.indexOf(-k)]); return r.every(Boolean) && r.join('') !== d.m.map(k => d.g[d.s.indexOf(k)]).join('') ? [r.join(''), '傾きが、左右逆らしい。'] : ['', '']; },
    hints: (d, a) => { const k = d.m[0]; return ['「平らにならした」はずの砂が、ななめに重なっている。ななめだったのは、砂のほうだろうか。', `砂を平らにならしたとき、箱が傾いていた。絵は、そのときの箱の置き方。1枚目の絵は、積み木が${k ? `${k > 0 ? '左' : '右'}の下に${Math.abs(k)}つ` : '無い'}。箱を同じように傾けて、台と平行になった砂の面の、札の字を取る。絵の順に読む。`, head(a)]; },
    view: (d, h, th) => {
      const { c, H } = stack(d.s), n = d.s.length, L = d.m.length, ln = i => [-HW, f1(-(c[i] - HW * tn(d.s[i]))), HW, f1(-(c[i] + HW * tn(d.s[i])))], cw = L === 4 ? 72 : 90;
      const mini = k => { const W = 40, h2 = 34, T = 54, p = poseB(k, W, h2, 38, T); return `<b><svg viewBox="0 0 76 60" width="${cw - 6}" height="${Math.round((cw - 6) * 60 / 76)}" role="img" aria-label="箱の置き方の絵"><path d="M2 ${T + 1.5}H74" stroke="#7a5330" stroke-width="3"/>${bricks(k, W, p.x0, T)}<path transform="translate(${p.t[0]} ${p.t[1]}) rotate(${p.t[2]})" d="M-20 -34V0H20V-34" fill="#eef4f4" stroke="#3d5560" stroke-width="2.6"/></svg></b>`; };
      const body = seq(n).reverse().map(i => { const l = ln(i); return `<path d="M${l[0]} ${l[1]}L${l[2]} ${l[3]}V0H${-HW}z" fill="${SAND[i % 7]}" stroke="#5d3d22" stroke-width="1.6"/>`; }).join('');
      const tile = i => { const dq = i < n - 1 ? tn(d.s[i + 1]) - tn(d.s[i]) : 0, x = Math.sign(dq) * 46, y = -(c[i] + x * tn(d.s[i])); return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${-d.s[i] * TH})"><rect x="-14" y="-27" width="28" height="26" rx="3" fill="#fffdf6" stroke="#33291c" stroke-width="1.6"/><text y="-7" text-anchor="middle">${h.esc(d.g[i])}</text></g>`; };
      return say(th, '砂の箱。砂を足しては平らにならし、札を1枚ずつ、のせていったという。') + `<p class="mm7 bx_c12">${d.m.map(mini).join('')}</p>` + wrap('strata12', `<svg class="cs-svg sb_c12" data-h="${f1(H)}" data-k="0" viewBox="0 0 300 ${BT + 10}" width="290" height="${Math.round((BT + 10) * 290 / 300)}" role="img" aria-label="砂の入ったガラスの箱"><g class="rt"><path d="M-80 ${BT}H380V${BT + 90}H-80z" fill="#a97a4c"/><path d="M-80 ${BT}H380" stroke="#5d3d22" stroke-width="3"/><g class="bk"></g><g class="bx" style="transform:translate(150px,${BT}px)">${body}${seq(n).map(tile).join('')}<path d="M${-HW} ${-f1(H)}V0H${HW}V${-f1(H)}" fill="none" stroke="#3d5560" stroke-width="5" stroke-linejoin="round"/></g></g></svg>`, `${btn('cs_brickc12', 'data-k="1"', '🧱 左', '左の下に積み木')} ${btn('cs_brickc12', 'data-k="-1"', '右 🧱', '右の下に積み木')}`);
    } });
  const box = (b, n, dev) => { const e = b.querySelector('.sb_c12'), p = poseB(n, HW * 2, +e.dataset.h, 150, BT); e.dataset.k = n; e.querySelector('.bx').style.transform = `translate(${p.t[0]}px,${p.t[1]}px) rotate(${p.t[2]}deg)`; e.querySelector('.bk').innerHTML = bricks(n, HW * 2, p.x0, BT); e.querySelector('.rt').style.transform = dev ? `translateY(-22px) rotate(${-n * TH}deg) scale(.8)` : ''; };
  ON.strata12 = (b, v) => { if (v == null) return; const n = clamp(Math.round(v / TH), -3, 3); if (n !== +b.querySelector('.sb_c12').dataset.k || !b._dev) { b._dev = true; box(b, n, true); } };
  TOYS.cs_brickc12 = el => { const b = el.closest('.cs-sens'); b._dev = false; box(b, clamp(+b.querySelector('.sb_c12').dataset.k + +el.dataset.k, -3, 3), false); };

  // ==== 羅針盤 → 北をささない羅針盤：砂の下の磁石へ、針がひかれる ====
  const CP = 52, CN = 5, CS = CP * CN, mid = i => [(i % CN + 0.5) * CP, (Math.floor(i / CN) + 0.5) * CP], ang = (p, q) => ((Math.atan2(q[0] - p[0], p[1] - q[1]) / RD) + 360) % 360;
  // 羅針盤は、低いほうへすべる。今ある所から動きはじめる
  LAB.slidec12 = '📱 傾き'; GRP.slidec12 = 't'; NEED.add('slidec12');
  DRIVE.slidec12 = b => { let z = null, o; return DRIVE.ori(b, e => { if (!z) { z = [e.gamma, e.beta]; o = b.querySelector('.sn_c12').dataset.vjj.split(',').map(Number); } emit(b, [o[0] + (e.gamma - z[0]) / 34, o[1] + (e.beta - z[1]) / 34]); }); };
  def('compass12', 'slidec12', { kin: 'compass',
    gen(a, R, { K }) { for (let t = 0; t < 80; t++) { const d = board(a, R, K, CN * CN, false), s = R.pick([6, 8, 16, 18, 12]); if (d.at.includes(s)) continue; const p = [s, ...d.at].map(mid), q = ang(p[0], p[1]); if (q < 50 || q > 310 || p.some((x, i) => i && Math.hypot(x[0] - p[i - 1][0], x[1] - p[i - 1][1]) < CP * 1.9)) continue; return { ...d, s }; } return null; },
    hints: (d, a) => { const q = ang(mid(d.s), mid(d.at[0])), D = ['上', '右ななめ上', '右', '右ななめ下', '下', '左ななめ下', '左', '左ななめ上'][Math.round(q / 45) % 8]; return ['羅針盤の針は、ほんとうは北をさす。この針は、輪の「北」を向いていない。砂の下に、何かある。', `針は、砂の下の磁石にひかれている。はじめに針がさしているのは、${D}のほう。針の向くほうへ羅針盤を動かしていくと、真上で針がくるくる回って、磁石が1つ掘り出せる。すると針は、次の磁石をさす。針が北へもどるまで、掘り出した順に、その場所の字を読む。`, head(a)]; },
    view: (d, h, th) => { const p = mid(d.s); return say(th, '砂に書いた字と、おかしな羅針盤。') + wrap('compass12', `<div class="sn_c12" data-drjj="1" data-vjj="${f1(p[0] / CS * 1000) / 1000},${f1(p[1] / CS * 1000) / 1000}" data-s="${d.s}" data-at="${d.at.join()}" data-i="0">${d.g.map(c => `<b>${h.esc(c)}</b>`).join('')}<div class="cp_c12" style="left:${p[0]}px;top:${p[1]}px"><svg viewBox="-42 -42 84 84" width="84" height="84" role="img" aria-label="羅針盤"><circle r="33" fill="#fff" fill-opacity=".12" stroke="#8a6a2c" stroke-width="8"/><circle r="37.5" fill="none" stroke="#4b3512" stroke-width="1.5"/><circle r="28.5" fill="none" stroke="#4b3512" stroke-width="1.5"/><path d="M0 -29l-5 7h10z" fill="#4b3512"/><circle cy="-34" r="7.5" fill="#fff6da" stroke="#4b3512"/><text y="-30.3" text-anchor="middle" font-size="10.5" font-weight="700" fill="#33220e">北</text><g class="nd" style="transform:rotate(${f1(ang(p, mid(d.at[0])))}deg)" data-a="${f1(ang(p, mid(d.at[0])))}"><path d="M0 -27L6 -12H-6z" fill="#c4312a" stroke="#5f120d"/><path d="M0 27L6 12H-6z" fill="#8d98a3" stroke="#3c444c"/></g></svg></div></div>`, `<span class="rw_c12">👆 ✥</span> ${btn('cs_buryc12', '', '⏮ はじめ')}`); } });
  const needle = (b, a, spin) => { const n = b.querySelector('.nd'), o = +n.dataset.a, w = o + ((a - o) % 360 + 540) % 360 - 180 + (spin ? 720 : 0); n.dataset.a = w; n.classList.toggle('sp', !!spin); n.style.transform = `rotate(${f1(w)}deg)`; };
  ON.compass12 = (b, v) => {
    if (!v) return; const e = b.querySelector('.sn_c12'), x = clamp(v[0], 0.06, 0.94), y = clamp(v[1], 0.06, 0.94), at = e.dataset.at.split(',').map(Number), i = +e.dataset.i, p = [x * CS, y * CS], c = e.querySelector('.cp_c12'); e.dataset.vjj = `${x},${y}`; c.style.left = `${p[0]}px`; c.style.top = `${p[1]}px`; if (b._dig) return;
    if (i >= at.length) { needle(b, 0); return; } const m = mid(at[i]); if (Math.hypot(p[0] - m[0], p[1] - m[1]) > 19) { needle(b, ang(p, m)); return; }
    b._dig = setTimeout(() => { b._dig = 0; e.querySelectorAll('b')[at[i]].classList.add('dg'); e.dataset.i = i + 1; ON.compass12(b, e.dataset.vjj.split(',').map(Number)); }, 900); needle(b, ang(p, m), true);
  };
  TOYS.cs_buryc12 = el => { const b = el.closest('.cs-sens'), e = b.querySelector('.sn_c12'); clearTimeout(b._dig); b._dig = 0; e.dataset.i = 0; e.querySelectorAll('.dg').forEach(x => x.classList.remove('dg')); ON.compass12(b, mid(+e.dataset.s).map(v => v / CS)); };

  // ==== 踏切の信号 → つり革の写真：列車が曲がると、つり革は反対へ振れる ====
  const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0], RN = 5, RP = 47, ride = (d, sg) => { let x = d.x, y = d.y, q = d.q; return d.t.map(t => { q = (q + t * sg + 4) % 4; x += DX[q]; y += DY[q]; return x < 0 || y < 0 || x >= RN || y >= RN ? -1 : y * RN + x; }); };
  // 車内の絵：k＝つり革の振れ（-1 左・0 まっすぐ・1 右）
  const strap = (k, w) => `<svg class="st_c12" viewBox="0 0 58 54" width="${w}" height="${Math.round(w * 54 / 58)}" role="img" aria-label="車内のつり革"><rect x="1" y="1" width="56" height="52" rx="5" fill="#e8dcc0" stroke="#6b5236" stroke-width="2"/><rect x="7" y="21" width="44" height="22" rx="3" fill="#bfe0ee" stroke="#6b5236" stroke-width="1.5"/><path d="M2 8H56" stroke="#7b8790" stroke-width="4"/><g class="sw" style="transform:rotate(${-k * 30}deg)"><path d="M29 8V27" stroke="#8a5a2c" stroke-width="4"/><path d="M29 26L20.5 40H37.5z" fill="none" stroke="#c4312a" stroke-width="4" stroke-linejoin="round"/></g></svg>`;
  const car = '<path d="M-9 11V-5Q-9 -15 0 -15Q9 -15 9 -5V11z" fill="#c4513a" stroke="#4a2018" stroke-width="2"/><path d="M-6 -4Q0 -12 6 -4L5 0H-5z" fill="#d6ecf7" stroke="#4a2018"/><path d="M-5 5H5" stroke="#f3d9a4" stroke-width="2.4"/>';
  def('rail12', 'sway', { kin: 'rail',
    gen(a, R, { K }) { const c = [...a]; for (let t = 0; t < 200; t++) { const d = { x: R.int(1, 3), y: R.int(1, 3), q: R.int(0, 3), t: c.map(() => (R.int(0, 1) ? 1 : -1)) }; if (new Set(d.t).size < 2) continue; const s = d.y * RN + d.x, p = ride(d, 1), w = ride(d, -1); if ([p, w].some(o => o.includes(-1) || o.includes(s)) || new Set(p).size < c.length) continue; const dc = R.shuffle(K.G.slice(0, 45).filter(x => !c.includes(x))); return { ...d, g: seq(RN * RN).map(i => (i === s ? '' : p.includes(i) ? c[p.indexOf(i)] : dc[i])) }; } return null; },
    // t：＋1 右へ曲がる・−1 左へ曲がる。写真のつり革は、その反対へ振れている
    solve: d => [ride(d, 1).map(i => d.g[i]).join('')],
    near: d => [ride(d, -1).map(i => d.g[i]).join(''), 'つり革の振れたほうへ、曲がったのだろうか。'],
    hints: (d, a) => { const p = ride(d, 1)[0]; return ['列車が曲がるとき、中に立っている人は、どちらへよろけるだろう。つり革も、同じほうへ振れる。', `試しに列車を曲げて、車内のつり革を見る。右へ曲がれば左へ、左へ曲がれば右へ振れる。1枚目の写真は${d.t[0] > 0 ? '左' : '右'}へ振れているので、列車は${d.t[0] > 0 ? '右' : '左'}へ曲がって「${d.g[p]}」の駅に着いた。左右は、走る列車から見た左右。写真1枚で1駅ずつ進み、着いた駅の字を順に読む。`, head(a)]; },
    view: (d, h, th) => { const X = i => (i % RN + 0.5) * RP, Y = i => (Math.floor(i / RN) + 0.5) * RP, S = RN * RP; return say(th, '線路の図と、車内のつり革の写真。列車は、駅を出るたびに、右か左へ曲がったという。') + `<p class="mm7 ph_c12">${d.t.map(t => strap(-t, 44)).join('')}</p>` + wrap('rail12', `<svg class="cs-svg rl_c12" data-x="${d.x}" data-y="${d.y}" data-q="${d.q}" data-n="${[d.x, d.y, d.q].join()}" viewBox="0 0 ${S} ${S}" width="${S}" height="${S}" role="img" aria-label="線路の図"><rect width="${S}" height="${S}" rx="8" fill="#dfe8c8"/>${seq(RN).map(k => [`M${RP / 2} ${(k + 0.5) * RP}H${S - RP / 2}`, `M${(k + 0.5) * RP} ${RP / 2}V${S - RP / 2}`].map(p => `<path d="${p}" stroke="#6b5236" stroke-width="7"/><path d="${p}" stroke="#f1e3c6" stroke-width="3" stroke-dasharray="4 4"/>`).join('')).join('')}${d.g.map((c, i) => `<circle cx="${X(i)}" cy="${Y(i)}" r="16" fill="${c ? '#fffdf6' : '#ffd98a'}" stroke="#6b5236" stroke-width="2.4"/>${c ? `<text x="${X(i)}" y="${Y(i) + 7}" text-anchor="middle">${h.esc(c)}</text>` : ''}`).join('')}<circle class="on" cx="${(d.x + 0.5) * RP}" cy="${(d.y + 0.5) * RP}" r="18" fill="none" stroke="#c4312a" stroke-width="4"/><g class="tr" style="transform:${pos(d.x, d.y, d.q)}">${car}</g></svg>`, `<span class="lv_c12">${strap(0, 60)}</span>${btn('cs_railc12', 'data-k="0"', '↰', '列車を左へ曲げる')} ${btn('cs_railc12', 'data-k="1"', '↱', '列車を右へ曲げる')} ${btn('cs_railc12', 'data-k="9"', '⏮')}`); } });
  const pos = (x, y, q) => { const m = ((q % 4) + 4) % 4; return `translate(${(x + 0.5 - DX[m] * 0.5) * RP}px,${(y + 0.5 - DY[m] * 0.5) * RP}px) rotate(${q * 90}deg) scale(.8)`; }; // 駅の手前にとめて、着いた駅の字が読めるようにする
  const train = (b, x, y, q, k) => { const e = b.querySelector('.rl_c12'); Object.assign(e.dataset, { x, y, q }); e.querySelector('.tr').style.transform = pos(x, y, q); const o = e.querySelector('.on'); o.setAttribute('cx', (x + 0.5) * RP); o.setAttribute('cy', (y + 0.5) * RP); b.querySelector('.lv_c12 .sw').style.transform = `rotate(${-k * 30}deg)`; };
  ON.rail12 = (b, v) => { if (v == null) return; const e = b.querySelector('.rl_c12'), k = v ? 1 : -1, q = +e.dataset.q + k, m = ((q % 4) + 4) % 4, x = +e.dataset.x + DX[m], y = +e.dataset.y + DY[m]; if (x < 0 || y < 0 || x >= RN || y >= RN) { const t = e.querySelector('.tr'); if (t.animate) t.animate([{ opacity: 1 }, { opacity: 0.3 }, { opacity: 1 }], 260); return; } train(b, x, y, q, -k); };
  TOYS.cs_railc12 = el => { const b = el.closest('.cs-sens'), k = +el.dataset.k; if (k < 9) ON.rail12(b, k); else { const [x, y, q] = b.querySelector('.rl_c12').dataset.n.split(',').map(Number); train(b, x, y, q, 0); } };

  // ==== 鏡の間 → いびつなつぼ：左と右で、べつのつぼの半分どうしがつながっている。鏡を立てると、まるごとになる ====
  // つぼの形：5つの高さの太さ（0〜2）。どの2つも、合わせて4つぶん以上ちがう12種
  const POTS = ['20010', '12002', '22212', '00210', '12220', '00021', '20201', '20122', '22100', '01222', '02201', '00102'], wd = k => 8 + k * 11.5;
  const HALF = POTS.map(p => { const x = [...p].map(k => wd(+k)), y = [4, 18, 33, 48, 62]; return `M0 1H${x[0]}V4${[1, 2, 3, 4].map(i => `C${x[i - 1]} ${y[i - 1] + 8} ${x[i]} ${y[i] - 8} ${x[i]} ${y[i]}`).join('')}V65H0`; });
  const hf = (i, side, c = '') => `<path d="${HALF[i]}z"${side ? '' : ' transform="scale(-1 1)"'}${c ? ` class="${c}"` : ''}/>`;
  def('mirror12', 'sway', { kin: 'mirror',
    gen(a, R, { K }) { const c = [...a], L = c.length, o = R.shuffle(seq(12)), dc = fill(R, K, c, 12 - L), ch = c.concat(dc), slot = R.shuffle(seq(12)), z = Array(12); slot.forEach((p, i) => { z[p] = { s: o[i], c: ch[i] }; }); const at = slot.slice(0, L); if (new Set(at.map(p => p % 2)).size < 2 || at.every((p, i) => !i || p > at[i - 1])) return null; return { c: seq(6).map(i => ({ l: z[i * 2], r: z[i * 2 + 1] })), m: o.slice(0, L) }; },
    solve: d => [d.m.map(m => d.c.flatMap(x => [x.l, x.r]).find(x => x.s === m).c).join('')],
    hints: (d, a) => { const i = d.c.findIndex(x => x.l.s === d.m[0] || x.r.s === d.m[0]), s = d.c[i].l.s === d.m[0] ? '左' : '右'; return ['切り絵のつぼは、どれも左と右がそろっていない。紙のつぼは、どれも左と右が、ぴったり同じ。', `切り絵は、左半分と右半分が、べつべつのつぼ。まん中に鏡を立てて、片側だけを映すと、まるごとのつぼになる。紙のはじめのつぼは、${i < 3 ? '上' : '下'}の段の左から${i % 3 + 1}枚目の、${s}半分。その半分の下の字を取る。紙の順に読む。`, head(a)]; },
    view: (d, h, th) => { const v = '-36 -2 72 70'; return say(th, 'いびつなつぼの切り絵と、手鏡がひとつ。') + `<p class="mm7 ms_c12">${d.m.map(m => `<b><svg viewBox="${v}" width="${d.m.length > 5 ? 42 : 48}" height="${d.m.length > 5 ? 40 : 46}" role="img" aria-label="つぼの紙">${hf(m, 0)}${hf(m, 1)}</svg></b>`).join('')}</p>` + wrap('mirror12', `<div class="kg_c12">${d.c.map(x => `<span><svg viewBox="${v}" width="82" height="80" role="img" aria-label="切り絵"><g class="n">${hf(x.l.s, 0)}${hf(x.r.s, 1)}</g><g class="l"><rect x="0" y="-2" width="36" height="70" class="gl"/>${hf(x.l.s, 0)}${hf(x.l.s, 1, 'rf')}</g><g class="r"><rect x="-36" y="-2" width="36" height="70" class="gl"/>${hf(x.r.s, 1)}${hf(x.r.s, 0, 'rf')}</g><path class="ax" d="M0 -2V68"/></svg><b>${h.esc(x.l.c)}</b><b>${h.esc(x.r.c)}</b></span>`).join('')}</div>`, `${btn('cs_mirc12', 'data-k="0" aria-pressed="false"', '◧ 🪞', '鏡に左を映す')} ${btn('cs_mirc12', 'data-k="1" aria-pressed="false"', '🪞 ◨', '鏡に右を映す')}`); } });
  // 同じほうへもう一度で、鏡をどける
  ON.mirror12 = (b, v) => { if (v == null) return; const k = v ? 'R' : 'L', n = b.dataset.m === k ? '' : k; b.dataset.m = n; b.querySelectorAll('[data-toy="cs_mirc12"]').forEach(x => x.setAttribute('aria-pressed', String(n === (x.dataset.k === '1' ? 'R' : 'L')))); };
  TOYS.cs_mirc12 = el => ON.mirror12(el.closest('.cs-sens'), +el.dataset.k);

  // ==== 竪琴の弦 → ガラスの笛：鳴るのは、水でも管でもなく、残った空気。長いほど低い ====
  const AIR = r => 15 + r * 13, inv = (x, y) => (x < y ? -1 : 1);
  def('strings12', 'blow', { kin: 'strings', ok: (w, c) => len(3, 6)(w, c) && new Set(w).size >= 3,
    gen(a, R, { K }) {
      const c = [...a], u = [...new Set(c)], n = Math.max(6, Math.min(7, u.length + 1)), g = R.shuffle(u.concat(fill(R, K, c, n - u.length))); // g[r]＝空気の短いほうから r 番目（高い音から）
      for (let t = 0; t < 300; t++) {
        const o = R.shuffle(seq(n)), p = o.map(r => ({ c: g[r], a: AIR(r), w: R.int(3, 14) * 5 })); if (new Set(p.map(x => x.w)).size < n || new Set(p.map(x => x.a + x.w)).size < n || p.some(x => x.a + x.w > 122)) continue;
        // せんの無い3本：水の多い順でも、管の長い順でも（どちら向きでも）、鳴った音の高さと合わない
        const op = R.shuffle(seq(n)).slice(0, 3), mix = f => { const q = [[0, 1], [0, 2], [1, 2]].map(([i, j]) => inv(p[op[i]].a, p[op[j]].a) * inv(f(p[op[i]]), f(p[op[j]]))); return new Set(q).size > 1; };
        const far = f => Math.min(...[[0, 1], [0, 2], [1, 2]].map(([i, j]) => Math.abs(f(p[op[i]]) - f(p[op[j]])))) >= 12; if ((p.map(x => x.c).join('') + op.slice().sort((x, y) => x - y).map(i => p[i].c).join('')).includes(a) || !mix(x => x.w) || !mix(x => x.a + x.w) || !far(x => x.w) || !far(x => x.a + x.w)) continue;
        return { p, op: op.sort((x, y) => x - y), m: c.map(x => g.indexOf(x)) }; // m：上から何本目の線か
      } return null;
    },
    solve: d => { const s = d.p.slice().sort((x, y) => x.a - y.a); return [d.m.map(r => s[r].c).join('')]; },
    near: d => { const s = d.p.slice().sort((x, y) => y.a - x.a), w = d.m.map(r => s[r].c).join(''), q = d.p.slice().sort((x, y) => x.a - y.a); return w === d.m.map(r => q[r].c).join('') ? ['', ''] : [w, '音の高い低いが、逆らしい。']; },
    hints: (d, a) => { const s = d.p.slice().sort((x, y) => x.a - y.a); return ['水の多さだけでも、管の長さだけでも、鳴った音の高さは決まっていない。管の中で、水のほかに残っている物は。', `せんの無い3本を吹くと、水の上の空いた所が短い管ほど、高い音が出る。せんのある管も、同じはず。空いた所がいちばん短いのは「${s[0].c}」で、楽譜のいちばん上の線。そこから長い順に、下の線へ当てはめて、楽譜の点を左から読む。`, head(a)]; },
    view: (d, h, th) => {
      const n = d.p.length, g = 294 / n, rh = 15, SH = (n - 1) * rh + 22, y = r => 11 + r * rh, rk = i => d.p.filter(x => x.a < d.p[i].a).length, SX = 92, st = (x, w) => seq(n).map(r => `<path d="M${x} ${y(r)}h${w}" stroke="#a48b67" stroke-width="1.5"/>`).join('');
      const tube = (x, i) => { const cx = f1(g * (i + 0.5)), T = 22, B = T + x.a + x.w, op = d.op.includes(i); return `<path d="M${cx - 12} ${T + x.a}V${B - 10}a12 10 0 0 0 24 0V${T + x.a}z" fill="#5fa9cc"/><path d="M${cx - 12} ${T}V${B - 10}a12 10 0 0 0 24 0V${T}" fill="#fff" fill-opacity=".25" stroke="#4d6d7c" stroke-width="2.6"/>${op ? `<g class="nt"><path d="M${cx - 9} 14q4.5 -7 9 0t9 0" fill="none" stroke="#c4312a" stroke-width="3" stroke-linecap="round"/></g>` : `<path d="M${cx - 10} ${T - 13}h20l-2.5 20h-15z" fill="#b98350" stroke="#5d3d22" stroke-width="1.6"/>`}<text x="${cx}" y="170" text-anchor="middle">${h.esc(x.c)}</text>`; };
      const nx = (294 - SX - 16) / d.m.length;
      return say(th, '水の入ったガラスの笛と、楽譜。せんの抜けた笛は、3本だけ。') + wrap('strings12', `<svg class="cs-svg fl_c12" viewBox="0 0 294 178" width="294" height="178" role="img" aria-label="水の入ったガラスの管"><path d="M0 26H294" stroke="#8a6138" stroke-width="9"/>${d.p.map(tube).join('')}</svg><svg class="cs-svg sc_c12" viewBox="0 0 294 ${SH + 20}" width="294" height="${SH + 20}" role="img" aria-label="楽譜"><rect x="1" y="1" width="${SX - 14}" height="${SH + 18}" rx="5" fill="#f6ead0" stroke="#b99b66"/><rect x="${SX - 6}" y="1" width="${294 - SX + 5}" height="${SH + 18}" rx="5" fill="#fffdf6" stroke="#b99b66"/>${st(7, SX - 28)}${st(SX + 2, 294 - SX - 10)}<g class="nt">${d.op.map((i, k) => `<circle cx="${22 + k * 21}" cy="${y(rk(i))}" r="10" fill="#c4312a"/><text x="${22 + k * 21}" y="${y(rk(i)) + 5.5}" text-anchor="middle" class="w">${h.esc(d.p[i].c)}</text>`).join('')}</g>${d.m.map((r, i) => `<circle cx="${f1(SX + 8 + nx * (i + 0.5))}" cy="${y(r)}" r="7.5" fill="#22262e"/>`).join('')}<text x="${(SX - 12) / 2}" y="${SH + 14}" text-anchor="middle" class="t">鳴った音</text><text x="${SX + (294 - SX) / 2}" y="${SH + 14}" text-anchor="middle" class="t">楽譜（上ほど高い音）</text></svg>`, `<button type="button" class="cs-btn" data-toy="cs_hand" data-tones="${d.op.map(i => n - 1 - rk(i)).join()}">👆 指で</button>`);
    } });
  ON.strings12 = b => b.classList.add('on');

  addAny(`stars12|船の丸窓|船の丸窓|船の丸窓と、星座の札。窓のガラスに、紙の星を貼った子がいるという。|船の丸窓がある。星空のむこうで、海がまっすぐに光っている。|5
strata12|砂の箱|砂の箱|砂の箱。砂を足しては平らにならし、札を1枚ずつ、のせていったという。|ガラスの箱に、色のちがう砂が重なっている。そばに、赤い積み木が3つ。|4
compass12|おかしな羅針盤|おかしな羅針盤|砂に書いた字と、おかしな羅針盤。|砂を入れた箱に、羅針盤がのっている。針が、落ちつきなく震えた。|3
rail12|つり革の写真|線路の図とつり革の写真|線路の図と、車内のつり革の写真。列車は、駅を出るたびに、右か左へ曲がったという。|線路の図と、車内の写真がある。写した人は、ずいぶんよろけたらしい。|4
mirror12|いびつなつぼ|いびつなつぼの切り絵|いびつなつぼの切り絵と、手鏡がひとつ。|つぼの切り絵が6枚、並んでいる。こんなに曲がったつぼは、だれも焼かないだろう。|3
strings12|ガラスの笛|ガラスの笛|水の入ったガラスの笛と、楽譜。せんの抜けた笛は、3本だけ。|ガラスの管が、口をそろえてつるしてある。すき間風で、かすかに鳴った。|5`);
}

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
