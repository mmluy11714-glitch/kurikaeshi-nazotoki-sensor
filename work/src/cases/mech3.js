// 気づきのある謎のしかけ（どの舞台でも使う9種）。作りは mech2.js と同じ。問題文では、見えている物だけを言う
import { TOYS } from '../ui/toy.js';
import { MECH, PIC, head, picLen } from './mech.js';
import { LINES } from './lines.js';
const uniq = a => [...new Set(a)];
const len = (a, b) => (w, { K }) => K.ok(w) && [...w].length >= a && [...w].length <= b;
const uq = (a, b) => (w, c) => len(a, b)(w, c) && uniq([...w]).length === [...w].length;
const fill = (R, K, ban, n) => R.shuffle(K.G.slice(0, 45).filter(c => !ban.includes(c))).slice(0, n);
const say = (d, th, t) => `<p class="cs-say">${(d.lv === 1 && th.easy) || th.ask || t}</p>`;

// ---- 重ね紙：穴のあいた紙を、字の紙に重ねる。角の切れこみが、向きの手がかり ----
const rotI = (i, q) => { let r = i >> 2, c = i & 3; for (let k = 0; k < q; k++) [r, c] = [c, 3 - r]; return r * 4 + c; };
const overlay = {
  id: 'overlay', ok: len(3, 6),
  gen(ans, R, { K }, lv) {
    const a = [...ans], L = a.length;
    for (let t = 0; t < 60; t++) {
      const at = R.shuffle([...Array(16).keys()]).slice(0, L).sort((x, y) => x - y), dc = fill(R, K, a, 16 - L); if (at[L - 1] - at[0] < L + 2) continue; let k = 0;
      const face = [...Array(16).keys()].map(i => (at.includes(i) ? a[at.indexOf(i)] : dc[k++])), q = R.int(1, 3), cut = R.int(0, 3); // cut：字の紙の、切れこみのある角（0左上 1右上 2右下 3左下）
      const inv = (4 - q) % 4, holes = at.map(i => rotI(i, inv)); // 穴の紙は、q 回まわすと合う向きに置いてある
      return { lv, face, holes, cut, hcut: (cut + inv) % 4 };
    }
    return null;
  },
  solve: d => { const q = (d.cut - d.hcut + 4) % 4; return [d.holes.map(i => rotI(i, q)).sort((x, y) => x - y).map(i => d.face[i]).join('')]; },
  hints: (d, ans) => ['2枚の紙は、マスの数が同じ。重ねるときは、向きも合わせたい。紙の角を、よく見くらべる。', '穴の紙を、角の切れこみが字の紙と同じ角に来るまで回してから重ねる。穴から見える字を、上の段の左から読む。', head(ans)],
  view: (d, h, th) => say(d, th, '字の書かれた紙と、穴のあいた紙。') + `<div class="cs-ovl" data-q="0"><div class="pg c${d.cut}">${d.face.map(c => `<b>${h.esc(c)}</b>`).join('')}</div><div class="sh c${d.hcut}">${[...Array(16).keys()].map(i => `<i class="${d.holes.includes(i) ? 'o' : ''}"></i>`).join('')}</div></div><p class="cs-c cs-ob"><button type="button" class="cs-btn" data-toy="cs_ovl" data-k="on" aria-pressed="false">重ねる</button> <button type="button" class="cs-btn" data-toy="cs_ovl" data-k="q">穴の紙を回す</button></p>`
};
TOYS.cs_ovl = el => { const b = el.closest('.cs').querySelector('.cs-ovl'); if (el.dataset.k === 'q') { const q = +b.dataset.q + 1; b.dataset.q = q; b.querySelector('.sh').style.rotate = `${q * 90}deg`; } else { const on = b.classList.toggle('on'); el.textContent = on ? 'はずす' : '重ねる'; el.setAttribute('aria-pressed', String(on)); } };

// ---- 決まりの分からない箱 ----
// やさしい：字を押すとつく灯りの場所が、その字の順番
// ふつう・難しい：押した字の灯りは残り、同じ灯りが重なると消える。8つの灯りが全部つく組み合わせは1つだけ。その字を、灯りの左から順に読む
//   （1字の灯りを見るだけでは、どの字を使うかが決まらない。にせの字も、本物と同じように灯りがつく。字は8つまで：灯りの数より多いと、答えが必ず2とおり以上になる）
const ALL8 = 255, bits = p => p.reduce((s, i) => s | 1 << i, 0);
const litSets = keys => { const B = keys.map(k => bits(k.p)), out = []; for (let m = 1; m < 1 << keys.length; m++) { let x = 0; for (let i = 0; i < keys.length; i++) if (m >> i & 1) x ^= B[i]; if (x === ALL8) out.push(keys.filter((_, i) => m >> i & 1)); } return out; };
const run = (s, n) => [...Array(n).keys()].map(i => s + i);
const bulbs = {
  id: 'bulbs', ok: uq(3, 6),
  gen(ans, R, { K }, lv) {
    const a = [...ans], L = a.length, dc = fill(R, K, a, (lv === 1 ? 9 : 8) - L);
    if (lv === 1) return { lv, n: L, keys: R.shuffle(a.map((c, i) => ({ c, p: [i] })).concat(dc.map(c => ({ c, p: [] })))) };
    for (let t = 0; t < 400; t++) {
      const w = Array(L).fill(1); for (let q = L; q < 8; q++) { const o = [...w.keys()].filter(i => w[i] < 4); w[R.pick(o)]++; }
      let s = 0; const real = a.map((c, i) => { const p = run(s, w[i]); s += w[i]; return { c, p }; }), seen = new Set(real.map(k => k.p.join()));
      const fake = []; for (let q = 0; q < 60 && fake.length < dc.length; q++) { const n = R.int(1, 4), p = run(R.int(0, 8 - n), n); if (seen.has(p.join())) continue; seen.add(p.join()); fake.push({ c: dc[fake.length], p }); }
      if (fake.length < dc.length) continue;
      const keys = R.shuffle(real.concat(fake)); if (litSets(keys).length === 1) return { lv, n: 8, keys };
    }
    return null;
  },
  solve: d => {
    if (d.lv === 1) { const o = [...Array(d.n).keys()].map(i => d.keys.filter(k => k.p.length === 1 && k.p[0] === i).map(k => k.c)); return o.every(x => x.length === 1) ? [o.map(x => x[0]).join('')] : []; }
    return litSets(d.keys).map(s => s.slice().sort((x, y) => x.p[0] - y.p[0]).map(k => k.c).join(''));
  },
  hints: (d, ans) => (d.lv === 1 ? ['字を1つずつ押して、灯りの変わり方を全部見てみる。灯りがつく字と、つかない字がある。', '灯りがつく字だけを使う。左から何番目の灯りかが、その字の順番。'] : ['押した字の灯りは、つけたままにできる。もう一度押すと、もとに戻る。同じ灯りが重なると、消えてしまう。灯りを、残らずつけられないだろうか。', '8つの灯りが全部つく字の組み合わせは、1とおりだけ。重ならず、すき間もないように字を選ぶ。選んだ字を、受け持つ灯りの左から順に読む。']).concat([head(ans)]),
  view: (d, h, th) => say(d, th, '字のボタンと、並んだ灯り。') + `<div class="cs-bulbs${d.lv === 1 ? '' : ' keep'}" data-n="${d.n}">${[...Array(d.n).keys()].map(() => '<i></i>').join('')}</div><div class="cs-keys${d.lv === 1 ? '' : ' four'}">${d.keys.map(k => `<button type="button" data-toy="cs_bulb" data-p="${k.p.join()}"${d.lv === 1 ? '' : ' aria-pressed="false"'}>${h.esc(k.c)}</button>`).join('')}</div><p class="cs-lab" aria-live="polite">灯りは、${d.n}つ。</p>`
};
TOYS.cs_bulb = el => {
  const cs = el.closest('.cs'), b = cs.querySelector('.cs-bulbs'), keep = b.classList.contains('keep'), ks = [...cs.querySelectorAll('.cs-keys button')], at = x => (x.dataset.p ? x.dataset.p.split(',').map(Number) : []), lab = cs.querySelector('.cs-lab');
  if (!keep) { const p = at(el); [...b.children].forEach((x, i) => x.classList.toggle('on', p.includes(i))); ks.forEach(x => x.classList.toggle('now', x === el)); lab.textContent = `「${el.textContent}」を押した。${p.length ? `左から${p.map(i => i + 1).join('番目と')}番目の灯りがついた。` : '灯りは変わらない。'}`; return; }
  const on = el.classList.toggle('now'); el.setAttribute('aria-pressed', String(on)); let x = 0; ks.filter(k => k.classList.contains('now')).forEach(k => { x ^= bits(at(k)); });
  [...b.children].forEach((l, i) => l.classList.toggle('on', !!(x >> i & 1))); const all = x === ALL8; b.classList.toggle('all', all);
  const p = at(el), rg = p.length > 1 ? `${p[0] + 1}〜${p[p.length - 1] + 1}` : p[0] + 1; // 押したままの灯りと取り違えないよう、この字で変わった灯りを言う
  lab.textContent = all ? '灯りが、残らずついた。左の灯りから順に、つけたのはどの字だろう。' : `「${el.textContent}」を${on ? '押した' : 'もとに戻した'}。左から${rg}番目の灯りが変わった。`;
};

// ---- 天びん：2つずつのせて、軽い順を見つける（大きさは当てにならない） ----
const scale = {
  id: 'scale', ok: uq(3, 5),
  gen(ans, R, { K }, lv) { const a = [...ans], L = a.length; for (let t = 0; t < 40; t++) { const o = R.shuffle(a.map((c, i) => ({ c, w: i + 1, z: 0 }))), z = R.shuffle([...Array(L).keys()]); o.forEach((x, i) => { x.z = lv === 1 ? 1 : z[i]; }); const by = f => o.slice().sort(f).map(x => x.c).join(''); if (lv > 1 && (by((x, y) => x.z - y.z) === ans || by((x, y) => y.z - x.z) === ans)) continue; if (o.map(x => x.c).join('') !== ans && o.map(x => x.c).reverse().join('') !== ans) return { lv, o }; } return null; },
  solve: d => [d.o.slice().sort((x, y) => x.w - y.w).map(x => x.c).join('')],
  hints: (d, ans) => [`おもりを2つえらぶと、天びんにのる。下がったほうが重い。${d.lv > 1 ? '見た目の大きさは、当てにならない。' : ''}`, 'いちばん軽いものから、重いものへ順に並べる。1つを決めて、ほかの全部とくらべると早い。', head(ans)],
  view: (d, h, th) => say(d, th, '字の書かれたおもりと、天びん。') + `<div class="cs-scale" data-t="0"><div class="bm"><span class="pan l"></span><span class="pan r"></span></div><i class="po"></i><p class="pl">軽 → 重</p></div><div class="cs-wts">${d.o.map(x => `<button type="button" class="z${x.z}" data-toy="cs_wt" data-w="${x.w}">${h.esc(x.c)}</button>`).join('')}</div><p class="cs-lab" aria-live="polite">おもりを2つ、皿にのせる。</p>`
};
TOYS.cs_wt = el => {
  const cs = el.closest('.cs'), s = cs.querySelector('.cs-scale'), pn = [...s.querySelectorAll('.pan')], bs = [...cs.querySelectorAll('.cs-wts button')]; let on = (s.dataset.on || '').split(',').filter(Boolean).map(Number); const i = bs.indexOf(el);
  on = on.length === 2 ? [i] : on.includes(i) ? on.filter(x => x !== i) : on.concat([i]); s.dataset.on = on.join();
  bs.forEach((b, k) => b.classList.toggle('now', on.includes(k))); pn.forEach((p, k) => { p.textContent = on[k] == null ? '' : bs[on[k]].textContent; });
  const w = on.map(k => +bs[k].dataset.w), t = w.length < 2 ? (w.length ? -1 : 0) : w[0] > w[1] ? -1 : 1; s.dataset.t = t;
  cs.querySelector('.cs-lab').textContent = w.length < 2 ? (w.length ? 'もう1つ、のせる。' : 'おもりを2つ、皿にのせる。') : `「${pn[t < 0 ? 0 : 1].textContent}」のほうが、「${pn[t < 0 ? 1 : 0].textContent}」より重い。`;
};

// ---- 書き置き：文の頭の字を読む。ふつう以上は、書いた時刻の順に並べ直す ----
const TM = ['夜明け', '朝', '昼', '夕方', '夜', '夜ふけ'];
const note = {
  id: 'note', ok: (w, c) => len(3, 6)(w, c) && [...w].every(x => LINES[x]),
  gen(ans, R, ctx, lv) {
    const a = [...ans], L = a.length, used = new Set(), tm = R.shuffle([...Array(6).keys()]).slice(0, L).sort((x, y) => x - y);
    const ls = a.map((c, i) => { const s = R.shuffle(LINES[c]).find(x => !used.has(x)); used.add(s); return { t: tm[i], s }; }); if (ls.some(l => !l.s)) return null;
    if (lv === 1) return { lv, ls };
    for (let t = 0; t < 30; t++) { const o = R.shuffle(ls); if (o.map(l => l.s[0]).join('') !== ans && o.map(l => l.s[0]).reverse().join('') !== ans) return { lv, ls: o }; }
    return null;
  },
  solve: d => [d.ls.slice().sort((x, y) => x.t - y.t).map(l => l.s[0]).join('')],
  hints: (d, ans) => ['書いてあることは、どれも何でもない一日の話。ただ、いつのことかは、左の見出しに書いてある。', d.lv === 1 ? 'それぞれの文の、いちばん初めの字だけを、上から読む。' : '一日の始まりの夜明けから、夜ふけまで、時刻の順に並べなおす。それから、それぞれの文のいちばん初めの字だけを読む。', head(ans)],
  view: (d, h, th) => say(d, th, 'だれかの書き置き。') + `<ul class="cs-note">${d.ls.map(l => `<li><small>${TM[l.t]}</small><span>${d.lv === 1 ? h.esc(l.s) : `<b>${h.esc([...l.s][0])}</b>${h.esc([...l.s].slice(1).join(''))}`}</span></li>`).join('')}</ul>`
};

// ---- 風の矢印：旗に着く道は1本だけ。うしろからたどる。2重の矢印は2つ先へ ----
const DV = [-4, 1, 4, -1], RT = [0, 90, 180, 270];
const step = (i, q, n) => { const r = i >> 2, c = i & 3, R2 = r + [-1, 0, 1, 0][q] * n, C2 = c + [0, 1, 0, -1][q] * n; return R2 < 0 || C2 < 0 || R2 > 3 || C2 > 3 ? -1 : R2 * 4 + C2; };
const winds = {
  id: 'winds', ok: len(3, 6),
  gen(ans, R, { K }, lv) {
    const a = [...ans], L = a.length;
    for (let t = 0; t < 200; t++) {
      const goal = R.int(0, 15), seq = [], mv = {}; let cur = goal; const used = new Set([goal]);
      for (let k = L - 1; k >= 0; k--) { const o = R.shuffle([0, 1, 2, 3].flatMap(q => (lv === 1 ? [1] : [1, 2]).map(n => [q, n]))).find(([q, n]) => { const p = step(cur, (q + 2) % 4, n); return p >= 0 && !used.has(p); }); if (!o) break; const p = step(cur, (o[0] + 2) % 4, o[1]); mv[p] = o; used.add(p); seq.unshift(p); cur = p; }
      if (seq.length < L || (lv > 1 && !seq.some(p => mv[p][1] === 2))) continue;
      const cl = Array(16).fill(null), dc = fill(R, K, a, 16); let k = 0, bad = false; seq.forEach((p, i) => { cl[p] = { c: a[i], q: mv[p][0], n: mv[p][1] }; });
      const oth = [...Array(16).keys()].filter(i => !used.has(i)); for (const i of oth) { const o = R.shuffle([0, 1, 2, 3].flatMap(q => (lv === 1 ? [1] : [1, 2]).map(n => [q, n]))).find(([q, n]) => { const p = step(i, q, n); return p >= 0 && !used.has(p); }); if (!o) { cl[i] = { c: '', q: -1 }; } else cl[i] = { c: dc[k++], q: o[0], n: o[1] }; }
      if (cl.filter(x => x && x.q === -1).length > 3) bad = true; if (bad) continue;
      const d = { lv, cl, goal, st: lv === 1 ? seq[0] : -1 }; if (this.solve(d).length === 1 && this.solve(d)[0] === ans) return d;
    }
    return null;
  },
  solve: d => { let cur = d.goal, o = []; for (let k = 0; k < 16; k++) { const pr = d.cl.map((x, i) => (x && x.q >= 0 && step(i, x.q, x.n) === cur ? i : -1)).filter(i => i >= 0); if (!pr.length) break; if (pr.length > 1) return []; cur = pr[0]; o.unshift(d.cl[cur].c); } return [o.join('')]; },
  hints: (d, ans) => ['どのマスから始めても、旗に着くわけではない。旗のほうから、うしろ向きに考えてみる。', `${d.lv === 1 ? '' : '矢じりが2つの矢印は、2マス先へ進む。'}旗のマスへ入る矢印は、1つだけ。その前、そのまた前とさかのぼり、もう入ってくる矢印のないマスが出発点。そこから旗まで、通るマスの字を順に読む。`, head(ans)],
  view: (d, h, th) => say(d, th, '風の向きを書いた板。') + `<div class="cs-winds">${d.cl.map((x, i) => (i === d.goal ? '<span class="g"><i role="img" aria-label="旗">🚩</i></span>' : x.q < 0 ? '<span class="x"></span>' : `<span class="${i === d.st ? 's' : ''}"><b>${h.esc(x.c)}</b><svg viewBox="0 0 20 20" width="18" height="18" style="rotate:${RT[x.q]}deg" role="img" aria-label="矢印"><path d="M10 19V${x.n === 2 ? 9 : 4}M4 ${x.n === 2 ? 9 : 10}l6-6 6 6${x.n === 2 ? 'M4 15l6-6 6 6' : ''}" fill="none" stroke="#c4513a" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span>`)).join('')}</div>`
};

// ---- 窓の並び：右から「あ行、か行…」。窓の無い所が、五十音表の空きと同じ ----
const GR = ['あいうえお', 'かきくけこ', 'さしすせそ', 'たちつてと', 'なにぬねの', 'はひふへほ', 'まみむめも', 'や　ゆ　よ', 'らりるれろ', 'わ　を　ん'];
const gpos = c => { const x = GR.findIndex(g => g.includes(c)); return x < 0 || c === '　' ? null : [x, [...GR[x]].indexOf(c)]; };
const gojuon = {
  id: 'gojuon', ok: (w, c) => uq(3, 6)(w, c) && [...w].every(x => gpos(x)),
  gen(ans, R, ctx, lv) { return { lv, at: [...ans].map(gpos), cur: R.pick(['#b5523b', '#3f6fae', '#5c7a3a']) }; },
  solve: d => [d.at.map(([x, y]) => [...GR[x]][y]).join('')],
  hints: (d, ans, th = {}) => [`${th.w || '窓'}は、たてに5つ、横に10。左のほうに、${th.w || '窓'}の抜けた列がある。この形を、どこかで見たことがないだろうか。`, `${th.w || '窓'}の並びは、五十音表と同じ。いちばん右の列が、上から「あいうえお」、その左が「かきくけこ」。${d.at.some(([x]) => x === 9) ? 'いちばん左の列は、上から「わ」「を」「ん」。' : ''}灯りのついた${th.w || '窓'}を、番号の順に字へ直す。（文字表のボタンでも見られる）`, head(ans)],
  view: (d, h, th) => say(d, th, '窓のたくさんある、建物の絵。') + `<div class="cs-bldg${th.round ? ' round' : ''}" style="--c:${d.cur}">${th.flat ? '' : '<i class="rf"></i>'}<div>${[0, 1, 2, 3, 4].map(y => [9, 8, 7, 6, 5, 4, 3, 2, 1, 0].map(x => { const n = d.at.findIndex(p => p[0] === x && p[1] === y); return [...GR[x]][y] === '　' ? '<s></s>' : `<u class="${n < 0 ? '' : 'on'}">${n < 0 ? '' : n + 1}</u>`; }).join('')).join('')}</div>${d.lv === 1 ? '<p><em>…</em><em>さ</em><em>か</em><em>あ</em></p>' : ''}</div>`
};

// ---- 破れた紙：破れ目の合う順に並べる。2つ押すと入れかわる ----
// ふつう・難しいは、べつの紙の切れはしが2枚まざる。まぜる字は、残りの字と組んで別の言葉になる字を選ぶ（字の並べかえだけでは決まらず、破れ目を見る必要がある）
// 破れ目8種＝高さ2段（上・下）×形2種（丸・とがり）×向き2つ（でっぱり・へこみ）。高さの差だけで見分ける形は、伏せたテストで3人中2人が読めなかった
const ED = [18, 42, 18, 42];
const alts = (ctx, a) => { const L = a.length, out = []; for (const w of new Set([...(ctx.words || [])].concat(((ctx.dict && ctx.dict.list) || []).map(e => e.kana)))) { const b = [...w]; if (b.length !== L || uniq(b).length !== L || !ctx.K.ok(w)) continue; const no = b.filter(c => !a.includes(c)); if (no.length === 1 || no.length === 2) out.push(no); } return out; };
const altMemo = new Map();
const torn = {
  id: 'torn', ok: uq(4, 6),
  gen(ans, R, ctx, lv) {
    const K = ctx.K, a = [...ans], L = a.length, codes = R.shuffle([...Array(ED.length * 2).keys()]), cut = codes.slice(0, L - 1), ps = a.map((c, i) => ({ c, l: i ? cut[i - 1] : -1, r: i < L - 1 ? cut[i] : -1 }));
    if (lv > 1) {
      const rest = codes.slice(L - 1), key = ans + '|' + (ctx.words ? ctx.words.size : 0); if (!altMemo.has(key)) altMemo.set(key, alts(ctx, a)); const al = altMemo.get(key), no = al.length ? R.pick(al).slice() : [];
      if (no.length < 2) no.push(...fill(R, K, a.concat(no), 2 - no.length));
      // 1枚は左がまっすぐ、もう1枚は右がまっすぐ。破れ目は、どの切れはしとも合わない
      ps.push({ c: no[0], l: -1, r: rest[0] }, { c: no[1], l: rest[1], r: -1 });
    }
    const fake = ps.slice(L).map(p => p.c);
    for (let t = 0; t < 60; t++) { const o = R.shuffle(ps), s = o.map(p => p.c).join(''), t2 = o.filter(p => !fake.includes(p.c)).map(p => p.c).join(''); if (t2 !== ans && !s.includes(ans) && o.filter((p, i) => i && o[i - 1].r === p.l && p.l >= 0).length === 0) return { lv, ps: o, ex: ps.length - L }; }
    return null;
  },
  solve: d => { const out = [], go = (p, s) => { if (p.r < 0) { if ([...s].length > 1) out.push(s); return; } d.ps.filter(q => q.l === p.r && !s.includes(q.c)).forEach(q => go(q, s + q.c)); }; d.ps.filter(p => p.l < 0).forEach(p => go(p, p.c)); return out; },
  hints: (d, ans) => [`紙の左右のふちは、まっすぐな所と、破れた所がある。まっすぐなふちは、もとの紙の端だったのだろう。${d.ex ? '切れはしは、1枚の紙のものだけとはかぎらない。' : ''}`, `左がまっすぐな切れはしから始めて、でっぱりとへこみが、高さも形も（丸いか、とがっているか）合うものを、右へつないでいく。${d.ex ? 'べつの紙の切れはしが2枚まざっていて、それは、どれともつながらない。' : ''}`, head(ans)],
  view: (d, h, th) => say(d, th, '破れた紙の切れはし。') + `<div class="cs-torn" style="width:${(d.ps.length > 6 ? 4 : d.ps.length) * 50 + 6}px">${d.ps.map(p => { const e = (code, x, dir) => { if (code < 0) return ''; const y = ED[code >> 1], o = x + (code & 1 ? 1 : -1) * 8.5, q = 8.5 * dir; return code >> 2 ? `L${x} ${y - q}L${o} ${y}L${x} ${y + q}` : `L${x} ${y - q}C${x + (o - x) * 1.33} ${y - q} ${x + (o - x) * 1.33} ${y + q} ${x} ${y + q}`; }; return `<button type="button" data-toy="cs_torn" aria-label="${p.c}の切れはし"><svg viewBox="0 0 52 60" width="52" height="60" aria-hidden="true"><path d="M6 2H46${e(p.r, 46, 1)}L46 58H6${e(p.l, 6, -1)}Z" fill="#f8efd9" stroke="#8a6d43" stroke-width="1.8"/><text x="26" y="38" font-size="21" font-weight="700" fill="#22262e" text-anchor="middle">${h.esc(p.c)}</text></svg></button>`; }).join('')}</div><p class="cs-lab"></p>`
};
TOYS.cs_torn = el => {
  const box = el.closest('.cs-torn'), a = box.querySelector('.now'), lab = box.parentNode.querySelector('.cs-lab'), c = x => x.querySelector('text').textContent, say = t => { if (lab) lab.textContent = t; };
  if (!a) { el.classList.add('now'); say(`「${c(el)}」を持ち上げた。どれと入れかえよう。`); return; }
  a.classList.remove('now'); if (a === el) { say(''); return; }
  const m = document.createElement('i'); a.before(m); el.before(a); m.replaceWith(el); say(`「${c(a)}」と「${c(el)}」を入れかえた。`);
};

// ---- 遠近：同じ大きさの灯りが、遠いほど小さく見える。手前から奥へ読む ----
const depth = {
  id: 'depth', ok: len(3, 6),
  gen(ans, R, { K }, lv) {
    const a = [...ans], L = a.length;
    for (let t = 0; t < 80; t++) {
      const xs = R.shuffle([...Array(L).keys()]), it = a.map((c, i) => ({ c, k: i, x: xs[i], off: false })), by = it.slice().sort((p, q) => p.x - q.x).map(p => p.c).join(''); if (by === ans || [...by].reverse().join('') === ans) continue;
      if (lv > 1) { const n = L > 4 ? 1 : 2; for (let q = 0; q < n; q++) it.push({ c: fill(R, K, a, 3)[q], k: R.int(0, L - 1) + 0.5, x: L + q, off: true }); const s = R.shuffle([...Array(it.length).keys()]); it.forEach((p, i) => { p.x = s[i]; }); }
      const o = it.slice().sort((p, q) => p.x - q.x); if (o.filter(p => !p.off).map(p => p.c).join('') === ans) continue; return { lv, it: o, L };
    }
    return null;
  },
  solve: d => [d.it.filter(p => !p.off).sort((p, q) => p.k - q.k).map(p => p.c).join('')],
  hints: (d, ans) => ['灯りは、もともとどれも同じ大きさ。それなのに、大きさがちがって見えるのはなぜだろう。', `近いものは大きく、遠いものは小さく見える。いちばん手前の灯りから、奥へ順に読む。${d.it.some(p => p.off) ? '消えている灯りは数えない。' : ''}`, head(ans)],
  view: (d, h, th) => { const N = d.it.length, W = 320, z = k => 27 - (k / Math.max(1, d.L - 1)) * 17, w = d.it.map(p => z(p.k) * 2), gap = (W - w.reduce((a, b) => a + b, 0)) / (N + 1); let x = gap; const body = d.it.map((p, i) => { const r = z(p.k), cx = x + r, cy = 158 - (27 - r) * 5.2; x += r * 2 + gap; return `<path d="M${cx.toFixed(1)} ${th.sk === 'hill' ? `${(cy + r).toFixed(1)}v${(r * 2.4).toFixed(1)}` : `0V${(cy - r).toFixed(1)}`}" stroke="${th.sk === 'hill' ? '#c9b48a' : '#7d6a4a'}" stroke-width="${(r / (th.sk === 'hill' ? 6 : 14)).toFixed(1)}"/>${th.sk === 'lantern' ? `<rect x="${(cx - r * 0.42).toFixed(1)}" y="${(cy - r * 1.14).toFixed(1)}" width="${(r * 0.84).toFixed(1)}" height="${(r * 2.28).toFixed(1)}" rx="1.5" fill="#a8693a"/>` : ''}<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="${p.off ? '#5b6072' : '#ffdf8a'}" stroke="${p.off ? '#8d93a5' : '#b5782a'}" stroke-width="2"/><text x="${cx.toFixed(1)}" y="${(cy + Math.max(14, r * 0.85) * 0.36).toFixed(1)}" font-size="${Math.max(14, r * 0.95).toFixed(1)}" font-weight="700" fill="${p.off ? '#fff' : '#22262e'}" text-anchor="middle">${h.esc(p.c)}</text>`; }).join(''); return say(d, th, '奥へ続く、丸い灯り。') + `<svg class="cs-svg cs-depth" viewBox="0 0 320 200" width="320" height="200" role="img" aria-label="奥へ続く灯りが${d.it.length}つ">${DEP[th.sk] || DEP.hall}${body}</svg>`; }
};

// 灯りの背景（th.sk）：廊下／丘の道（街灯）／駅のホーム／水中トンネル
const FL = '<path d="M0 200L130 86H190L320 200z" fill="#3b4663"/>', DR = '<path d="M130 86H190V60H130z" fill="#1b2338"/>', BG = c => `<rect width="320" height="200" rx="10" fill="${c}"/>`;
const DEP = { hall: BG('#26304a') + FL + DR, lantern: BG('#3a2a24') + '<path d="M0 200L130 86H190L320 200z" fill="#6b4a33"/><path d="M130 86H190V52H130z" fill="#e8dcc0"/><path d="M150 52V86M170 52V86M130 69H190" stroke="#5a3a24" stroke-width="2"/>',
  hill: BG('#2f3d63') + '<path d="M0 104Q70 70 140 92T320 78V190Q320 200 310 200H10Q0 200 0 190z" fill="#2f4a40"/><path d="M0 134Q110 96 190 108T320 106V190Q320 200 310 200H10Q0 200 0 190z" fill="#3b5c4a"/><path d="M60 200Q190 160 150 128T170 90L176 90Q186 112 196 132T250 200z" fill="#8f8466"/><circle cx="286" cy="26" r="9" fill="#f3e9c6"/>',
  platform: BG('#26304a') + '<path d="M0 200L130 86H168L205 200z" fill="#5a6274"/><path d="M168 86L205 200" stroke="#f1d77a" stroke-width="3"/><path d="M176 86H206L320 186V190Q320 200 310 200H218z" fill="#3a3530"/><path d="M182 86L244 200M196 86L304 200" stroke="#9aa3b2" stroke-width="2.500"/><path d="M184 98H209M190 116H229M200 142H256M214 176H288" stroke="#6b5a44" stroke-width="3"/>'.replace('.500', '.5'),
  sea: BG('#173f5e') + '<path d="M0 200L130 86H190L320 200z" fill="#4b6675"/><path d="M130 86V72Q160 38 190 72V86z" fill="#0d2a40"/><path d="M84 126V74Q160 -6 236 74V126M34 170V60Q160 -70 286 60V170" fill="none" stroke="#5f93ad" stroke-width="3"/><path d="M22 40q9 -8 18 0q-9 8 -18 0l-7 -5v10zM262 28q8 -7 16 0q-8 7 -16 0l-6 -4v8z" fill="#7fb6cc"/>' };
// ---- 無くなった物：前とあとの絵を見くらべ、無くなった物の名前の、頭の字を読む ----
const HEADS = {}; PIC.forEach(([w, e]) => { if (/^[ぁ-ん]+$/.test(w) && !/[ゃゅょっ]/.test(w)) (HEADS[[...w][0]] = HEADS[[...w][0]] || []).push([w, e]); });
const gone = {
  id: 'gone', ok: (w, c) => uq(3, 5)(w, c) && [...w].every(x => HEADS[x]),
  gen(ans, R, ctx, lv) {
    const a = [...ans], g = a.map(c => R.pick(HEADS[c])), dc = R.shuffle(PIC.filter(([w]) => !a.includes([...w][0]) && w !== ans && !/[ー]/.test(w))).slice(0, 10 - a.length); if (g.some(([w]) => w === ans) || dc.length < 10 - a.length) return null;
    const at = R.shuffle([...Array(10).keys()]).slice(0, a.length).sort((x, y) => x - y); let k = 0; const bf = [...Array(10).keys()].map(i => (at.includes(i) ? g[at.indexOf(i)] : dc[k++]));
    const left = bf.map((x, i) => (at.includes(i) ? null : x)); return { lv, bf, af: lv === 1 ? left : R.shuffle(left.filter(Boolean)) };
  },
  solve: d => { const r = d.af.filter(Boolean).map(x => x[0]); return [d.bf.filter(x => !r.includes(x[0])).map(x => [...x[0]][0]).join('')]; },
  hints: (d, ans) => [`上の絵にあって、下の絵に無い物がある。${d.lv === 1 ? '' : '残った物は、置き場所も変わっている。'}`, '丸の数は、名前の字数。塗ってある丸の字を読む。無くなった物の名前を、上の絵の並びの順（上の段の左から）に見ていく。', head(ans)],
  view: (d, h, th) => say(d, th, '同じ棚の、前とあと。') + ['前', 'あと'].map((t, q) => `<div class="cs-gone"><small>${t}</small><div>${(q ? d.af : d.bf).map(x => (x ? `<span><i role="img" aria-label="棚の物">${x[1]}</i>${picLen(x[0], 0)}</span>` : '<span></span>')).join('')}</div></div>`).join('')
};
Object.assign(MECH, { overlay, bulbs, scale, note, winds, gojuon, torn, depth, gone });
