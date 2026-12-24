// 既存の謎に、端末の機能を足した別版（2026-12-24）。元の謎と同じ話には出ない（kin）。名前の末尾は 12
import { head, MECH } from './mech.js';
import { BANK } from './words.js';
import { def as def7, ON, addAny, wrap, fill, say, seq, len, later, MORE, DRIVE, GRP, NEED, LAB, emit } from './mech7.js';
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
