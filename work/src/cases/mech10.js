// 体の向き・傾きのしかけ11種（2026-12-24）。印は jj。作りは mech7.js と同じ
// echojj やまびこ／wirejj 針金の置き物／mapjj 見取り図／waterjj 水そう／depthjj のぞき箱／innerjj 深い箱
// hourjj 砂時計の台／nightjj 夜の館の絵本／layjj ガラスの机／safejj 金庫のダイヤル／seatjj 待合室の写真
import { TOYS } from '../ui/toy.js';
import { head } from './mech.js';
import { ST } from './mech6.js';
import { def as def7, ON, wrap, fill, say, seq, len, okST, addAny, LAB, GRP, NEED, DRIVE, MORE, emit } from './mech7.js';
// ヒントの文に、答えの言葉がたまたま入る盤は作らない
const def = (id, sense, o) => def7(id, sense, { ...o, gen: (a, R, ctx, lv, th) => { const d = o.gen(a, R, ctx, lv, th); return d && o.hints(d, a).slice(0, 2).some(t => t.includes(a)) ? null : d; } });
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mod = (v, n) => ((v % n) + n) % n;
const btn = (toy, attr, t, label = '') => `<button type="button" class="cs-btn" data-toy="${toy}" ${attr}${label ? ` aria-label="${label}"` : ''}>${t}</button>`;
const slider = (id, v, label) => `<input class="sljj" type="range" data-toyin="cs_sljj" min="0" max="100" value="${v}" aria-label="${label}">`;
const rev = (w, m) => { const r = [...w].reverse().join(''); return r === w ? ['', ''] : [r, m]; };
// つまみ・指でなぞる・傾きは、どれも同じ値（0〜1）で ON を呼ぶ。つまみの位置もそろえる
const sync = (b, v) => { const e = b.querySelector('.sljj'); if (e && document.activeElement !== e) e.value = Math.round(v * 100); };
TOYS.cs_sljj = el => { const b = el.closest('.cs-sens'); ON[b.dataset.id](b, [el.value / 100, 0.5], true); };
MORE.push(root => { // 盤の上を指でなぞる（data-drjj のある絵）
  let g = null; root.addEventListener('pointerdown', e => { const p = e.target.closest('[data-drjj]'); if (!p) return; g = { b: p.closest('.cs-sens'), x: e.clientX, y: e.clientY, v: (p.dataset.vjj || '0.5,0.5').split(',').map(Number), p, w: p.getBoundingClientRect().width || 300, k: +p.dataset.drjj }; });
  addEventListener('pointermove', e => { if (!g) return; const f = (d, v) => clamp(v + g.k * d / g.w, 0, 1); ON[g.b.dataset.id](g.b, [f(e.clientX - g.x, g.v[0]), f(e.clientY - g.y, g.v[1])]); });
  ['pointerup', 'pointercancel'].forEach(k => addEventListener(k, () => { g = null; }));
});
const pane8 = f => `<div class="pn7">${[...seq(8), ...seq(8), ...seq(8)].map(f).join('')}</div>`, LOOKB = btn('cs_look7', 'data-k="-1"', '◀', '左を向く') + ' ', LOOKC = ' ' + btn('cs_look7', 'data-k="1"', '▶', '右を向く');

// ==== 向き：やまびこ。声が返るまでの時間で、霧の中の島までの近さが分かる ====
def('echojj', 'compass', { look: '見わたす窓',
  gen(a, R, { K }) { const c = [...a], L = c.length, n = Math.min(8, L + 2), t = R.shuffle(seq(8).map(i => i + 1)).slice(0, n).sort((x, y) => x - y), at = R.shuffle(seq(8)), dc = fill(R, K, c, 8 - L), g = Array(8), e = Array(8).fill(0); at.forEach((p, i) => { g[p] = i < L ? c[i] : dc[i - L]; if (i < n) e[p] = t[i]; }); return { g, e, n: L }; },
  solve: d => [seq(8).filter(i => d.e[i]).sort((x, y) => d.e[x] - d.e[y]).slice(0, d.n).map(i => d.g[i]).join('')],
  near: d => rev(seq(8).filter(i => d.e[i]).sort((x, y) => d.e[x] - d.e[y]).slice(0, d.n).map(i => d.g[i]).join(''), '船の向きが、逆らしい。'),
  hints: (d, a) => { const s = seq(8).filter(i => d.e[i]).sort((x, y) => d.e[x] - d.e[y])[0]; return ['霧で、島までの遠さは見えない。けれど、声なら届く。', `島へ向かってさけぶと、声が返る。返るまでの時間（⏱）が短い島ほど、近い。いちばん早く返るのは「${d.g[s]}」。そこから近い順に、紙の島の数だけ、札の字を読む。`, head(a)]; },
  view: (d, h, th) => say(th, '霧の立ちこめた窓。船は、近い島から順にまわる。') + `<p class="mm7"><b>⛵ ${'🏝️'.repeat(d.n)}</b></p>` + wrap('echojj', `<div class="pv ecjj" data-e="${d.e.join()}">${pane8(i => `<span><b>${h.esc(d.g[i])}</b><i data-i="${i}"></i></span>`)}</div>`, LOOKB + btn('cs_echojj', '', '📣 さけぶ') + LOOKC) });
ON.echojj = ON.dirs;
TOYS.cs_echojj = el => {
  const b = el.closest('.cs-sens'), e = b.querySelector('.ecjj'); if (b._busy) return; b._busy = true;
  const i = mod(Math.round((+b.dataset.a || 0) / 45), 8), n = +e.dataset.e.split(',')[i], t = b.querySelectorAll(`.ecjj i[data-i="${i}"]`), put = s => t.forEach(x => { x.textContent = s; }); let k = 0; t.forEach(x => x.classList.remove('ok')); put('📣');
  const q = setInterval(() => { k++; if (k > 9) { put('…'); } else if (k <= (n || 9)) put(`⏱${k}`); if (n && k >= n) { t.forEach(x => x.classList.add('ok')); put(`📣⏱${n}`); } if ((n && k >= n) || k > 9) { clearInterval(q); b._busy = false; } }, 280);
};

// ==== 向き：針金の置き物。まわりを歩くと、棒がそろって字に見える所がある ====
const RD = Math.PI / 180, bars = s => s.replaceAll('/', '|').split('|').flatMap(p => { const n = p.trim().split(/\s+/).map(Number), o = []; for (let i = 0; i + 3 < n.length; i += 2) o.push([n[i] - 5, n[i + 1], n[i + 2] - 5, n[i + 3]]); return o; });
const seen = (o, v) => o.map(s => [s[0] * Math.cos(v * RD) + s[1] * Math.sin(v * RD), s[2], s[3] * Math.cos(v * RD) + s[4] * Math.sin(v * RD), s[5]]);
const WD = [-75, -60, -45, -30, 30, 45, 60, 75];
def('wirejj', 'compass', { ok: okST(3, 6),
  gen(a, R) { const q = R.shuffle(WD).slice(0, [...a].length); return { q, o: [...a].map((c, k) => bars(ST[c]).map(s => { const f = (x, z) => [x * Math.cos(q[k] * RD) - z * Math.sin(q[k] * RD), x * Math.sin(q[k] * RD) + z * Math.cos(q[k] * RD)].map(n => +n.toFixed(2)), z = () => (R.int(0, 1) ? 1 : -1) * R.int(4, 9); return [...f(s[0], z()), s[1], ...f(s[2], z()), s[3]]; })) }; },
  // 足あとが正面に来る向きから見た形を、字と照らし合わせる
  solve(d) { let out = ['']; for (const [k, o] of d.o.entries()) { const hit = new Set(); { const p = seen(o, d.q[k]); for (const c of Object.keys(ST)) { const s = bars(ST[c]); if (s.length === p.length && s.every((x, i) => x.every((n, j) => Math.abs(n - p[i][j]) < 0.05))) hit.add(c); } } out = out.flatMap(x => [...hit].map(c => x + c)); } return out; },
  hints: (d, a) => { const k = d.q.indexOf(Math.min(...d.q)); return ['針金は、こわれているのではない。だれかが、決まった場所に立って見ていた。', `向きを変えると、台も回って見える。${k + 1}番の台は、つまみを${d.q[k] < 0 ? '左' : '右'}へ動かすと、足あとが手前の真ん中に来る。そのとき針金が、カタカナに見える。台ごとに合わせて、台の番号の順に読む。`, head(a)]; },
  view: (d, h, th) => { const L = d.o.length, w = L > 4 ? 94 : Math.min(94, Math.floor(296 / L)); return say(th, '台にのった、針金の置き物。台ごとに、足あと。') + wrap('wirejj', `<div class="wijj" data-drjj="1" data-o="${h.esc(JSON.stringify(d.o))}">${d.o.map((o, i) => `<svg class="cs-svg" viewBox="-11 -2 22 26.4" width="${w}" height="${Math.round(w * 26.4 / 22)}" role="img" aria-label="針金の置き物"><ellipse cx="0" cy="16" rx="10" ry="3.6" fill="#e2c08a"/><path d="M-10 16v4.6a10 3.6 0 0 0 20 0v-4.6a10 3.6 0 0 1 -20 0" fill="#5d3d22"/><text class="ftjj" data-q="${d.q[i]}" text-anchor="middle" font-size="5" x="${foot(0, d.q[i])[0]}" y="${foot(0, d.q[i])[1]}">👣</text><path class="brjj" d="${wire(o, 0)}"/><text x="0" y="23.6" text-anchor="middle" font-size="4.4" font-weight="700" fill="#fff3d2">${i + 1}</text></svg>`).join('')}</div>`, `<span class="rwjj">👣 ${slider('wirejj', 50, '歩く')} 👣</span>`); } });
const foot = (v, q) => [(Math.sin((v - q) * RD) * 7.4).toFixed(2), (17 + Math.cos((v - q) * RD) * 1.4).toFixed(2)];
const wire = (o, v) => seen(o, v).map(s => `M${s[0].toFixed(2)} ${s[1]}L${s[2].toFixed(2)} ${s[3]}`).join('');
ON.wirejj = (b, v) => { const w = b.querySelector('.wijj'), x = Array.isArray(v) ? v[0] : 0.5 + clamp(mod(v + 180, 360) - 180, -80, 80) / 160, a = (x - 0.5) * 160; if (!Array.isArray(v)) b.dataset.a = v; else b.dataset.a = a; w._o = w._o || JSON.parse(w.dataset.o); w.dataset.vjj = `${x},0.5`; w.querySelectorAll('svg').forEach((s, i) => { s.querySelector('.brjj').setAttribute('d', wire(w._o[i], a)); const f = s.querySelector('.ftjj'), p = foot(a, +f.dataset.q); f.setAttribute('x', p[0]); f.setAttribute('y', p[1]); }); sync(b, x); };

// ==== 向き：見取り図。塔を目じるしに、図の向きと窓の向きを合わせる ====
const MP = (p, r) => { const a = p * 45 * RD; return [102 + Math.sin(a) * r, 102 - Math.cos(a) * r]; }, MR = [36, 68], nd = (n, r) => MP((n >> 1) + r, MR[n & 1]); // n：向き×2＋（0手前・1奥）
const sd = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy), 0, 1); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };
const cross = (a, b, c, e) => { const f = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); return f(a, b, c) * f(a, b, e) < 0 && f(c, e, a) * f(c, e, b) < 0; };
def('mapjj', 'compass', { look: '見わたす窓',
  gen(a, R, { K }) { const c = [...a]; for (let t = 0; t < 300; t++) { const at = [R.int(0, 15)]; while (at.length < c.length) { const p = nd(at[at.length - 1], 0), o = seq(16).filter(n => { if (at.includes(n)) return false; const q = nd(n, 0); if (sd([102, 102], p, q) < 16) return false; if (seq(16).some(m => m !== n && m !== at[at.length - 1] && sd(nd(m, 0), p, q) < 13)) return false; return !at.some((x, i) => i && cross(nd(at[i - 1], 0), nd(x, 0), p, q)); }); if (!o.length) break; at.push(R.pick(o)); } if (at.length < c.length || new Set(at.map(n => n >> 1)).size < Math.min(3, c.length)) continue; const r = R.int(1, 7), dc = fill(R, K, c, 16); let k = 0; return { g: seq(16).map(i => (at.includes(i) ? c[at.indexOf(i)] : dc[k++])), r, m: at.map(n => mod((n >> 1) + r, 8) * 2 + (n & 1)) }; } return null; },
  // m は、図の上での向き（真上が0）。塔は図の r の向き、窓では0番
  solve: d => [d.m.map(n => d.g[mod((n >> 1) - d.r, 8) * 2 + (n & 1)]).join('')],
  hints: (d, a) => { const n = d.m[0], k = mod((n >> 1) - d.r, 8), s = d.g[k * 2 + (n & 1)]; return ['見取り図は、上が正面とはかぎらない。図にも窓にも、同じ物が1つだけある。', `🗼を目じるしに、図と窓の向きを合わせる。図の右まわりが、右を向いていくほう。内がわの点は手前の大きな札、外がわの点は奥の小さな札。赤い点は、🗼${k === 0 ? 'と同じ向き' : k <= 4 ? `から右へ${k}つ` : `から左へ${8 - k}つ`}の、${n & 1 ? '奥' : '手前'}の「${s}」。そこから道の順に読む。`, head(a)]; },
  view: (d, h, th) => { const p = d.m.map(n => nd(n, 0)), T = MP(d.r, 90), z = p.length - 1, an = Math.atan2(p[z][1] - p[z - 1][1], p[z][0] - p[z - 1][0]) / RD; return say(th, '見晴らし窓と、散歩道の見取り図。') + `<svg class="cs-svg mpjj" viewBox="0 0 204 204" width="184" height="184" role="img" aria-label="散歩道の見取り図"><rect width="204" height="204" rx="6" fill="#fbf3dc" stroke="#b99b66"/>${MR.map(r => `<circle cx="102" cy="102" r="${r}" fill="none" stroke="#cdbb90" stroke-dasharray="3 4"/>`).join('')}<path d="M${p.map(q => q.map(v => v.toFixed(1)).join(' ')).join('L')}" fill="none" stroke="#a8321f" stroke-width="3.5" stroke-linejoin="round"/>${seq(16).map(n => { const q = nd(n, 0); return `<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="4.5" fill="#fbf3dc" stroke="#6b4c28" stroke-width="1.8"/>`; }).join('')}<circle cx="${p[0][0].toFixed(1)}" cy="${p[0][1].toFixed(1)}" r="8" fill="#d0402b"/><path transform="translate(${p[z].map(v => v.toFixed(1)).join(' ')}) rotate(${an.toFixed(0)})" d="M9 0L-8 -9L-4 0L-8 9z" fill="#a8321f"/><text x="102" y="110" text-anchor="middle" font-size="22">🧍</text><text x="${T[0].toFixed(1)}" y="${(T[1] + 8).toFixed(1)}" text-anchor="middle" font-size="22">🗼</text></svg>` + wrap('mapjj', `<div class="pv mvjj">${pane8(i => `<span><b class="fr">${h.esc(d.g[i * 2 + 1])}</b><b class="nr">${h.esc(d.g[i * 2])}</b>${i ? '' : '<i>🗼</i>'}</span>`)}</div>`, LOOKB + LOOKC); } });
ON.mapjj = ON.dirs;

// ==== 傾き：水そう。水は足せないが、傾ければ、しるしまで届く ====
const WW = 260, WH = 228, H0 = 124, SM = 0.8, wy = (s, x) => H0 + s * (x - WW / 2), wx = (n, i) => (i + 0.5) * WW / n;
def('waterjj', 'level', {
  gen(a, R, { K }) { const c = [...a], L = c.length, s = (R.int(0, 1) ? 1 : -1) * R.int(30, 62) / 100, dc = R.shuffle(K.G.slice(0, 45).filter(x => !c.includes(x))); let k = 0; const col = c.map((x, i) => { const y0 = wy(s, wx(L, i)), o = []; for (let y = y0 - 37 * 6; y < WH - 13; y += 37) if (y > 15) o.push([Math.round(y), Math.abs(y - y0) < 1 ? x : dc[k++ % dc.length]]); return o; }); return { col, side: s > 0 ? 0 : 1, my: Math.round(wy(s, s > 0 ? 0 : WW)) }; },
  // しるしは、水のかさで決まる水面の1点を通る。そこから傾きが決まる
  solve: d => { const s = (d.my - H0) / ((d.side ? 1 : -1) * WW / 2), L = d.col.length; return [d.col.map((o, i) => o.reduce((p, q) => (Math.abs(q[0] - wy(s, wx(L, i))) < Math.abs(p[0] - wy(s, wx(L, i))) ? q : p))[1]).join('')]; },
  hints: (d, a) => { const s = (d.my - H0) / ((d.side ? 1 : -1) * WW / 2), L = d.col.length, x = d.col[0].find(q => Math.abs(q[0] - wy(s, wx(L, 0))) < 2)[1]; return ['赤いしるしは、水面より上にある。水を足さずに、そこまで届かせるには。', `${d.side ? '右' : '左'}のふちの赤いしるしに、水面がちょうど届くまで傾ける。そのとき水面がかさなる字を、左から読む。いちばん左は「${x}」。`, head(a)]; },
  view: (d, h, th) => say(th, '字の書かれた水そう。赤いしるしは、「水はここまで」。') + wrap('waterjj', `<svg class="cs-svg wtjj" data-drjj="1" viewBox="-20 -6 300 242" width="300" height="242" role="img" aria-label="字の書かれた水そう"><rect x="-4" y="0" width="${WW + 8}" height="${WH + 4}" fill="#eef6f7"/><path class="wsjj" d="${pool(0)}"/><path class="wljj" d="M0 ${H0}H${WW}"/>${d.col.map((o, i) => o.map(([y, c]) => `<text x="${wx(d.col.length, i).toFixed(1)}" y="${y + 7}" text-anchor="middle">${h.esc(c)}</text>`).join('')).join('')}<path d="M-4 -4V${WH + 4}H${WW + 4}V-4" fill="none" stroke="#6b7f86" stroke-width="7"/><path d="${d.side ? `M${WW + 1} ${d.my}l17 -11v22z` : `M-1 ${d.my}l-17 -11v22z`}" fill="#d0402b"/></svg>`, `<span class="rwjj">↺ ${slider('waterjj', 50, '傾き')} ↻</span>`) });
const pool = s => `M0 ${wy(s, 0).toFixed(1)}L${WW} ${wy(s, WW).toFixed(1)}V${WH}H0z`;
// v が大きいほど、左が下がる（つまみは右へ動かすと右が下がるので、逆にして渡す）
ON.waterjj = (b, v, sl) => { const e = b.querySelector('.wtjj'), x = sl ? 1 - v[0] : v[0], s = (x - 0.5) * 2 * SM; e.dataset.vjj = `${x},0.5`; e.querySelector('.wsjj').setAttribute('d', pool(s)); e.querySelector('.wljj').setAttribute('d', `M0 ${wy(s, 0).toFixed(1)}L${WW} ${wy(s, WW).toFixed(1)}`); sync(b, 1 - x); };

// ==== 傾き：のぞき箱。手前の物ほど、大きく動いて見える ====
const DS = 12;
def('depthjj', 'level', {
  gen(a, R, { K }) { const c = [...a], n = c.length + 3, at = R.shuffle(seq(Math.max(n, 8))).slice(0, n), dc = fill(R, K, c, 3); return { t: at.map((p, i) => ({ c: i < c.length ? c[i] : dc[i - c.length], p, z: Math.max(0, c.length - i) })).sort((x, y) => x.p - y.p) }; },
  solve: d => [d.t.filter(x => x.z).sort((x, y) => y.z - x.z).map(x => x.c).join('')],
  near: d => rev(d.t.filter(x => x.z).sort((x, y) => y.z - x.z).map(x => x.c).join(''), 'それでは、奥から手前へ出てきてしまう。'),
  hints: (d, a) => ['正面からだと、手前の札も奥の札も、同じに見える。顔を左右に動かすと、景色はどう動くだろう。', `箱を左右に傾けると、手前の札ほど、大きく動く。いちばん動くのは「${d.t.find(x => x.z === Math.max(...d.t.map(y => y.z))).c}」。大きく動く順に読む。かべの絵の札は、まったく動かない。`, head(a)],
  view: (d, h, th) => { const rows = Math.ceil((Math.max(...d.t.map(x => x.p)) + 1) / 2), H = rows * 44 + 12; return say(th, 'のぞき箱。手前から奥へ、順につるした札。かべの絵の札も、まざっている。') + wrap('depthjj', `<div class="dpjj" data-drjj="1" style="height:${H}px"><i class="wpjj"></i>${d.t.map(x => `<b data-z="${x.z}" style="left:${x.p % 2 ? 204 : 92}px;top:${Math.floor(x.p / 2) * 44 + 10}px;z-index:${x.z + 1}">${h.esc(x.c)}</b>`).join('')}</div>`, `<span class="rwjj">◀ ${slider('depthjj', 50, '傾き')} ▶</span>`); } });
ON.depthjj = (b, v) => { const e = b.querySelector('.dpjj'), k = (v[0] - 0.5) * 2; e.dataset.vjj = `${v[0]},0.5`; e.querySelectorAll('b').forEach(x => { x.style.transform = `translateX(${(k * DS * x.dataset.z).toFixed(1)}px)`; }); sync(b, v[0]); };

// ==== 傾き：深い箱。内がわの4つのかべに、しるし。同じしるしどうしの、交わる所 ====
const SH = ['M0 -12a12 12 0 1 0 .01 0z', 'M0 -13L13 11H-13z', 'M-11 -11H11V11H-11z', 'M0 -14L4 -4.5L14 -4L6 2.5L9 12.5L0 6.5L-9 12.5L-6 2.5L-14 -4L-4 -4.5z', 'M-4.5 -13H4.5V-4.5H13V4.5H4.5V13H-4.5V4.5H-13V-4.5H-4.5z', 'M0 12C-20 -2 -9 -16 0 -6C9 -16 20 -2 0 12z', 'M5 -13A13 13 0 1 0 5 13A15 15 0 0 1 5 -13z'];
const shp = (i, t, f = '') => `<path ${t ? `transform="translate(${t})${f}" ` : ''}d="${SH[i]}" fill="#8a2f1d"/>`, BC = 44, BS = BC * 5, BD = 52;
def('innerjj', 'level', { look: 'マス目',
  gen(a, R, { K }) { const c = [...a], dc = R.shuffle(K.G.slice(0, 45).filter(x => !c.includes(x))); for (let t = 0; t < 60; t++) { const sh = R.shuffle(seq(7)), n = Math.min(7, c.length + 1), sl = R.shuffle(seq(10)).slice(0, n), st = R.shuffle(seq(10)).slice(0, n), m = seq(n).map(i => ({ s: sh[i], h: sl[i], v: st[i] })), at = m.map(x => (x.h % 5) * 5 + x.v % 5); if (new Set(at).size < n) continue; return { g: seq(25).map(i => { const k = at.indexOf(i); return k >= 0 && k < c.length ? c[k] : dc[i % dc.length]; }), m: R.shuffle(m), o: sh.slice(0, c.length) }; } return null; },
  // h：0-4 左のかべ・5-9 右のかべの段、v：0-4 上のかべ・5-9 下のかべの列
  solve: d => [d.o.map(s => { const x = d.m.find(q => q.s === s); return d.g[(x.h % 5) * 5 + x.v % 5]; }).join('')],
  hints: (d, a) => { const x = d.m.find(q => q.s === d.o[0]); return ['箱は深い。真上からは見えない、内がわのかべが4つある。', `傾けると、内がわのかべに、しるしが見える。同じしるしが、横のかべと、上か下のかべに1つずつ。そこからまっすぐ進んで、交わる所の字を取る。紙のはじめのしるしは、${x.h < 5 ? '左' : '右'}のかべと、${x.v < 5 ? '上' : '下'}のかべにある。紙の順に読む。`, head(a)]; },
  view: (d, h, th) => { const M = 14, W = BS + M * 2, wl = (cls, j, f) => `<g class="${cls}" style="display:none"><rect ${j ? `width="${BS}" height="${BD}"` : `width="${BD}" height="${BS}"`} fill="${j ? '#d9b983' : '#cba66c'}" stroke="#5d3d22"/>${d.m.filter(f).map(x => shp(x.s, j ? `${(x.v % 5 + 0.5) * BC} ${BD / 2}` : `${BD / 2} ${(x.h % 5 + 0.5) * BC}`, j ? (x.v < 5 ? '' : ' scale(1 -1)') : x.h < 5 ? '' : ' scale(-1 1)')).join('')}</g>`;
    return say(th, '深い箱。内がわのかべは、見えない。') + `<p class="mm7 spjj">${d.o.map(s => `<b><svg viewBox="-15 -15 30 30" width="24" height="24" aria-hidden="true">${shp(s)}</svg></b>`).join('')}</p>` + wrap('innerjj', `<div class="injj">${btn('cs_injj', 'data-x="0.5" data-y="1" data-q="u"', '▲', '上をのぞく')}${btn('cs_injj', 'data-x="1" data-y="0.5" data-q="l"', '◀', '左をのぞく')}<svg class="cs-svg" data-drjj="2" viewBox="${-M} ${-M} ${W} ${W}" width="${W}" height="${W}" role="img" aria-label="字のある箱"><svg x="0" y="0" width="${BS}" height="${BS}" viewBox="0 0 ${BS} ${BS}"><rect width="${BS}" height="${BS}" fill="#5d3d22"/><g class="fl">${d.g.map((c, i) => `<rect x="${(i % 5) * BC}" y="${Math.floor(i / 5) * BC}" width="${BC}" height="${BC}" fill="#f6e8c4" stroke="#b99b66"/><text x="${(i % 5 + 0.5) * BC}" y="${(Math.floor(i / 5) + 0.5) * BC + 7}" text-anchor="middle">${h.esc(c)}</text>`).join('')}</g>${wl('wL', 0, x => x.h < 5)}${wl('wR', 0, x => x.h >= 5)}${wl('wT', 1, x => x.v < 5)}${wl('wB', 1, x => x.v >= 5)}</svg><path d="M${-M} ${-M}H${BS + M}V${BS + M}H${-M}zM0 0V${BS}H${BS}V0z" fill="#8a6138" stroke="#4b311c" stroke-width="2"/></svg>${btn('cs_injj', 'data-x="0" data-y="0.5" data-q="r"', '▶', '右をのぞく')}${btn('cs_injj', 'data-x="0.5" data-y="0" data-q="d"', '▼', '下をのぞく')}</div>`, ' '); } });
ON.innerjj = (b, v) => { const s = b.querySelector('.injj>svg'), dx = +((v[0] - 0.5) * 2 * BD).toFixed(1), dy = +((v[1] - 0.5) * 2 * BD).toFixed(1), kx = dx / BD, ky = dy / BD; s.dataset.vjj = v.join(); const put = (c, m, on) => { const e = s.querySelector('.' + c); if (m) e.setAttribute('transform', `matrix(${m.map(n => +n.toFixed(4)).join(' ')})`); e.style.display = on ? '' : 'none'; };
  put('fl', [1, 0, 0, 1, dx, dy], true); put('wL', [kx, ky, 0, 1, 0, 0], dx > 1); put('wR', [kx, ky, 0, 1, BS, 0], dx < -1); put('wT', [1, 0, kx, ky, 0, 0], dy > 1); put('wB', [1, 0, kx, ky, 0, BS], dy < -1); };
TOYS.cs_injj = el => { const b = el.closest('.cs-sens'), v = [+el.dataset.x, +el.dataset.y], s = b.querySelector('.injj>svg'); ON.innerjj(b, s.dataset.vjj === v.join() ? [0.5, 0.5] : v); };

// ==== 伏せて起こす：砂時計の台。1回起こすと、ひと息ぶん落ちて、また寝る ====
def('hourjj', 'face', {
  gen(a, R, { K }) { const c = [...a], L = c.length, n = 8, t = [1]; while (t.length < n) t.push(t[t.length - 1] + (t.length < n && t[t.length - 1] - t.length < 1 && R() < 0.2 ? 2 : 1)); const at = R.shuffle(seq(n)), dc = fill(R, K, c, n - L), g = Array(n), s = Array(n); at.forEach((p, i) => { g[p] = i < L ? c[i] : dc[i - L]; s[p] = t[i]; }); return { g, s, n: L }; },
  solve: d => [seq(8).sort((x, y) => d.s[x] - d.s[y]).slice(0, d.n).map(i => d.g[i]).join('')],
  near: d => rev(seq(8).sort((x, y) => d.s[x] - d.s[y]).slice(0, d.n).map(i => d.g[i]).join(''), 'それは、あとから終わった順らしい。'),
  hints: (d, a) => ['砂の量は、どれも同じ。それでも、同じ時計とはかぎらない。', `台を起こすたびに、砂が少しずつ落ちる。落ちる速さは、どれもちがう。はじめに空になるのは「${d.g[d.s.indexOf(1)]}」。空になった順に、下の溝の数だけ札を取る。`, head(a)],
  view: (d, h, th) => say(th, '寝かせた台に、砂時計。早く終わる物から、札を溝へならべる。') + wrap('hourjj', `<div class="hrjj" data-k="0">${d.g.map((c, i) => `<span data-s="${d.s[i]}"><svg viewBox="0 0 56 78" width="56" height="78" aria-hidden="true"><clipPath id="hc${d.n}${i}jj"><path d="M15 13H41C41 30 30 33 29 39C30 45 41 48 41 67H15C15 48 26 45 27 39C26 33 15 30 15 13z"/></clipPath><image href="assets/art/puzzle/hourglass.webp" x="5" width="46" height="78"/><g clip-path="url(#hc${d.n}${i}jj)" fill="#d79a2b" opacity=".88"><rect class="tp" y="14" width="56" height="25"/><rect class="bt" y="67" width="56" height="28"/></g></svg><b>${h.esc(c)}</b></span>`).join('')}</div><p class="gvjj">${'<i></i>'.repeat(d.n)}</p>`, btn('cs_hand', '', '⏳ 起こす') + ' ' + btn('cs_hrjj', '', '⏮ はじめ')) });
const sandAt = (b, k) => { const e = b.querySelector('.hrjj'); e.dataset.k = k; e.querySelectorAll('span').forEach(s => { const f = Math.max(0, 1 - k / s.dataset.s); s.querySelector('.tp').style.transform = `translateY(${((1 - f) * 26).toFixed(1)}px)`; s.querySelector('.bt').style.transform = `translateY(${(-(1 - f) * 22).toFixed(1)}px)`; }); };
ON.hourjj = b => { const e = b.querySelector('.hrjj'), t = Date.now(); if (t - (b._t || 0) < 450) return; b._t = t; sandAt(b, Math.min(12, +e.dataset.k + 1)); if (e.animate) e.animate([{ transform: 'perspective(600px) rotateX(24deg)' }, { transform: 'none' }], 450); };
TOYS.cs_hrjj = el => sandAt(el.closest('.cs-sens'), 0);

// ==== 左右に倒す：夜の館の絵本。めくるたびに、灯りが1つだけ変わる ====
def('nightjj', 'sway', { look: 'マス目',
  gen(a, R, { K }) { const c = [...a], b = R.shuffle(seq(16)), at = b.slice(0, c.length), dc = fill(R, K, c, 16); let s = seq(16).map(() => R.int(0, 1)), k = 0; const on = at.map(i => s[i]); if (new Set(on).size < 2) return null; const p = [s.join('')]; at.forEach(i => { s = s.map((v, j) => (j === i ? 1 - v : v)); p.push(s.join('')); }); return { g: seq(16).map(i => (at.includes(i) ? c[at.indexOf(i)] : dc[k++])), p, t: R.int(6, 11 - Math.min(5, c.length - 1)) }; },
  solve: d => [d.p.slice(1).map((s, i) => d.g[[...s].findIndex((v, j) => v !== d.p[i][j])]).join('')],
  near: d => rev(d.p.slice(1).map((s, i) => d.g[[...s].findIndex((v, j) => v !== d.p[i][j])]).join(''), '時間が、さかさまに流れているらしい。'),
  hints: (d, a) => { const j = [...d.p[1]].findIndex((v, i) => v !== d.p[0][i]); return ['1枚だけ見ていても、何も分からない。めくる前と、めくったあとを見くらべる。', `1枚めくるごとに、つくか消えるか、窓が1つだけ変わる。はじめの1枚から次へめくると、変わるのは「${d.g[j]}」の窓。変わった窓の字を、めくる順に読む。`, head(a)]; },
  view: (d, h, th) => say(th, '夜の館の絵本。1時間に1度、だれかが、どこかの灯りにさわる。') + wrap('nightjj', `<div class="ntjj" data-p="${d.p.join()}" data-t="${d.t}" data-i="0"><i>${clk(d.t)}</i><div class="hsjj">${d.g.map((c, i) => `<b class="${d.p[0][i] === '1' ? 'on' : ''}">${h.esc(c)}</b>`).join('')}</div><u>${d.p.map((_, i) => `<s class="${i ? '' : 'on'}"></s>`).join('')}</u></div>`, btn('cs_ntjj', 'data-k="0"', '◀ 前') + ' ' + btn('cs_ntjj', 'data-k="1"', '次 ▶')) });
const clk = t => `${String.fromCodePoint(0x1F550 + (t + 11) % 12)} ${t}時`;
ON.nightjj = (b, v) => { const e = b.querySelector('.ntjj'), p = e.dataset.p.split(','), i = clamp(+e.dataset.i + (v ? 1 : -1), 0, p.length - 1); e.dataset.i = i; e.querySelector('i').textContent = clk(+e.dataset.t + i); e.querySelectorAll('.hsjj b').forEach((x, k) => x.classList.toggle('on', p[i][k] === '1')); e.querySelectorAll('s').forEach((x, k) => x.classList.toggle('on', k === i)); };
TOYS.cs_ntjj = el => ON.nightjj(el.closest('.cs-sens'), +el.dataset.k);

// ==== 伏せて起こす：ガラスの机。表の絵と重なり、裏の字を合わせる ====
const CW = 54, CH = 70, GW = 296, GH = 232;
def('layjj', 'face', {
  gen(a, R, { K }) { const c = [...a], n = c.length + (c.length > 5 ? 2 : 3); for (let t = 0; t < 200; t++) { const at = [[R.int(CW / 2 + 4, GW - CW / 2 - 4), R.int(CH / 2 + 4, GH - CH / 2 - 4)]]; while (at.length < n) { const [x, y] = at[at.length - 1], o = [[34, 48], [34, -48], [-34, 48], [-34, -48], [6, 50], [-6, 50], [6, -50], [-6, -50]].map(([i, j]) => [x + i, y + j]).filter(([i, j]) => i >= CW / 2 + 4 && j >= CH / 2 + 4 && i <= GW - CW / 2 - 4 && j <= GH - CH / 2 - 4 && at.slice(0, -1).every(q => Math.abs(q[0] - i) > CW + 3 || Math.abs(q[1] - j) > CH + 3)); if (!o.length) break; at.push(R.pick(o)); }
    if (at.length < n) continue; const f = R.shuffle(seq(n)).slice(0, c.length).sort((x, y) => x - y); if (f[c.length - 1] === c.length - 1 || f[0] === n - c.length) continue; const dc = fill(R, K, c, n); return { k: at.map((p, i) => ({ x: p[0], y: p[1], f: f.includes(i) ? 1 : 0, c: f.includes(i) ? c[f.indexOf(i)] : dc[i] })) }; } return null; },
  // k は、下から上へ重なる順
  solve: d => [d.k.filter(x => x.f).map(x => x.c).join('')], near: d => rev(d.k.filter(x => x.f).map(x => x.c).join(''), 'それでは、あとから置いた札が先になる。'),
  hints: (d, a) => ['先に置いた札の上に、次の札がのる。机は、ガラス。裏からも見える。', `表では、札の絵と、重なりの順が見える。先に置いた札は、下になっている。いちばん先に置いた🌸の裏は「${d.k.find(x => x.f).c}」。裏から見ると、左右が入れかわる。🌸の札の字を、置いた順に読む。`, head(a)],
  view: (d, h, th) => { const n = d.k.length, face = bk => `<div class="lfjj ${bk ? 'bkjj' : ''}">${d.k.map((x, i) => [x, i]).sort((p, q) => p[0].x - q[0].x).map(([x, i]) => `<b class="${bk ? '' : x.f ? 'fwjj' : 'wvcjj'}" style="left:${(bk ? GW - x.x : x.x) - CW / 2}px;top:${x.y - CH / 2}px;z-index:${bk ? n - i : i + 1}">${bk ? h.esc(x.c) : x.f ? '🌸' : '🌊'}</b>`).join('')}</div>`; return say(th, 'ガラスの机に、1枚ずつ置いた札。🌸の札が、名前になる。') + wrap('layjj', `<div class="lyjj">${face(0)}${face(1)}</div>`, btn('cs_hand', '', '🔄 裏')); } });
ON.layjj = b => { const t = Date.now(); if (t - (b._t || 0) < 500) return; b._t = t; b.classList.toggle('on'); };

// ==== 端末ごと回す：金庫のダイヤル。右、左、右と回すたびに、かんぬきが1本ずつ落ちる ====
LAB.rotjj = '📱 回す'; GRP.rotjj = 't'; NEED.add('rotjj');
DRIVE.rotjj = b => { const s = /iP(hone|ad|od)|Mac/.test(navigator.userAgent) ? -1 : 1; b._l = null; return DRIVE.mot(b, a => { if (Math.hypot(a.x, a.y) < 4) return; emit(b, 180 - Math.atan2(-a.x * s, -a.y * s) * 180 / Math.PI); }); };
def('safejj', 'rotjj', { look: '丸い盤',
  gen(a, R, { K }) { const c = [...a]; const u = [...new Set(c)], at = R.shuffle(seq(11).map(i => i + 1)).slice(0, u.length), dc = fill(R, K, [...c, ...'へくしつりいこ'], 12); let p = 0; return { g: seq(12).map(i => (at.includes(i) ? u[at.indexOf(i)] : dc[i])), s: c.map((x, i) => { const q = at[u.indexOf(x)], n = (i % 2 ? mod(q - p, 12) : mod(p - q, 12)) || 12; p = q; return i % 2 ? -n : n; }) }; }, // ＋は右まわり。ダイヤルが右へ回ると、▼の下には、左どなりの字が来る
  solve: d => { let p = 0; return [d.s.map(n => d.g[p = mod(p - n, 12)]).join('')]; },
  hints: (d, a) => ['かんぬきは、正しい向きに回して、正しい所に来たときだけ落ちる。同じ向きに回し続けても、2本目は落ちない。', `まず右へ回すと、「${d.g[mod(-d.s[0], 12)]}」で1本目が落ちる。落ちたら、逆へ回す。それを、最後のかんぬきまで。かんぬきが落ちたときの、▼の下の字を順に読む。`, head(a)],
  view: (d, h, th) => { let p = 0; const t = d.s.map(n => (p = mod(p - n, 12))), L = t.length; return say(th, 'かんぬきのならぶ、金庫のダイヤル。') + wrap('safejj', `<div class="sfjj" data-t="${t.join()}" data-p="0" data-k="0" data-r="0"><p>${t.map(() => '<i></i>').join('')}</p><svg class="cs-svg" viewBox="-106 -116 212 222" width="212" height="222" role="img" aria-label="金庫のダイヤル"><circle r="104" fill="#59636b"/><g class="dljj"><circle r="98" fill="#d7dcdf" stroke="#343c42" stroke-width="3"/>${d.g.map((c, i) => `<g transform="rotate(${i * 30})"><path d="M0 -98V-90" stroke="#343c42" stroke-width="3"/><text y="-66" text-anchor="middle">${h.esc(c)}</text></g>`).join('')}<circle r="44" fill="#8c979e" stroke="#343c42" stroke-width="3"/><path d="M0 -38V-14" stroke="#343c42" stroke-width="8" stroke-linecap="round"/></g><path d="M0 -94l-11 -20h22z" fill="#d0402b"/></svg></div>`, btn('cs_sfjj', 'data-k="-1"', '↺ 左', '左へ回す') + ' ' + btn('cs_sfjj', 'data-k="1"', '右 ↻', '右へ回す') + ' ' + btn('cs_sfjj', 'data-k="0"', '⏮ はじめ')); } });
const dial = (b, dir) => { const e = b.querySelector('.sfjj'), t = e.dataset.t.split(',').map(Number), r = +e.dataset.r + dir, p = mod(+e.dataset.p - dir, 12), k = +e.dataset.k, hit = k < t.length && dir === (k % 2 ? -1 : 1) && p === t[k]; e.dataset.r = r; e.dataset.p = p; e.querySelector('.dljj').style.transform = `rotate(${r * 30}deg)`; if (hit) { e.dataset.k = k + 1; e.querySelectorAll('p i')[k].classList.add('on'); if (navigator.vibrate) navigator.vibrate(40); const v = e.querySelector('svg'); if (v.animate) v.animate([{ transform: 'none' }, { transform: 'translateY(4px)' }, { transform: 'none' }], 180); } return hit; };
// 30度ごとに1目もり。かんぬきが落ちたら、そこで少し止まる
ON.safejj = (b, v) => { const l = b._l; b._l = v; if (l == null || Date.now() < (b._h || 0)) { b._c = 0; return; } b._c = (b._c || 0) + mod(v - l + 180, 360) - 180; while (Math.abs(b._c) >= 30) { const s = Math.sign(b._c); b._c -= s * 30; if (dial(b, s)) { b._c = 0; b._h = Date.now() + 900; } } };
TOYS.cs_sfjj = el => { const b = el.closest('.cs-sens'), k = +el.dataset.k, e = b.querySelector('.sfjj'); if (k) { dial(b, k); return; } e.dataset.p = e.dataset.k = 0; e.dataset.r = Math.round(e.dataset.r / 12) * 12; e.querySelector('.dljj').style.transform = `rotate(${e.dataset.r * 30}deg)`; e.querySelectorAll('p i').forEach(x => x.classList.remove('on')); };

// ==== 左右に倒す：見る向きで、前と後に変わる写真。帽子の客から始まる、席のゆずり合い ====
const ANI = [...'🐶🐱🐰🦊🐻🐼🐨🦁🐮🐷🐸🐵🐔🐧🐘🦉'];
def('seatjj', 'sway', { look: 'マス目',
  gen(a, R, { K }) { const c = [...a], L = c.length, o = R.shuffle(seq(16)), at = o.slice(0, L), ex = o.slice(L, L + (L > 4 ? 2 : 4)), A = R.shuffle(ANI), x = A.slice(), y = A.slice(); y[at[0]] = '🤠'; at.slice(1).forEach((p, i) => { y[p] = x[at[i]]; }); for (let i = 0; i < ex.length; i += 2) { y[ex[i]] = x[ex[i + 1]]; y[ex[i + 1]] = x[ex[i]]; } const dc = fill(R, K, c, 16); return { g: seq(16).map(i => (at.includes(i) ? c[at.indexOf(i)] : dc[i])), x, y }; },
  solve: d => { let p = d.y.indexOf('🤠'), o = ''; while (p >= 0 && o.length < 9) { o += d.g[p]; p = d.y.indexOf(d.x[p]); } return [o]; },
  near: d => { let p = d.y.indexOf('🤠'), o = ''; while (p >= 0 && o.length < 9) { o += d.g[p]; p = d.y.indexOf(d.x[p]); } return rev(o, '話が、あとから前へ進んでいる。'); },
  hints: (d, a) => { const p = d.y.indexOf('🤠'); return ['🤠のすわった席には、前の写真で、だれかがすわっていた。', `後の写真で、🤠は「${d.g[p]}」の席にいる。そこにいた${d.x[p]}は、後の写真ではどの席か。その席に前いたのは、だれか。席のなくなった動物まで追って、席の字を順に読む。2匹で入れかわっただけの席は、関係がない。`, head(a)]; },
  view: (d, h, th) => say(th, '満席の待合室の写真。🤠が来て、席をゆずり、ゆずられ、ひとりが帰った。') + wrap('seatjj', `<div class="stjj"><i>前</i>${d.g.map((c, i) => `<b><span class="x">${d.x[i]}</span><span class="y">${d.y[i]}</span>${h.esc(c)}</b>`).join('')}</div>`, btn('cs_stjj', 'data-k="0" aria-pressed="true"', '◀ 前') + ' ' + btn('cs_stjj', 'data-k="1" aria-pressed="false"', '後 ▶')) });
ON.seatjj = (b, v) => { b.classList.toggle('on', !!v); b.querySelector('.stjj>i').textContent = v ? '後' : '前'; b.querySelectorAll('[data-toy="cs_stjj"]').forEach(x => x.setAttribute('aria-pressed', String(!!v === (x.dataset.k === '1')))); };
TOYS.cs_stjj = el => ON.seatjj(el.closest('.cs-sens'), +el.dataset.k);

// safejj は、mech11.js の safekk と解き方が同じ（右・左・右と回して手ごたえで止める）ので、本編には出さない
addAny(`echojj|霧の窓|霧の窓|霧の立ちこめた窓。船は、近い島から順にまわる。|窓の外は、深い霧。せきばらいをすると、少しおくれて、せきが返ってきた。|4
wirejj|針金の置き物|針金の置き物|台にのった、針金の置き物。台ごとに、足あと。|針金の置き物がある。通りすぎるとき、一瞬、ちがう形に見えた。|3
mapjj|散歩道の見取り図|見取り図と見晴らし窓|見晴らし窓と、散歩道の見取り図。|ぐるりと見わたせる窓がある。遠くに、塔がひとつ。手もとには、見取り図。|5
waterjj|字の水そう|字の水そう|字の書かれた水そう。赤いしるしは、「水はここまで」。|水そうが置いてある。床がゆれると、水面だけが、まっすぐのままだった。|4
depthjj|のぞき箱|のぞき箱|のぞき箱。手前から奥へ、順につるした札。かべの絵の札も、まざっている。|のぞき箱がある。顔を動かすと、中の札が、ばらばらに動いた気がした。|4
innerjj|深い箱|深い箱|深い箱。内がわのかべは、見えない。|深い箱が、口をあけている。底のほかにも、何か描いてあるらしい。|5
hourjj|砂時計の台|砂時計の台|寝かせた台に、砂時計。早く終わる物から、札を溝へならべる。|砂時計をのせた台が、寝かせてある。起こすと、砂が動きはじめる。|3
nightjj|夜の館の絵本|夜の館の絵本|夜の館の絵本。1時間に1度、だれかが、どこかの灯りにさわる。|絵本が、開いてある。どのページも、同じ館の絵に見える。|3
layjj|ガラスの机|ガラスの机|ガラスの机に、1枚ずつ置いた札。🌸の札が、名前になる。|ガラスの机に、札が重ねてある。床にも、札の影が落ちている。|5
seatjj|待合室の写真|待合室の写真|満席の待合室の写真。🤠が来て、席をゆずり、ゆずられ、ひとりが帰った。|写真が掛けてある。見る向きで、前と後に変わるらしい。|5`);
