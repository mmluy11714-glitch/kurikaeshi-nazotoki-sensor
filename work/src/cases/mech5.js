// 上の段だけに出るしかけ（2026-12-23）。名探偵から：foldin・skyline・liar・steps／伝説の探偵だけ：split・spots・teeth・hasty
// 作りは mech.js と同じ（ok・gen・solve・view・hints）。split と spots は、足りない物が別の場所にある（置き場所は index.js の far）
import { MECH, head } from './mech.js';
import { TOYS } from '../ui/toy.js';
const len = (a, b) => (w, { K }) => K.ok(w) && [...w].length >= a && [...w].length <= b;
const fill = (R, K, no, n) => R.shuffle(K.G.slice(0, 45).filter(c => !no.includes(c))).slice(0, n);
const say = (th, t) => `<p class="cs-say">${th.ask || t}</p>`;
const pairs = n => [...Array(n).keys()].flatMap(i => [...Array(n - i - 1).keys()].map(j => [i, i + j + 1]));

// ---- 折る手紙：どの行も、字の上と下が食いちがう。2本の折り目であいだを隠すと、上と下がつながる行が1つできる ----
const joined = (d, i, j) => d.up[i].every((c, k) => c === d.lo[j][k]);
const foldin = {
  id: 'foldin', ok: len(3, 6),
  gen(ans, R, { K, dict }) {
    const a = [...ans], M = 4, L = a.length, ws = dict.list.map(e => e.kana).filter(w => K.ok(w) && [...w].length === L && w !== ans && [...w].filter((c, k) => c === a[k]).length < 2);
    for (let t = 0; t < 60; t++) {
      // i の上半分と j の下半分が答え。i より上と j より下の行は、はじめから、ふつうに読める言葉
      const [i, j] = R.pick(pairs(M)), row = () => a.map(() => R.pick(K.G.slice(0, 45))), out = R.shuffle(ws).slice(0, M); if (out.length < M) return null;
      const d = { up: [...Array(M)].map((_, l) => (l < i || l > j ? [...out[l]] : row())), lo: [...Array(M)].map((_, l) => (l < i || l > j ? [...out[l]] : row())) }; d.up[i] = a; d.lo[j] = a;
      // 折る所の行は、どの字も食いちがう。1字でも偶然つながる組が多いと、見分ける前に当たるので、ほかの組は1字までにする
      if (pairs(M).concat([...Array(M).keys()].map(l => [l, l])).some(([x, y]) => (x !== i || y !== j) && !(x === y && (x < i || x > j)) && d.up[x].filter((c, k) => c === d.lo[y][k]).length > (x === y ? 0 : 1))) continue;
      return d;
    }
    return null;
  },
  // 折ったあとに見えている行が、ぜんぶつながる折り方
  solve: d => pairs(4).filter(([i, j]) => joined(d, i, j) && [0, 1, 2, 3].every(l => (l >= i && l <= j) || joined(d, l, l))).map(([i]) => d.up[i].join('')),
  hints: (d, ans) => ['きれいに読める行と、字の上半分と下半分が食いちがう行がある。食いちがう所は、隠すためにあるらしい。', '食いちがう行の、いちばん上の折り目と、いちばん下の折り目。この2本で折ると、あいだが隠れて、上と下の字がつながる。新しくできた行を読む。', head(ans)],
  view: (d, h, th) => say(th, '折り目のついた手紙。字が、食いちがっている。') + '<p class="cs-lab">折り目を、2本</p>' + `<div class="cs-fold">${[0, 1, 2, 3].map(l => `<div class="hf up" aria-hidden="true" data-l="${l}">${d.up[l].map(c => `<i data-c="${h.esc(c)}"></i>`).join('')}</div><button type="button" class="cr" data-toy="cs_fold" data-l="${l}" aria-pressed="false" aria-label="${l + 1}本目の折り目"></button><div class="hf lo" aria-hidden="true" data-l="${l}">${d.lo[l].map(c => `<i data-c="${h.esc(c)}"></i>`).join('')}</div>`).join('')}</div>`
};
TOYS.cs_fold = el => {
  const b = el.closest('.cs-fold'), on = [...b.querySelectorAll('.cr.on')];
  if (el.classList.contains('on')) el.classList.remove('on'); else { if (on.length > 1) on.forEach(x => x.classList.remove('on')); el.classList.add('on'); }
  const s = [...b.querySelectorAll('.cr.on')].map(x => +x.dataset.l); b.querySelectorAll('.cr').forEach(x => x.setAttribute('aria-pressed', String(x.classList.contains('on'))));
  // 2本そろったら、上の折り目の「下半分」から、下の折り目の「上半分」までを隠す
  const [i, j] = s.length === 2 ? s : [9, -1]; b.querySelectorAll('.hf').forEach(x => { const l = +x.dataset.l, lo = x.classList.contains('lo'); x.classList.toggle('hid', (lo ? l >= i : l > i) && (lo ? l < j : l <= j)); });
  b.querySelectorAll('.cr').forEach(x => { const l = +x.dataset.l; x.classList.toggle('in', l > i && l < j); }); b.classList.toggle('done', s.length === 2);
};

// ---- 箱庭：まわりの人形から見える塔の数。高い塔の後ろの、低い塔は見えない ----
const lineOf = (g, [s, k]) => { const N = 5, r = [...Array(N).keys()].map(i => (s < 2 ? g[i * N + k] : g[k * N + i])); return s % 2 ? r.reverse() : r; }; // s：0上から 1下から 2左から 3右から
const seeN = r => { let m = 0, n = 0; r.forEach(x => { if (x > m) { m = x; n++; } }); return n; };
const skyline = {
  id: 'skyline', ok: len(3, 5),
  gen(ans, R) {
    const a = [...ans], N = 5;
    for (let t = 0; t < 400; t++) {
      const g = [...Array(N)].flatMap(() => R.shuffle([1, 2, 3, 4, 5])); if (a.length === 5) { const k = R.int(0, 4), up = R() < 0.5; for (let i = 0; i < 5; i++) g[k * 5 + i] = up ? i + 1 : 5 - i; }
      const by = {}; R.shuffle([0, 1, 2, 3].flatMap(s => [...Array(N).keys()].map(k => [s, k]))).forEach(p => { (by[seeN(lineOf(g, p))] ||= []).push(p); });
      const ns = R.shuffle(Object.keys(by).map(Number)).slice(0, a.length).sort((x, y) => x - y); if (ns.length < a.length) continue;
      const at = ns.map((n, i) => ({ p: by[n][0], c: a[i] })); if (new Set(at.map(x => x.p[0])).size < 2 || at.some((x, i) => at.some((y, j) => i < j && x.p[0] === y.p[0] && Math.abs(x.p[1] - y.p[1]) < 1))) continue;
      return { g, at: R.shuffle(at) };
    }
    return null;
  },
  solve: d => { const v = d.at.map(x => [seeN(lineOf(d.g, x.p)), x.c]); return new Set(v.map(x => x[0])).size === v.length ? [v.sort((x, y) => x[0] - y[0]).map(x => x[1]).join('')] : []; },
  hints: (d, ans, th = {}) => { const w = ((th.ask || '').match(/見える(.+?)の少ない/) || [])[1] || '塔'; return [`人形は、まっすぐ前しか見ない。高い${w}があると、その後ろの低い${w}は隠れてしまう。`, `人形ごとに、手前から見て「それまでより高い${w}」の数をかぞえる。少ない人形から順に、持っている字を読む。`, head(ans)]; },
  view: (d, h, th) => {
    const C = 38, O = 42, S = O * 2 + C * 5, col = ['', '#f3ead2', '#e6d3a6', '#d3b478', '#b38c4d', '#8a6431'];
    const cell = d.g.map((v, i) => { const x = O + (i % 5) * C, y = O + Math.floor(i / 5) * C, q = v * 1.6; return `<g><rect x="${x + 2}" y="${y + 2}" width="${C - 4}" height="${C - 4}" rx="3" fill="#00000022"/><rect x="${x + 2 - q / 2}" y="${y + 2 - q}" width="${C - 5}" height="${C - 5}" rx="3" fill="${col[v]}" stroke="#5b4327"/><text x="${x + C / 2 - 1 - q / 2}" y="${y + C / 2 + 5 - q}" text-anchor="middle" font-size="16" font-weight="700" fill="${v > 3 ? '#fffaf0' : '#3b2a16'}">${v}</text></g>`; }).join('');
    const doll = d.at.map(({ p: [s, k], c }) => { const m = O + k * C + C / 2, x = s < 2 ? m : s === 2 ? 17 : S - 17, y = s === 0 ? 17 : s === 1 ? S - 17 : m, r = [180, 0, 90, 270][s]; return `<g class="dl" data-toy="cs_sky" data-s="${s}" data-k="${k}"><rect x="${s < 2 ? O + k * C : O}" y="${s < 2 ? O : O + k * C}" width="${s < 2 ? C : C * 5}" height="${s < 2 ? C * 5 : C}" class="ln"/><path d="M0 -22l6 7h-12z" transform="translate(${x} ${y}) rotate(${r})" fill="#b4552d"/><circle cx="${x}" cy="${y}" r="15" fill="#fffaf0" stroke="#b4552d" stroke-width="2"/><text x="${x}" y="${y + 6}" text-anchor="middle" font-size="17" font-weight="700" fill="#3b2a16">${h.esc(c)}</text></g>`; }).join('');
    return say(th, '箱庭を囲む人形。見える塔の少ない順に、並んでいたらしい。') + `<svg class="cs-svg cs-sky cs-up" viewBox="0 0 ${S} ${S}" width="${S}" height="${S}" role="img" aria-label="塔の箱庭と、まわりの人形">${cell}${doll}</svg><p class="cs-sm">数字は、${((th.ask || '').match(/見える(.+?)の少ない/) || [])[1] || '塔'}の高さ。</p>`;
  }
};
TOYS.cs_sky = el => { const on = el.classList.contains('on'); el.parentNode.querySelectorAll('.dl').forEach(x => x.classList.remove('on')); if (!on) el.classList.add('on'); };

// ---- うその証言：3人のうち1人だけが、うそしか言わない ----
const TRUE = { left: (p, f) => p[f.a] < p[f.b], adj: (p, f) => Math.abs(p[f.a] - p[f.b]) === 1, gap: (p, f) => Math.abs(p[f.a] - p[f.b]) === 2, end: (p, f, m) => p[f.a] === 0 || p[f.a] === m - 1, at: (p, f) => p[f.a] === f.q, half: (p, f, m) => p[f.a] < (m - 1) / 2 };
const perm = (m, n) => { const out = [], go = p => { if (p.length === n) { out.push(p); return; } for (let i = 0; i < m; i++) if (!p.includes(i)) go([...p, i]); }; go([]); return out; };
const okLiar = (p, z, say3, m) => say3.every((fs, i) => fs.every(f => TRUE[f.k](p, f, m) === (i !== z)));
const NUM = ['1文字め', '2文字め', '3文字め', '4文字め', '5文字め'];
const factText = f => ({ left: `${NUM[f.a]}は、${NUM[f.b]}より左。`, adj: `${NUM[f.a]}と${NUM[f.b]}は、となりどうし。`, gap: `${NUM[f.a]}と${NUM[f.b]}のあいだに、1つある。`, end: `${NUM[f.a]}は、はしにある。`, at: `${NUM[f.a]}は、左から${f.q + 1}つめ。`, half: `${NUM[f.a]}は、まん中より左。` })[f.k];
const liar = {
  id: 'liar', ok: (w, c) => len(3, 5)(w, c) && new Set(w).size === [...w].length,
  gen(ans, R, { K }) {
    const a = [...ans], L = a.length, m = L + 2, ws = perm(m, L), per = L === 3 ? 2 : 3;
    for (let t = 0; t < 12; t++) {
      const p = R.shuffle([...Array(m).keys()]).slice(0, L), z = R.int(0, 2), s = [[], [], []], dc = fill(R, K, a, 2); let left = [0, 1, 2].flatMap(q => ws.map(w => [w, q])), k = 0;
      const row = [...Array(m).keys()].map(i => (p.includes(i) ? a[p.indexOf(i)] : dc[k++]));
      for (let n = 0; n < per * 3; n++) {
        const i = n % 3; let best = null;
        for (let q = 0; q < 14; q++) {
          const [x, y] = R.shuffle([...Array(L).keys()]), f = { k: R.pick(['left', 'left', 'adj', 'gap', 'end', 'at', 'half']), a: x, b: y }; if (f.k === 'at') f.q = R.int(0, m - 1); if (['end', 'at', 'half'].includes(f.k)) delete f.b;
          if (TRUE[f.k](p, f, m) !== (i !== z) || s.flat().some(o => o.k === f.k && o.a === f.a && (o.b === f.b || f.k === 'at')) || (f.k === 'at' && s.flat().filter(o => o.k === 'at').length > 1)) continue;
          const nx = left.filter(([w, zz]) => TRUE[f.k](w, f, m) === (i !== zz)); if (!best || nx.length < best.nx.length) best = { f, nx };
        }
        if (!best) break; s[i].push(best.f); left = best.nx;
      }
      if (s.some(x => x.length < per) || left.length !== 1) continue;
      return { row, s: s.map(x => R.shuffle(x)), L };
    }
    return null;
  },
  solve: d => { const m = d.row.length, out = new Set(); perm(m, d.L).forEach(p => { for (let z = 0; z < 3; z++) if (okLiar(p, z, d.s, m)) out.add(p.map(i => d.row[i]).join('')); }); return [...out]; },
  hints: (d, ans) => ['うそつきの言うことは、ぜんぶうそ。2人の話が食いちがっていたら、どちらかがうそつき。', '「この人がうそつき」と決めて、話を反対に読んでみる。3人とも順に試すと、うまくいくのは1人だけ。', head(ans)],
  view: (d, h, th) => say(th, `${d.L}つの字の並び場所。3人のうち1人は、うそしか言わない。`) + `<div class="cs-jars">${d.row.map(c => `<b>${h.esc(c)}</b>`).join('')}</div><p class="cs-sm">言葉は、${d.L}文字。</p><div class="cs-says">${d.s.map((fs, i) => `<button type="button" class="q${i}" data-toy="cs_liar" aria-pressed="false"><i aria-hidden="true"></i><span>${fs.map(factText).join('<br>')}</span></button>`).join('')}</div>`
};
TOYS.cs_liar = el => { const on = el.classList.contains('on'); el.parentNode.querySelectorAll('button').forEach(b => { b.classList.remove('on'); b.setAttribute('aria-pressed', 'false'); }); if (!on) { el.classList.add('on'); el.setAttribute('aria-pressed', 'true'); } };

// ---- 足あと：3人分の足あとが重なる。上に重なっているほうが、あとから通った人 ----
const SW = 5, SH = 6, nbr = i => { const x = i % SW, y = Math.floor(i / SW), o = []; for (let dy = -1; dy < 2; dy++) for (let dx = -1; dx < 2; dx++) if ((dx || dy) && x + dx >= 0 && x + dx < SW && y + dy >= 0 && y + dy < SH) o.push((y + dy) * SW + x + dx); return o; };
const lastOf = d => d.tr.map((_, i) => i).filter(i => d.tr.every((o, j) => j === i || (o.p.some(c => d.tr[i].p.includes(c)) && d.z.indexOf(i) > d.z.indexOf(j))));
const steps = {
  id: 'steps', ok: (w, c) => len(3, 6)(w, c),
  gen(ans, R, ctx) {
    const { K, dict } = ctx, a = [...ans], pool = dict.list.map(e => e.kana).filter(w => K.ok(w) && [...w].length >= 3 && [...w].length <= 6 && w !== ans);
    for (let t = 0; t < 120; t++) {
      const cell = {}, tr = [];
      const walk = (w, from, at) => { // w の at 文字目を from に置き、前と後ろへ伸ばす
        const p = Array(w.length), use = new Set(Object.keys(cell).map(Number)); p[at] = from; use.add(from);
        for (const [s, e, d] of [[at + 1, w.length, 1], [at - 1, -1, -1]]) for (let k = s; k !== e; k += d) { const c = R.shuffle(nbr(p[k - d]).filter(x => !use.has(x)))[0]; if (c == null) return null; p[k] = c; use.add(c); }
        return p;
      };
      const p0 = walk(a, R.int(0, SW * SH - 1), 0); if (!p0) continue; p0.forEach((c, k) => { cell[c] = a[k]; }); tr.push({ p: p0 });
      const ks = R.shuffle(a.map((_, k) => k)).slice(0, 2); let bad = false;
      for (const k of ks) { const ws = R.shuffle(pool.filter(w => w.includes(a[k]))).slice(0, 30); let hit = null; for (const w of ws) { const q = [...w], p = walk(q, p0[k], q.indexOf(a[k])); if (p) { hit = { p, q }; break; } } if (!hit) { bad = true; break; } hit.p.forEach((c, i) => { cell[c] = hit.q[i]; }); tr.push({ p: hit.p }); }
      if (bad || tr[1].p.some((c, i) => tr[2].p[i] === c)) continue;
      const dc = R.shuffle(K.G.slice(0, 45)), sh = R.shuffle([0, 1, 2]); tr.forEach((x, i) => { x.s = sh[i]; });
      const g = [...Array(SW * SH).keys()].map(i => cell[i] || dc[i % 45]), o = R.shuffle([0, 1, 2]); // o：出す順（0番が答え）
      return { g, tr: o.map(i => tr[i]), z: [...R.shuffle([0, 1, 2].filter(i => o[i] !== 0)), o.indexOf(0)] };
    }
    return null;
  },
  solve: d => lastOf(d).map(i => d.tr[i].p.map(c => d.g[c]).join('')),
  hints: (d, ans) => ['3人は、同じ所を何度か踏んでいる。重なった足あとは、どちらかが上になっている。', 'あとから通った人の足あとは、かならず上に重なる。いつも上にある足あとだけを、つま先の向きにたどって字を読む。', head(ans)],
  view: (d, h, th) => {
    const C = 62, H = 46, W = SW * C, T = SH * H, xy = i => [(i % SW) * C, Math.floor(i / SW) * H];
    const foot = ['<path d="M-6 -12q6 -5 12 0q3 8 -1 13h-10q-4 -5 -1 -13z"/><path d="M-5 5h10v6q-5 4 -10 0z"/>', '<path d="M0 -17q8 7 7 15l-2 15h-10l-2 -15q-1 -8 7 -15z"/><path d="M-6 0h12M-5 6h10" stroke="#e9d9b6" stroke-width="2.6" fill="none"/>', '<path d="M-5 -5q5 -4 10 0q2 6 -1 10q1 5 -3 7q-5 1 -5 -5q-3 -6 -1 -12z"/><circle cx="-5.5" cy="-9.5" r="2.4"/><circle cx="-1" cy="-11.5" r="2.2"/><circle cx="3" cy="-11" r="1.9"/><circle cx="6.2" cy="-8.6" r="1.6"/>'];
    const col = ['#6a4a2c', '#4d5a68', '#7a4b46'], seen = {};
    const pr = d.z.map(i => d.tr[i].p.map((c, k, p) => { const [x, y] = xy(c), n = k < p.length - 1 ? p[k + 1] : null, f = n == null ? [xy(p[k - 1]), [x, y]] : [[x, y], xy(n)], an = Math.atan2(f[1][1] - f[0][1], f[1][0] - f[0][0]) * 180 / Math.PI + 90, q = seen[c] = (seen[c] || 0) + 1; return `<g class="ft" transform="translate(${x + 41 - (q - 1) * 7} ${y + 22 + (q - 1) * 5}) rotate(${an.toFixed(0)}) scale(1.2)" fill="${col[d.tr[i].s]}" stroke="#fff6df" stroke-width="2" paint-order="stroke">${foot[d.tr[i].s]}</g>`; }).join('')).join('');
    const bd = d.g.map((c, i) => { const [x, y] = xy(i); return `<rect x="${x + 1}" y="${y + 1}" width="${C - 2}" height="${H - 2}" fill="${(i + Math.floor(i / SW)) % 2 ? '#e9d9b6' : '#e2cfa6'}"/><text x="${x + 12}" y="${y + 19}" text-anchor="middle" font-size="16" font-weight="700" fill="#3b2a16">${h.esc(c)}</text>`; }).join('');
    return say(th, '床板に、3人分の足あと。最後に通った人が、言葉を踏んでいった。') + `<svg class="cs-svg cs-up" viewBox="0 0 ${W} ${T}" width="${W}" height="${T}" role="img" aria-label="字の書かれた床板と、3人分の足あと">${bd}${pr}</svg>`;
  }
};

// ---- ふた部屋で1問：字の紙だけがある。穴のあいた紙は、別の場所に落ちている ----
const split = {
  id: 'split', far: 'sheet', ok: len(3, 6),
  gen: (ans, R, ctx, lv, th) => MECH.overlay.gen(ans, R, ctx, lv, th), solve: d => MECH.overlay.solve(d),
  hints: (d, ans) => ['この紙だけでは、どうやっても読めない。足りない物は、この部屋には無い。', '入口か、人のいる場所に、四角い穴のあいた紙が落ちている。見つけると、ここで重ねられる。切れこみの角を合わせて、穴の字を上の段の左から読む。', head(ans)],
  view: (d, h, th) => (h.found === false ? say(th, '字の書かれた紙が、1枚だけ。') + `<div class="cs-ovl" data-q="0"><div class="pg c${d.cut}">${d.face.map(c => `<b>${h.esc(c)}</b>`).join('')}</div></div>` : MECH.overlay.view(d, h, { ask: '字の紙と、手帳にはさんでおいた、穴のあいた紙。' }))
};
export const sheetHtml = d => `<div class="cs-ovl one" role="img" aria-label="四角い穴のあいた紙"><div class="sh c${d.hcut}">${[...Array(16).keys()].map(i => `<i class="${d.holes.includes(i) ? 'o' : ''}"></i>`).join('')}</div></div>`;

// ---- 背景：写真の切れはしに写っているのは、別の場所の背景。その場所には、字の札が貼ってある ----
export const SPOTN = 8;
const spots = {
  id: 'spots', far: 'scene', ok: len(3, 6),
  gen(ans, R, { K }) { const a = [...ans], u = [...new Set(a)], at = R.shuffle([...Array(SPOTN).keys()]), dc = fill(R, K, a, SPOTN - u.length), ls = Array(SPOTN); u.concat(dc).forEach((c, i) => { ls[at[i]] = c; }); return { ls, pick: a.map(c => at[u.indexOf(c)]) }; },
  solve: d => [d.pick.map(i => d.ls[i]).join('')],
  hints: (d, ans) => ['写っているのは、この部屋ではない。けれど、どこかで見た覚えがある。', '入口か、人のいる場所の景色をよく見る。字を書いた小さな札が、あちこちに貼ってある。切れはしと同じ所の字を、左から順に読む。', head(ans)],
  view: (d, h, th) => { const s = h.scene, cut = i => { const [x, y] = s.pt[i], r = 58; return `<svg viewBox="${x - r} ${y - r} ${r * 2} ${r * 2}" width="108" height="108" role="img" aria-label="写真の切れはし"><image href="${s.src}" x="0" y="${-480 * s.k}" width="800" height="${480 * s.n}" preserveAspectRatio="none"/><rect x="${x - 10}" y="${y - 12}" width="20" height="24" rx="2" fill="#fbf3dc" stroke="#6b5a3c" transform="rotate(${i % 2 ? -4 : 5} ${x} ${y})"/></svg>`; };
    return say(th, 'どこかを写した写真の、切れはし。') + (s ? `<div class="cs-cuts">${d.pick.map(cut).join('')}</div>${s.here ? `<div class="cs-scn">${s.here}</div>` : ''}` : ''); }
};
export const spotMarks = (d, pt) => d.ls.map((c, i) => `<i class="spl" style="left:${(pt[i][0] / 8).toFixed(2)}%;top:${(pt[i][1] / 4.8).toFixed(2)}%">${c}</i>`).join('');

// ---- 使い終わった鍵：この部屋を開けた鍵の、歯の長さ ----
export const keySvg = (t, w = 190) => { const n = t.length, W = 58 + n * 22 + 10, U = 13, H = 26 + 5 * U + 6; return `<svg class="cs-key" viewBox="0 0 ${W} ${H}" width="${w}" height="${(w * H / W).toFixed(0)}" role="img" aria-label="古い鍵"><g fill="#c79a45" stroke="#5e4214" stroke-width="2" stroke-linejoin="round"><circle cx="22" cy="20" r="17"/><path d="M38 15H${W - 4}V26H38z"/>${t.map((v, i) => `<path d="M${58 + i * 22} 26v${v * U}h13v-${v * U}z"/>` + (v > 1 ? `<path d="M${58 + i * 22} ${26 + U}${Array.from({ length: v - 1 }, () => 'h13m-13 ' + U).join('')}" stroke-width="1.3" fill="none"/>` : '')).join('')}</g><circle cx="22" cy="20" r="8" fill="#fffaf0" stroke="#5e4214" stroke-width="2"/></svg>`; };
const teeth = {
  id: 'teeth', locked: true, ok: len(3, 6),
  gen(ans, R, { K }) { const a = [...ans], t = a.map(() => R.int(1, 5)); if (new Set(t).size < 2) return null; const dc = fill(R, K, a, 40); let k = 0; return { t, col: a.map((c, i) => [1, 2, 3, 4, 5].map(v => (v === t[i] ? c : dc[k++]))) }; },
  solve: d => [d.t.map((v, i) => d.col[i][v - 1]).join('')],
  hints: (d, ans) => ['上のみぞは、細長い物を横に寝かせる形。この部屋に入る前に、使った物がある。', `「どうぐ」に残っている、この部屋を開けた鍵。歯の数は${d.t.length}本で、長さがちがう。みぞに寝かせたつもりで、歯のきざみの数だけ下の字を、左から読む。`, head(ans)],
  view: (d, h, th) => { const n = d.t.length, W = 58 + n * 44 + 14, H = 46 + 5 * 34 + 8;
    return say(th, '字の彫られた板。上に、細長いみぞ。') + `<svg class="cs-svg cs-up" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="字の彫られた板。上に、みぞがある"><rect width="${W}" height="${H}" rx="8" fill="#c9a874" stroke="#6b4c28" stroke-width="2"/><g fill="#8a693c" stroke="#5a3f1d"><circle cx="26" cy="26" r="17"/><path d="M42 20H${W - 10}V34H42z"/></g><circle cx="26" cy="26" r="7" fill="#c9a874" stroke="#5a3f1d"/>${d.col.map((cs, i) => `<path d="M${58 + i * 44 + 20} 36V${H - 8}" stroke="#a98652" stroke-width="28" opacity=".35"/>` + cs.map((c, v) => `<text x="${58 + i * 44 + 20}" y="${46 + v * 34 + 23}" text-anchor="middle" font-size="20" font-weight="700" fill="#33220e">${h.esc(c)}</text>`).join('')).join('')}</svg>`; }
};

// ---- 早とちり：印の字を読むと、言葉は出る。けれど、それは答えではなく、次にすること ----
const ORD = { 3: ['みぎへ', 'うえへ', 'したへ'], 4: ['ひだりへ', 'みぎのじ', 'うえのじ', 'したのじ'], 5: ['ひとつうえ', 'ひとつした', 'ひとつみぎ', 'ふたつうえ', 'ふたつした', 'ふたつみぎ'], 6: ['ひとつみぎへ', 'ひとつうえへ', 'ひとつしたへ', 'ふたつみぎへ', 'ふたつうえへ', 'ふたつしたへ'] };
const mv = o => { const k = o.startsWith('ふたつ') ? 2 : 1; return /みぎ/.test(o) ? [k, 0] : /ひだり/.test(o) ? [-k, 0] : /うえ/.test(o) ? [0, -k] : [0, k]; }, HW = 6, HH = 6;
const hasty = {
  id: 'hasty', plain: true, ok: len(3, 6),
  gen(ans, R, { K }) {
    const a = [...ans], o = R.pick(ORD[a.length]), [dx, dy] = mv(o);
    for (let t = 0; t < 80; t++) {
      const at = R.shuffle([...Array(HW * HH).keys()].filter(i => { const x = i % HW + dx, y = Math.floor(i / HW) + dy; return x >= 0 && x < HW && y >= 0 && y < HH; })).slice(0, a.length), to = at.map(i => i + dx + dy * HW); if (new Set(at.concat(to)).size < a.length * 2) continue;
      const dc = R.shuffle(K.G.slice(0, 45)), g = [...Array(HW * HH).keys()].map(i => dc[i]); at.forEach((i, k) => { g[i] = [...o][k]; }); to.forEach((i, k) => { g[i] = a[k]; }); return { g, at };
    }
    return null;
  },
  solve: d => { const o = d.at.map(i => d.g[i]).join(''); if (!ORD[d.at.length].includes(o)) return []; const [dx, dy] = mv(o); return [d.at.map(i => d.g[i + dx + dy * HW]).join('')]; },
  near: d => [d.at.map(i => d.g[i]).join(''), 'それは、答えではないらしい。'],
  hints: (d, ans) => ['番号のとおりに読むと、言葉になる。けれど、それは物の名前だろうか。', '出てきた言葉は、次にすること。印のついた字の1つずつを、言われたとおりにずらして読み直す。', head(ans)],
  view: (d, h, th) => say(th, '番号のついた字がある。') + `<div class="cs-hst">${d.g.map((c, i) => { const k = d.at.indexOf(i); return `<b class="${k < 0 ? '' : 'on'}">${k < 0 ? '' : `<small>${k + 1}</small>`}${h.esc(c)}</b>`; }).join('')}</div>`
};
// 早とちり（文章の形）：書きつけの、赤い点のついた字を読む。マス目の謎とは見た目が重ならないので、マス目の謎がかならず出る舞台で使う
const ORDL = { 3: ['つぎへ', 'まえへ'], 4: ['つぎのじ', 'まえのじ'], 5: ['ひとつまえ', 'ひとつあと', 'ふたつまえ', 'ふたつあと'], 6: ['ひとつまえへ', 'ひとつあとへ', 'ふたつまえへ', 'ふたつあとへ'] }, LW = 11, LN = 44;
const mvl = o => (o.startsWith('ふたつ') ? 2 : 1) * (/まえ/.test(o) ? -1 : 1);
const hastyl = {
  id: 'hastyl', ok: len(3, 6),
  gen(ans, R, { K }) {
    const a = [...ans], o = R.pick(ORDL[a.length]), m = mvl(o);
    for (let t = 0; t < 200; t++) {
      const at = R.shuffle([...Array(LN).keys()].filter(i => i + m >= 0 && i + m < LN)).slice(0, a.length).sort((x, y) => x - y), to = at.map(i => i + m); if (new Set(at.concat(to)).size < a.length * 2 || to.some((x, i) => i && x === to[i - 1] + 1)) continue;
      const dc = R.shuffle(K.G.slice(0, 45)), g = [...Array(LN).keys()].map(i => dc[i % 45]); at.forEach((i, k) => { g[i] = [...o][k]; }); to.forEach((i, k) => { g[i] = a[k]; }); return { g, at };
    }
    return null;
  },
  solve: d => { const o = d.at.map(i => d.g[i]).join(''); return ORDL[d.at.length].includes(o) ? [d.at.map(i => d.g[i + mvl(o)]).join('')] : []; },
  near: d => hasty.near(d),
  hints: (d, ans) => ['赤い点の字を順に読むと、言葉になる。けれど、それは物の名前だろうか。', '出てきた言葉は、次にすること。赤い点の1つずつを、言われたとおりに前や後ろへずらして読み直す。', head(ans)],
  view: (d, h, th) => say(th, '書きつけに、赤い点がついている。') + `<div class="cs-lin">${[0, 1, 2, 3].map(r => `<p>${d.g.slice(r * LW, r * LW + LW).map((c, i) => `<b class="${d.at.includes(r * LW + i) ? 'on' : ''}">${h.esc(c)}</b>`).join('')}</p>`).join('')}</div>`
};
Object.assign(MECH, { foldin, skyline, liar, steps, split, spots, teeth, hasty, hastyl });
