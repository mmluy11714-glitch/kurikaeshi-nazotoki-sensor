// 端末の機能を使うしかけ18種と、指だけのしかけ4種（2026-12-24）。元のアイデアは「謎解き仕掛けアイデア集」
// sense：shake 振る／blow 息／dark 手で覆う／color 色を映す／compass 向き／level 傾き … 設定「カメラ・マイク・振る」がオンのときだけ出す（upper.js）
//        away 画面を離れる／offline 圏外 … いつでも出す
// どれも、👆（指で）でも同じ結果になる。カメラとマイクは、その場で明るさ・色・音の大きさを見るだけで、記録も送信もしない
import { TOYS } from '../ui/toy.js';
import { MECH, PIC, head } from './mech.js';
import { ST } from './mech6.js';
const len = (a, b) => (w, { K }) => K.ok(w) && [...w].length >= a && [...w].length <= b;
const fill = (R, K, ban, n) => R.shuffle(K.G.slice(0, 45).filter(c => !ban.includes(c))).slice(0, n);
const say = (th, t) => `<p class="cs-say">${th.ask || t}</p>`;
const seq = n => [...Array(n).keys()], okST = (a, b) => (w, c) => len(a, b)(w, c) && [...w].every(x => ST[x]);
const path = s => s.replace('/', '|').split('|').map(p => { const n = p.trim().split(/\s+/); let o = 'M'; n.forEach((v, i) => { o += (i ? (i % 2 ? ' ' : 'L') : '') + v; }); return o; }).join('');
export const LAB = { shake: '📳 振る', blow: '🎤 マイク', dark: '🤳 カメラ', color: '📷 カメラ', compass: '🧭 向き', level: '📱 傾き', face: '📱 伏せる', sway: '📱 傾き', still: '🤫 じっと', plumb: '📱 回す', clap: '🎤 マイク' };
const COL = { 赤: '#d8432f', 黄: '#f0bf2c', 緑: '#3f9c50', 青: '#3472c4' };
const wrap = (id, body, bar = '') => { const s = MECH[id].sense; return `<div class="cs-sens s-${id}" data-id="${id}" data-drv="${s}">${body}<p class="cs-c cs-sb">${LAB[s] ? `<button type="button" class="cs-btn" data-toy="cs_sense" aria-pressed="false">${LAB[s]}</button> ` : ''}${bar || `<button type="button" class="cs-btn" data-toy="cs_hand">${{ away: '👁 目を閉じる', offline: '📶 電波', land: '🔄 横向き', back: '⬅ 戻る', title: '🗂 タブ', shift: '🌑 Shift', charge: '🔌 充電' }[s] || '👆 指で'}</button>`}</p></div>`; };
// n マスの盤に、答えの字を散らす。inOrder なら上の段の左から順、そうでなければ順番は at の並び
const board = (ans, R, K, n, inOrder) => { const a = [...ans], at = R.shuffle(seq(n)).slice(0, a.length); if (inOrder) at.sort((x, y) => x - y); const dc = fill(R, K, a, n - a.length); let k = 0; const g = seq(n).map(i => (at.includes(i) ? a[at.indexOf(i)] : dc[k++])); return { g, at }; };
const read = d => [d.at.map(i => d.g[i]).join('')], grid = (d, h, f = () => '', n = 4) => `<div class="cs-g7" style="--n:${n}">${d.g.map((c, i) => `<b${f(i).startsWith(' ') ? f(i) : ''}>${h.esc(c)}${f(i).startsWith(' ') ? '' : f(i)}</b>`).join('')}</div>`;
export const def = (id, sense, o) => { if (MECH[id]) throw new Error('同じ名前の謎がある：' + id); MECH[id] = { id, sense, ok: len(3, 6), solve: read, ...o }; };
export const ON = {}; // しかけごとの、機能が働いたときの動き：ON[id](box, 値)
const later = (box, k, f, ms) => { clearTimeout(box[k]); box[k] = setTimeout(f, ms); };

export { len, fill, say, seq, okST, path, wrap, board, read, grid, later, COL };

// ==== 振る ====
def('nails', 'shake', { gen: (a, R, { K }) => board(a, R, K, 16, true),
  hints: (d, a) => ['字の札は、どれも板に留まっているように見える。留め方は、同じだろうか。', 'くぎの頭は同じでも、板まで届いていない札がある。揺らすと、その札は落ちる。残った字を、上の段の左から読む。', head(a)],
  view: (d, h, th) => say(th, '字の札をならべた、古い板。') + wrap('nails', grid(d, h, i => (d.at.includes(i) ? ' class="nl"' : ' class="ls"'))) });
ON.nails = b => b.classList.add('on');
const size = k => 58 - k * 7, top = a => a.reduce((s, k) => s + size(k), 6);
def('jar', 'shake', { gen(a, R) { const c = [...a], z = R.shuffle(seq(c.length)); if (z.every((x, i) => x === i)) z.reverse(); return { c, z }; }, solve: d => [d.c.join('')],
  hints: (d, a) => ['びんの中の玉は、大きさがちがう。揺らすと、どうなるだろう。', '揺らすと、小さい玉はすき間から下へ、大きい玉は上へ集まる。上から順、つまり大きい順に読む。', head(a)],
  view: (d, h, th) => say(th, '字の玉がつまった、びん。') + wrap('jar', `<div class="jr">${d.z.map(k => `<b style="--s:${size(k)}px;--p:${top(d.z.slice(0, d.z.indexOf(k)))}px;--q:${top(seq(k))}px">${h.esc(d.c[k])}</b>`).join('')}</div>`) });
ON.jar = b => b.classList.add('on');
def('globe', 'shake', { gen: (a, R, { K }) => board(a, R, K, 16, true),
  hints: (d, a) => ['雪がつもって、地面が見えない。雪が下にたまっているのは、しばらくさわっていないから。', '揺らすと、雪が舞い上がって、地面が見える。灯りのともった家の字を、上の段の左から読む。', head(a)],
  view: (d, h, th) => say(th, '雪のつもった、スノードーム。') + wrap('globe', `<div class="gl7">${grid(d, h, i => (d.at.includes(i) ? ' class="hs"' : ''))}<i class="sn"></i>${seq(26).map(i => `<u style="--x:${(i * 37) % 100}%;--y:${(i * 53) % 90}%;--d:${(i % 7) * 0.13}s"></u>`).join('')}</div>`) });
ON.globe = b => { b.classList.remove('on'); void b.offsetWidth; b.classList.add('on'); later(b, '_t', () => b.classList.remove('on'), 6500); };
def('rattle', 'shake', { ok: len(3, 5),
  gen(a, R, ctx) { const it = []; for (const c of a) { const ws = R.shuffle(ctx.dict.list.map(e => e.kana)).filter(w => { const L = [...w]; return ctx.K.ok(w) && L.length >= 3 && L.length <= 5 && w !== a && L.includes(c) && L.indexOf(c) === L.lastIndexOf(c) && L.indexOf(c) < 4 && !it.some(x => x.w === w); }); if (!ws.length) return null; it.push({ w: ws[0], k: [...ws[0]].indexOf(c) + 1 }); } return new Set(it.map(x => x.k)).size < 2 ? null : { it }; },
  solve: d => [d.it.map(x => [...x.w][x.k - 1]).join('')],
  hints: (d, a) => ['箱は、開かない。中に入っている物の数なら、開けなくても分かる。', '揺らすと、箱が順に、コトコトと鳴る。鳴った回数は、名札の何文字目を読むかを表している。', head(a)],
  view: (d, h, th) => say(th, '名札のついた、開かない箱。') + wrap('rattle', `<div class="rt">${d.it.map(x => `<span data-n="${x.k}"><i>📦</i><b>${h.esc(x.w)}</b><small></small></span>`).join('')}</div>`) });
ON.rattle = b => { if (b._busy) return; b._busy = true; let t = 200; const all = [...b.querySelectorAll('.rt span')]; all.forEach(e => { e.querySelector('small').textContent = ''; }); all.forEach(e => { for (let i = 0; i < +e.dataset.n; i++) { setTimeout(() => { e.querySelector('small').textContent += 'コト '; if (e.animate) e.animate([{ transform: 'none' }, { transform: 'translateY(-9px) rotate(4deg)' }, { transform: 'none' }], 220); }, t); t += 330; } t += 260; }); setTimeout(() => { b._busy = false; }, t); };

// ==== 息を吹く ====
def('sand', 'blow', { gen: (a, R, { K }) => board(a, R, K, 16, true),
  hints: (d, a) => ['砂は、とても軽い。手を使わなくても、どかせそうだ。', '息を吹くと、砂が飛ぶ。下から出てきた、丸で囲まれた字を、上の段の左から読む。', head(a)],
  view: (d, h, th) => say(th, '砂をかぶった、石の板。') + wrap('sand', `<div class="sd">${grid(d, h, i => (d.at.includes(i) ? ' class="rg"' : ''))}<div class="sc7">${seq(16).map(i => `<i style="--k:${(i * 7) % 5}"></i>`).join('')}</div></div>`) });
ON.sand = b => { const c = [...b.querySelectorAll('.sc7 i:not(.go)')], n = 4; c.sort((x, y) => getComputedStyle(x).getPropertyValue('--k') - getComputedStyle(y).getPropertyValue('--k')).slice(0, n).forEach(e => e.classList.add('go')); };
def('fog', 'blow', { ok: okST(3, 6), gen: a => ({ c: [...a] }), solve: d => [d.c.join('')],
  hints: (d, a) => ['ガラスは、きれいに見える。けれど、だれかの指がふれたあとは、見えないだけで残っている。', '息を吹きかけて、ガラスをくもらせる。指で書いた字だけが、くもらずに浮かぶ。', head(a)],
  view: (d, h, th) => { const L = d.c.length, p = Math.min(56, 300 / L), W = L * p + 24, H = 130, k = p * 0.66 / 10; return say(th, '冷たい、窓ガラス。') + wrap('fog', `<svg class="cs-svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="窓ガラス"><rect width="${W}" height="${H}" rx="4" fill="#4d6d86"/><path d="M0 ${H * 0.75}L${W * 0.3} ${H * 0.5}L${W * 0.55} ${H * 0.7}L${W * 0.8} ${H * 0.45}L${W} ${H * 0.68}V${H}H0z" fill="#38556a"/><g class="fg"><rect width="${W}" height="${H}" fill="#e6eef0" opacity=".9"/>${d.c.map((c, i) => `<path transform="translate(${12 + i * p + p * 0.17} ${(H - 12 * k) / 2}) scale(${k})" d="${path(ST[c])}" fill="none" stroke="#3f5f77" stroke-width="${(5 / k).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}</g><rect x="2" y="2" width="${W - 4}" height="${H - 4}" fill="none" stroke="#6d4a2c" stroke-width="5"/></svg>`); } });
ON.fog = b => { b.classList.add('on'); later(b, '_t', () => b.classList.remove('on'), 5000); };
def('candle', 'blow', { gen: (a, R, { K }) => board(a, R, K, 10, true),
  hints: (d, a) => ['ろうそくは、どれも同じように燃えている。消してみたら、ちがいが分かるかもしれない。', '息を吹くと、火が消える。ところが、しばらくすると、また火のつくろうそくがある。火のもどった所の字を、上の段の左から読む。', head(a)],
  view: (d, h, th) => say(th, '火のついた、10本のろうそく。') + wrap('candle', `<div class="cd">${d.g.map((c, i) => `<span class="${d.at.includes(i) ? 'bk' : ''}"><i></i><b>${h.esc(c)}</b></span>`).join('')}</div>`) });
ON.candle = b => { b.classList.remove('bak7'); b.classList.add('on'); later(b, '_t', () => b.classList.add('bak7'), 1500); };

// ==== 手で覆う（夜になる） ====
def('glow', 'dark', { gen: (a, R, { K }) => board(a, R, K, 16, true),
  hints: (d, a) => ['明るい所では、どの字も同じ。この板は、昼に見る物ではないらしい。', 'カメラを手で覆うと、夜になる。暗い中で光る字を、上の段の左から読む。', head(a)],
  view: (d, h, th) => say(th, '昼の光の中の、字の板。') + wrap('glow', grid(d, h, i => (d.at.includes(i) ? ' class="lm"' : ''))) });
def('eyes', 'dark', { ok: len(3, 5), gen: (a, R, { K }) => board(a, R, K, 12, false),
  hints: (d, a) => ['森の動物は、昼のあいだは出てこない。', 'カメラを手で覆うと、夜になる。木のかげの目を数える。目が1組の所から、2組、3組と、数の順に字を読む。', head(a)],
  view: (d, h, th) => say(th, '昼の森。木には、字の札。') + wrap('eyes', grid(d, h, i => (d.at.includes(i) ? `<i class="ey">${'<u></u>'.repeat(d.at.indexOf(i) + 1)}</i>` : ''))) });
def('sky', 'dark', { gen: (a, R, { K }) => board(a, R, K, 20, false),
  hints: (d, a) => ['昼の空にも、星はある。見えていないだけ。', 'カメラを手で覆うと、夜になって、星と線が見える。いちばん大きい星から、線のとおりに字を読む。', head(a)],
  view: (d, h, th) => { const xy = i => `${(i % 5) * 58 + 29} ${Math.floor(i / 5) * 46 + 23}`; return say(th, '昼の空に、字がうかんでいる。') + wrap('sky', `<svg class="cs-svg" viewBox="0 0 290 184" width="290" height="184" role="img" aria-label="字のうかぶ空"><rect class="bg" width="290" height="184" rx="8"/><g class="st"><path d="M${d.at.map(xy).join('L')}"/>${d.at.map((i, k) => `<circle cx="${xy(i).split(' ')[0]}" cy="${xy(i).split(' ')[1]}" r="${k ? 13 : 19}"/>`).join('')}</g>${d.g.map((c, i) => `<text x="${xy(i).split(' ')[0]}" y="${+xy(i).split(' ')[1] + 6}" text-anchor="middle">${h.esc(c)}</text>`).join('')}</svg>`); } });
ON.glow = ON.eyes = ON.sky = (b, v) => { b.classList.toggle('on', v == null ? !b.classList.contains('on') : v); };

// ==== 色を映す ====
const PAL = `<span class="pal">${Object.entries(COL).map(([n, c]) => `<button type="button" data-toy="cs_col" data-c="${n}" style="background:${c}" aria-label="${n}"></button>`).join('')}</span>`;
const gems = (id, mixed) => def(id, 'color', { ok: len(3, 6),
  gen(a, R, ctx, lv) { const N = Object.keys(COL).filter(n => !mixed || n !== '緑'), it = [...a].map(c => ({ c, n: mixed ? R.pick(['赤', '青', '黄', '赤青', '黄青', '赤黄']) : R.pick(N) })); if (new Set(it.map(x => x.n)).size < (mixed ? 3 : Math.min(3, it.length)) || (mixed && !it.some(x => x.n.length > 1))) return null; const o = mixed || lv < 3 ? seq(it.length) : R.shuffle(seq(it.length)); return { it, o }; },
  solve: d => [d.it.map(x => x.c).join('')],
  hints: (d, a) => mixed ? ['石の色は、絵の具と同じ。混ぜてできる色もある。', '赤・青・黄の物を、カメラに映す。同じ色の石が開く。紫は赤と青、緑は黄と青、だいだいは赤と黄の、両方を映すと開く。左から読む。', head(a)] : ['石は、眠っている。石と同じ色の物なら、身の回りにもありそうだ。', `石と同じ色の物を、カメラに映すと、字が出る。${d.o.some((x, i) => x !== i) ? '石の下の点が、読む順番。' : '左から順に読む。'}`, head(a)],
  view: (d, h, th) => { const MX = { 赤青: '#7d4aa8', 黄青: '#3f9c50', 赤黄: '#e8832a' }; return say(th, mixed ? '色のついた、眠る石。色は、混ざっている。' : '色のついた、眠る石。') + wrap(id, `<div class="gm">${d.o.map(i => { const x = d.it[i]; return `<span data-c="${h.esc(x.c)}" data-n="${x.n}" style="--c:${COL[x.n] || MX[x.n]}"><b></b><small>${d.o.some((v, k) => v !== k) ? '•'.repeat(i + 1) : ''}</small></span>`; }).join('')}</div><video class="cam" muted playsinline hidden></video>`, PAL); } });
gems('gems', false); gems('mixgem', true);
ON.gems = ON.mixgem = (b, v) => { if (!v) return; const got = new Set((b.dataset.got || '').split('').concat(v)); b.dataset.got = [...got].join(''); b.querySelectorAll('.gm span').forEach(e => { if ([...e.dataset.n].every(n => got.has(n))) { e.classList.add('on'); e.querySelector('b').textContent = e.dataset.c; } }); };

// ==== 向き ====
const DIR8 = ['北', '北東', '東', '南東', '南', '南西', '西', '北西'], REL = ['正面', '右ななめ前', '右', '右ななめうしろ', 'うしろ', '左ななめうしろ', '左', '左ななめ前'];
const turnG = (id, names, askT) => def(id, 'compass', { gen(a, R, { K }) { const c = [...a], u = [...new Set(c)]; if (c.some((x, i) => i && x === c[i - 1])) return null; const at = R.shuffle(seq(8)).slice(0, u.length), dc = fill(R, K, c, 8); let k = 0; return { g: seq(8).map(i => (at.includes(i) ? u[at.indexOf(i)] : dc[k++])), at: c.map(x => at[u.indexOf(x)]) }; },
  hints: (d, a) => [id === 'dirs' ? '窓の景色には、「北」のしるしが1つだけある。向きを変えると、景色も動く。' : 'メモの向きは、はじめに向いていた所から見た言い方。体の向きを変えると、景色も動く。', id === 'dirs' ? '北を向いて立つと、右が東、うしろが南、左が西。メモの順に、その方角の字を読む。' : 'はじめの景色（★）が正面。メモの1つずつを、毎回★から数えて、その向きの字を読む。', head(a)],
  view: (d, h, th) => say(th, askT) + `<p class="mm7">${d.at.map(i => `<b>${names[i]}</b>`).join('')}</p>` + wrap(id, `<div class="pv"><div class="pn7">${[...seq(8), ...seq(8), ...seq(8)].map(i => `<span><b>${h.esc(d.g[i])}</b>${i ? '' : `<i>${id === 'dirs' ? '北' : '★'}</i>`}</span>`).join('')}</div></div>`, '<button type="button" class="cs-btn" data-toy="cs_look7" data-k="-1" aria-label="左を向く">◀</button> <button type="button" class="cs-btn" data-toy="cs_look7" data-k="1" aria-label="右を向く">▶</button>') });
turnG('dirs', DIR8, '方角のメモと、まわりを見わたす窓。'); turnG('aim', REL, '向きのメモと、まわりを見わたす窓。');
ON.dirs = ON.aim = (b, v) => { b.dataset.a = v; b.querySelector('.pn7').style.transform = `translateX(${-(800 - 100 + ((v % 360) + 360) % 360 / 45 * 100)}px)`; };
TOYS.cs_look7 = el => { const b = el.closest('.cs-sens'); ON[b.dataset.id](b, Math.round((+b.dataset.a || 0) / 45) * 45 + 45 * +el.dataset.k); };

// ==== 傾き ====
def('lens', 'level', { gen(a, R, { K }) { const c = [...a], W = 6, H = 5; for (let t = 0; t < 80; t++) { const at = [R.int(0, W * H - 1)]; while (at.length < c.length) { const p = at[at.length - 1], x = p % W, y = Math.floor(p / W), o = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([i, j]) => [x + i, y + j]).filter(([i, j]) => i >= 0 && j >= 0 && i < W && j < H && !at.includes(j * W + i)); if (!o.length) break; const q = R.pick(o); at.push(q[1] * W + q[0]); } if (at.length < c.length) continue; const dc = R.shuffle(K.G.slice(0, 45).filter(x => !c.includes(x))), k = seq(W * H); return { at, g: k.map(i => (at.includes(i) ? c[at.indexOf(i)] : dc[i % dc.length])) }; } return null; },
  hints: (d, a) => ['くもった板の上を、泡がすべる。泡の下だけは、はっきり見える。', '泡を動かして、線の下の字を読む。大きい点から、線のとおりに。', head(a)],
  view: (d, h, th) => { const xy = i => `${(i % 6) * 48 + 24} ${Math.floor(i / 6) * 42 + 21}`, tx = d.g.map((c, i) => `<text x="${xy(i).split(' ')[0]}" y="${+xy(i).split(' ')[1] + 7}" text-anchor="middle">${h.esc(c)}</text>`).join(''); return say(th, 'くもった板の上に、泡がひとつ。') + wrap('lens', `<div class="ln7"><svg class="bl" viewBox="0 0 288 210" aria-hidden="true">${tx}</svg><svg class="cl" viewBox="0 0 288 210" role="img" aria-label="くもった板"><rect width="288" height="210" fill="#f5fbf4"/>${tx}</svg><svg class="wy" viewBox="0 0 288 210" aria-hidden="true"><path d="M${d.at.map(xy).join('L')}"/><circle cx="${xy(d.at[0]).split(' ')[0]}" cy="${xy(d.at[0]).split(' ')[1]}" r="7"/></svg><i class="bb"></i></div>`, ' '); } });
ON.lens = (b, v) => { const l = b.querySelector('.ln7'); l.style.setProperty('--x', `${v[0] * 100}%`); l.style.setProperty('--y', `${v[1] * 100}%`); };

// ==== 画面を離れる ====
def('vanish', 'away', { gen(a, R) { const c = [...a], used = new Set(), at = []; for (const x of c) { const p = R.shuffle(PIC.filter(([w]) => [...w][0] === x && !used.has(w)))[0]; if (!p) return null; used.add(p[0]); at.push(p); } const ex = R.shuffle(PIC.filter(([w]) => !used.has(w))).slice(0, 12 - c.length), pos = R.shuffle(seq(12)).slice(0, c.length).sort((x, y) => x - y); let k = 0, j = 0; return { it: seq(12).map(i => (pos.includes(i) ? at[j++] : ex[k++])), pos }; },
  solve: d => [d.pos.map(i => [...d.it[i][0]][0]).join('')],
  hints: (d, a) => ['見ているあいだは、何も起きない。見ていないあいだは、どうだろう。', '別の画面に切り替えて、もどってくると、棚の物がいくつか消えている。消えた物の、名前の頭の字を、上の段の左から読む。', head(a)],
  view: (d, h, th) => say(th, '静かな棚。だれかが、すきを見ている。') + wrap('vanish', `<div class="vn">${d.it.map(([w, e], i) => `<span class="${d.pos.includes(i) ? 'gn' : ''}">${e}<small>${seq([...w].length).map(k => `<i${k ? '' : ' class="on"'}></i>`).join('')}</small></span>`).join('')}</div>`) });
ON.vanish = b => b.classList.toggle('on');
def('daruma', 'away', { gen(a, R, { K }) { const c = [...a]; if (c.some((x, i) => i && x === c[i - 1])) return null; const u = [...new Set(c)], b = board(u.join(''), R, K, 12, false); return { g: b.g, at: c.map(x => b.at[u.indexOf(x)]) }; },
  hints: (d, a) => ['人形は、見られているあいだは動かない。', '別の画面に切り替えて、もどるたびに、人形が次の字へ動いている。戸口へ帰るまで、立った所の字を順に読む。', head(a)],
  view: (d, h, th) => say(th, '戸口に、人形がひとつ。床には、字。') + wrap('daruma', `<div class="dm" data-at="${d.at.join()}" data-i="-1">${grid(d, h)}<i class="dr7">🚪</i><i class="dl7">🧸</i></div>`) });
ON.daruma = b => { const m = b.querySelector('.dm'), at = m.dataset.at.split(',').map(Number), i = +m.dataset.i + 1, e = m.querySelector('.dl7'); if (i >= at.length) { m.dataset.i = -1; e.style.left = e.style.top = ''; return; } m.dataset.i = i; const c = m.querySelectorAll('.cs-g7 b')[at[i]]; e.style.left = `${c.offsetLeft + c.offsetWidth - 33}px`; e.style.top = `${c.offsetTop + 8}px`; };

// ==== 圏外 ====
def('radio', 'offline', { gen(a, R, { K }) { const c = [...a], n = c.length + R.int(6, 9), b = board(a, R, K, n, true); return b; },
  hints: (d, a) => ['字の列には、よそから飛びこんだ電波がまざっている。電波が、届かなくなれば。', '端末を機内モードにすると、まざった字が消える。残った字を、左から読む。', head(a)],
  view: (d, h, th) => say(th, '電波のまざった、古い無線機。') + wrap('radio', `<div class="rd">${d.g.map((c, i) => `<b class="${d.at.includes(i) ? '' : 'nz'}">${h.esc(c)}</b>`).join('')}</div>`) });
ON.radio = (b, v) => { b.classList.toggle('on', v == null ? !b.classList.contains('on') : v); };

// ==== 指だけ：同心円・巻き取り・輪ゴム・じゃばら ====
def('rings', '', { ok: len(3, 5), gen(a, R, { K }) { const c = [...a], n = c.length, r0 = c.map(() => R.int(1, 7)), pat = R.int(2, 6), rg = c.map(x => { const o = fill(R, K, c, 7); return [x, ...o]; }); return { rg, r0, pat }; },
  // rg[i][0] が、模様のそろったとき▼の下に来る字。模様は、輪にも枠にも描いてある
  solve: d => [d.rg.map(r => r[0]).join('')],
  hints: (d, a) => ['輪には、赤い線が切れ切れに描いてある。もとは、1本だったらしい。', '輪を押して回し、赤い線を、枠の赤い線までまっすぐにつなげる。そのとき▼の下に並ぶ字を、外から内へ読む。', head(a)],
  view: (d, h, th) => { const n = d.rg.length, S = 300, c = S / 2, w = 22, r = i => 122 - i * w; return say(th, '何重もの輪。赤い線が、切れている。') + `<svg class="cs-svg cs-up cs-rings" viewBox="0 0 ${S} ${S}" width="${S}" height="${S}" role="img" aria-label="字の書かれた、重なる輪"><circle cx="${c}" cy="${c}" r="146" fill="#7a5330"/><path d="M${c} 17l-7 -13h14z" fill="#ffd98a"/><path transform="rotate(${d.pat * 45 + 22.5} ${c} ${c})" d="M${c} 5V17" stroke="#ff6a4d" stroke-width="7"/>${d.rg.map((g, i) => `<g data-toy="cs_ring" data-r="${d.r0[i]}" style="transform:rotate(${d.r0[i] * 45}deg)"><circle cx="${c}" cy="${c}" r="${r(i) + w / 2}" fill="${i % 2 ? '#ecd6a4' : '#f6e8c4'}" stroke="#7a5330"/><path transform="rotate(${d.pat * 45 + 22.5} ${c} ${c})" d="M${c} ${c - r(i) - w / 2 + 1}V${c - r(i) + w / 2 - 1}" stroke="#d0402b" stroke-width="4"/>${g.map((x, k) => `<text transform="rotate(${k * 45} ${c} ${c})" x="${c}" y="${c - r(i) + 6}" text-anchor="middle" font-size="16" font-weight="700" fill="#33220e">${h.esc(x)}</text>`).join('')}</g>`).join('')}<circle cx="${c}" cy="${c}" r="${r(n - 1) - w / 2}" fill="#7a5330"/></svg>`; } });
TOYS.cs_ring = el => { const r = +el.dataset.r + 1; el.dataset.r = r; el.style.transform = `rotate(${r * 45}deg)`; };
def('reel', '', { gen(a, R, ctx) { const f = R.shuffle(ctx.dict.list.map(e => e.kana)).find(w => ctx.K.ok(w) && [...w].length === [...a].length && w !== a); return f ? { f, a, gap: R.int(8, 12) } : null; }, solve: d => [d.a], near: d => [d.f, 'まだ、つづきがありそうだ。'],
  hints: (d, a) => ['ひもは、まだ巻ける。白い所が出てきたら、そこで終わりなのだろうか。', '白い所が続いても、ハンドルを回し続ける。ひもの本当の終わりに、もうひとつ言葉がある。', head(a)],
  view: (d, h, th) => { const t = `${d.f}${'　'.repeat(d.gap)}${d.a}`; return say(th, 'ひもの終わりに、名前があるという。') + `<div class="cs-reel" data-t="${h.esc(t)}" data-i="0"><button type="button" data-toy="cs_reel" aria-label="ハンドル"><i></i></button><div class="tp">${seq(6).map(() => '<b></b>').join('')}</div></div>`; } });
TOYS.cs_reel = el => { const b = el.closest('.cs-reel'), t = [...b.dataset.t], i = +b.dataset.i + 1, end = i > t.length; if (end) { el.animate && el.animate([{ rotate: '0deg' }, { rotate: '12deg' }, { rotate: '0deg' }], 160); return; } b.dataset.i = i; el.style.setProperty('--r', `${i * 60}deg`); b.querySelectorAll('.tp b').forEach((e, k) => { e.textContent = t[i - 6 + k] || ''; }); };
def('gum', '', { ok: okST(3, 6), gen: a => ({ c: [...a] }), solve: d => [d.c.join('')],
  hints: (d, a) => ['ただの、しま模様に見える。けれど、しまの長さは、そろっていない。', 'ゴムを横に引きのばすと、細くつぶれていた線が、カタカナになる。', head(a)],
  view: (d, h, th) => { const p = 300 / d.c.length, k = p * 0.72 / 10; return say(th, 'しま模様の、ゴムひも。') + `<div class="cs-gum" style="--v:.05"><svg class="cs-svg" viewBox="0 0 316 84" width="316" height="84" role="img" aria-label="しま模様のゴムひも"><g class="g7"><rect x="-158" y="8" width="316" height="68" fill="#efc07a"/>${d.c.map((c, i) => `<path transform="translate(${(-150 + i * p + p * 0.14).toFixed(1)} 16) scale(${k.toFixed(3)} 4.3)" d="${path(ST[c])}" fill="none" stroke="#5a2f16" stroke-width="1.3" vector-effect="none"/>`).join('')}</g></svg><input type="range" data-toyin="cs_gum" min="5" max="100" value="5" aria-label="ゴムをのばす"></div>`; } });
TOYS.cs_gum = el => { el.closest('.cs-gum').style.setProperty('--v', el.value / 100); };
def('pleat', '', { gen(a, R, ctx) { const n = [...a].length, f = R.shuffle(ctx.dict.list.map(e => e.kana)).find(w => ctx.K.ok(w) && [...w].length === n && w !== a); return f ? { a: [...a], f: [...f], s: R.int(0, 1) } : null; }, solve: d => [d.a.join('')], near: d => [d.f.join(''), 'それは、反対側から見た言葉らしい。'],
  hints: (d, a) => ['紙は、じゃばらに折ってある。まっすぐ見ると、2つの言葉がまざって見える。', '人の立っている側から見ると、折り目の片側の面だけが見える。その面の字を、左から読む。', head(a)],
  view: (d, h, th) => say(th, 'じゃばらの看板と、それを見ている人。') + `<div class="cs-pleat" style="--v:0"><i class="${d.s ? 'r' : 'l'}">${d.s ? '👀🧍' : '🧍👀'}</i><div class="pl7">${d.a.map((c, k) => { const [x, y] = d.s ? [d.f[k], c] : [c, d.f[k]]; return `<b class="x">${h.esc(x)}</b><b class="y">${h.esc(y)}</b>`; }).join('')}</div><input type="range" data-toyin="cs_pleat" min="-100" max="100" value="0" aria-label="見る向き"></div>` });
TOYS.cs_pleat = el => { el.closest('.cs-pleat').style.setProperty('--v', el.value / 100); };

// ==== 画面の縦横：紙は端末といっしょに回る。横向きに書いた字だけが、起きる ====
def('lying', 'land', { gen(a, R, { K }) { const n = 5, b = board(a, R, K, n * n, false), v = i => (n - 1 - i % n) * n + Math.floor(i / n), at = [...b.at].sort((x, y) => v(x) - v(y)), c = [...a], g = [...b.g]; at.forEach((i, k) => { g[i] = c[k]; }); const o = R.shuffle(K.G.slice(0, 45).filter(x => !g.includes(x) && !'へくしついこ'.includes(x))); g.forEach((x, i) => { if (!at.includes(i) && 'へくしついこ'.includes(x)) g[i] = o.pop(); }); /* 回すと別の字に見える字は、まぜない */ return { g, at, q: seq(n * n).map(i => (at.includes(i) ? 1 : R.pick([0, 0, 2, 3]))) }; },
  hints: (d, a) => ['字の向きが、ばらばら。書いた人は、紙をどう置いていたのだろう。', '端末を横に倒すと、紙も回る。そのとき、まっすぐ起きた字だけを、上の段の左から読む。', head(a)],
  view: (d, h, th) => say(th, '向きのばらばらな字が、書かれた紙。') + wrap('lying', `<div class="ly7"><div class="cs-g7" style="--n:5">${d.g.map((c, i) => `<b><span style="transform:rotate(${d.q[i] * 90}deg)">${h.esc(c)}</span></b>`).join('')}</div></div>`) });
ON.lying = (b, v) => { b.classList.toggle('on', v == null ? !b.classList.contains('on') : v); };

// ==== ダークモード：黒い線は闇に消え、紙と同じ色の線が見える ====
def('ink', 'dark', { ok: okST(3, 6), gen: (a, R) => ({ c: [...a], s: seq(9).map(() => [R.int(4, 296), R.int(8, 92), R.int(4, 296), R.int(8, 92), R.int(4, 296), R.int(8, 92)]) }), solve: d => [d.c.join('')],
  hints: (d, a) => ['黒い線は、ただの落書き。紙と同じ色で書いた線があったら、どう見えるだろう。', 'カメラを手で覆うと、夜になる（端末をダークモードに切り替えても、夜になる）。紙が暗くなって、白い字が浮かぶ。', head(a)],
  view: (d, h, th) => { const p = 288 / d.c.length, k = Math.min(p * 0.68, 50) / 10; return say(th, '白い紙に、黒い落書き。') + wrap('ink', `<svg class="cs-svg" viewBox="0 0 300 100" width="300" height="100" role="img" aria-label="落書きのある紙"><rect class="pp7" width="300" height="100" rx="3"/><g class="k7">${d.s.map(s => `<path d="M${s[0]} ${s[1]}Q${s[2]} ${s[3]} ${s[4]} ${s[5]}"/>`).join('')}</g><g class="w7">${d.c.map((c, i) => `<path transform="translate(${(6 + i * p + (p - k * 10) / 2).toFixed(1)} ${(50 - k * 6).toFixed(1)}) scale(${k.toFixed(2)})" d="${path(ST[c])}" stroke-width="${(4.5 / k).toFixed(2)}"/>`).join('')}</g></svg>`); } });
ON.ink = (b, v) => { b.classList.toggle('on', v == null ? !b.classList.contains('on') : v); };

// ==== 時刻：いまの時刻から始まる、のぞき窓。時計の絵の時刻に合わせる ====
def('hours', '', { gen(a, R, { K }) { const c = [...a], b = board(a, R, K, 24, false); return c.some((x, i) => i && x === c[i - 1]) ? null : b; },
  hints: (d, a) => ['窓の字は、時刻で変わる。はじめに出ているのは、今の時刻の字。', '時計の絵のとおりに、時刻を合わせる。☀は昼の6時から17時、🌙は夜の18時から5時。左から順に、出た字を読む。', head(a)],
  view: (d, h, th) => { const now = new Date().getHours(); return say(th, '時計のついた、のぞき窓。') + `<p class="mm7">${d.at.map(t => `<b>${String.fromCodePoint(0x1F550 + (t + 11) % 12)}${t >= 6 && t < 18 ? '☀️' : '🌙'}</b>`).join('')}</p><div class="cs-hours${now >= 6 && now < 18 ? '' : ' nt'}" data-g="${h.esc(d.g.join(''))}"><i>${now}時</i><b>${h.esc(d.g[now])}</b><input type="range" data-toyin="cs_hours" min="0" max="23" value="${now}" aria-label="時刻"></div>`; } });
TOYS.cs_hours = el => { const b = el.closest('.cs-hours'), v = +el.value; b.classList.toggle('nt', v < 6 || v >= 18); b.querySelector('i').textContent = `${v}時`; b.querySelector('b').textContent = [...b.dataset.g][v]; };

// ==== 「戻る」：1つ前の時刻へ戻る黒板 ====
def('past', 'back', { gen(a, R) { const c = [...a], t = [R.int(8, 10)]; while (t.length <= c.length) t.push(t[t.length - 1] + R.int(1, 2)); return { c, t }; }, solve: d => [d.c.join('')], near: d => { const r = [...d.c].reverse().join(''); return r === d.c.join('') ? ['', ''] : [r, '時間が、さかさまに流れているらしい。']; },
  hints: (d, a) => ['黒板は、1字書いては消して、使われていた。消す前に、戻れたら。', '「戻る」を押すたびに、1つ前の時刻の黒板になる。見えた字を、時刻の早いほうから読む。', head(a)],
  view: (d, h, th) => { const s = [...d.c].map((c, i) => `${d.t[i]}|${c}`).concat(`${d.t[d.c.length]}|`).reverse(); return say(th, '消された黒板と、時計。') + wrap('past', `<div class="bb7" data-s="${h.esc(s.join(','))}" data-i="0"><i>${s[0].split('|')[0]}時</i><b></b><u>${s.map((_, i) => `<s class="${i ? '' : 'on'}"></s>`).reverse().join('')}</u></div>`); } });
ON.past = b => { const e = b.querySelector('.bb7'), s = e.dataset.s.split(','), i = (+e.dataset.i + 1) % s.length, [t, c] = s[i].split('|'); e.dataset.i = i; e.querySelector('i').textContent = `${t}時`; e.querySelector('b').textContent = c; const q = [...e.querySelectorAll('s')].reverse(); q.forEach((x, k) => x.classList.toggle('on', k === i)); };
// 端末の「戻る」を、黒板が開いているあいだだけ受けとる。いちばん前の時刻まで戻ったら、ふつうの「戻る」
export const pastBack = root => { const b = [...root.querySelectorAll('.cs-sens[data-drv="back"]')].find(x => x.getClientRects().length), e = b && b.querySelector('.bb7'); if (!e) return false; const t = Date.now(), end = +e.dataset.i >= e.dataset.s.split(',').length - 1; if (end && t - (b._bk || 0) > 2500) return false; b._bk = t; if (!end) ON.past(b); else if (e.animate) e.animate([{ translate: '0' }, { translate: '-6px' }, { translate: '6px' }, { translate: '0' }], 220); return true; };
export const pastOpen = root => [...root.querySelectorAll('.cs-sens[data-drv="back"]')].some(x => x.getClientRects().length);

// ==== タブの名前：離れると、題名が道順をささやく ====
def('tabtalk', 'title', { gen(a, R, ctx) { const d = MECH.lens.gen(a, R, ctx); if (!d) return null; return { ...d, m: d.at.slice(1).map((p, i) => ({ 1: '→', '-1': '←', 6: '↓', '-6': '↑' })[p - d.at[i]]).join('') }; },
  hints: (d, a) => ['声の主は、この部屋を見られているあいだは、だまっている。', '別のタブに移ると、このページのタブの名前が変わる。★から、矢印のとおりに進んで、通った字を読む。', head(a)],
  view: (d, h, th) => say(th, 'だれかが、となりの部屋で話している。') + wrap('tabtalk', `<p class="tb7" data-m="${d.m}"><span>🗂</span><b>…</b></p>${grid(d, h, i => (i === d.at[0] ? '<i class="s7">★</i>' : ''), 6)}`) });
ON.tabtalk = b => { b.classList.toggle('on'); const p = b.querySelector('.tb7'); p.querySelector('b').textContent = b.classList.contains('on') ? p.dataset.m : '…'; };

// ==== Shift：押しているあいだ、影の世界 ====
const THING = [...'🐘🐟🌲🏠✂🔑🚲🍄☂🦋🐍🦒🍌⚓🎸🐢'];
def('shade', 'shift', { gen(a, R, { K }) { const b = board(a, R, K, 12, true), e = R.shuffle(THING).slice(0, 12), o = R.shuffle(THING.filter(x => !e.includes(x))); return { ...b, e, s: e.map((x, i) => (b.at.includes(i) ? (o[b.at.indexOf(i)] || e[(i + 5) % 12]) : x)) }; },
  hints: (d, a) => ['物には、影がある。影は、いつも物と同じ形だろうか。', 'Shiftキーを押しているあいだ（または🌑で）、影だけの世界になる。物と影の形がちがう所の字を、上の段の左から読む。', head(a)],
  view: (d, h, th) => say(th, '物の並んだ棚。影は、見えない。') + wrap('shade', grid(d, h, i => `<i class="o7">${d.e[i]}</i><i class="h7">${d.s[i]}</i>`)) });
ON.shade = (b, v) => { b.classList.toggle('on', v == null ? !b.classList.contains('on') : v); };

// ==== 伏せる：板ごと裏返る。左右が入れかわる ====
def('flipdeck', 'face', { ok: len(3, 5), gen: (a, R, { K }) => board(a, R, K, 12, false),
  hints: (d, a) => ['板の裏にも、何か書いてある。端末を、机に伏せてみたら。', '伏せて起こすと、板が裏返って、点が見える。板ごと返したので、左右が入れかわっている（赤い角が目じるし）。点の数の順に、表の字を読む。', head(a)],
  view: (d, h, th) => say(th, '字の板。角に、赤いしるし。') + wrap('flipdeck', `<div class="fd7"><div class="cs-g7 f7" style="--n:4">${d.g.map(c => `<b>${h.esc(c)}</b>`).join('')}</div><div class="cs-g7 b7" style="--n:4">${seq(12).map(i => { const j = Math.floor(i / 4) * 4 + 3 - i % 4, k = d.at.indexOf(j); return `<b>${k < 0 ? '' : '●'.repeat(k + 1)}</b>`; }).join('')}</div></div>`) });
ON.flipdeck = b => { b.classList.toggle('on'); };

// ==== 手をたたく：たたいた数だけ、人形が進む ====
def('claps', 'clap', { ok: len(3, 5), gen(a, R, { K }) { const c = [...a]; for (let t = 0; t < 60; t++) { const st = c.map(() => R.int(1, 5)), g = Array(12).fill(''); let p = 0, ok = true; st.forEach((s, i) => { p = (p + s) % 12; if (!p || (g[p] && g[p] !== c[i])) ok = false; else g[p] = c[i]; }); if (!ok || new Set(st).size < 2) continue; const dc = fill(R, K, c, 12); return { g: g.map((x, i) => (i ? x || dc[i] : '★')), st }; } return null; },
  solve: d => { let p = 0; return [d.st.map(s => d.g[p = (p + s) % 12]).join('')]; },
  hints: (d, a) => ['人形は、音がすると、1歩だけ動く。', '紙の手の数だけ、手をたたく。★から始めて、1組ごとに、止まった所の字を読む。つぎの組は、その場所から続ける。', head(a)],
  view: (d, h, th) => say(th, '耳のいい人形と、手の絵の紙。') + `<p class="mm7">${d.st.map(s => `<b>${'👏'.repeat(s)}</b>`).join('')}</p>` + wrap('claps', `<div class="cl7" data-i="0">${d.g.map((c, i) => `<b class="${i ? '' : 'at'}" style="--a:${i * 30}deg">${h.esc(c)}</b>`).join('')}</div>`) });
ON.claps = b => { const e = b.querySelector('.cl7'), i = (+e.dataset.i + 1) % 12; e.dataset.i = i; e.querySelectorAll('b').forEach((x, k) => x.classList.toggle('at', k === i)); };

// ==== 充電：つなぐと、電球に色がつく ====
const HUE6 = ['#e0402f', '#f08a24', '#f2cf2e', '#43a553', '#3577cf', '#8a4bb5'];
def('bulb7', 'charge', { gen(a, R, { K }) { const b = board(a, R, K, 10, false), o = R.shuffle(seq(6)).slice(0, b.at.length); return { ...b, o }; },
  hints: (d, a) => ['電球には、電気が来ていない。電気なら、この端末にも来ることがある。', '端末を充電器につなぐと、灯りがつく。紙の色の順に、同じ色の電球の字を読む。', head(a)],
  view: (d, h, th) => say(th, '消えた電球の列と、色の紙。') + `<p class="mm7">${d.o.map(k => `<b><i class="dt7" style="background:${HUE6[k]}"></i></b>`).join('')}</p>` + wrap('bulb7', `<div class="lp7">${d.g.map((c, i) => `<b style="--c:${d.at.includes(i) ? HUE6[d.o[d.at.indexOf(i)]] : '#f7f3e4'}">${h.esc(c)}</b>`).join('')}</div>`) });
ON.bulb7 = b => { b.classList.toggle('on'); };

// ==== スマホを動かす4種 ====
// 体の向き：前に向いた所から、続けて回る
def('spin', 'compass', { gen(a, R, { K }) { const c = [...a]; if (c.some((x, i) => i && x === c[i - 1])) return null; const u = [...new Set(c)], at = R.shuffle(seq(7).map(i => i + 1)).slice(0, u.length), dc = fill(R, K, c, 8); let p = 0; const s = c.map(x => { const q = at[u.indexOf(x)], d = (q - p + 12) % 8 - 4; p = q; return d === -4 ? 4 : d; }); return { g: seq(8).map(i => (at.includes(i) ? u[at.indexOf(i)] : dc[i])), s }; },
  solve: d => { let p = 0; return [d.s.map(s => d.g[p = (p + s + 8) % 8]).join('')]; },
  hints: (d, a) => ['メモは、「どこを向くか」ではなく「どれだけ回るか」。', '★から始めて、矢印のほうへ、角度のぶんだけ回る。止まった所の字を読み、つぎはそこから続けて回る。', head(a)],
  view: (d, h, th) => say(th, '回る角度のメモと、まわりを見わたす窓。') + `<p class="mm7">${d.s.map(s => `<b>${s > 0 ? '右' : '左'}へ${Math.abs(s) * 45}°</b>`).join('')}</p>` + wrap('spin', `<div class="pv"><div class="pn7">${[...seq(8), ...seq(8), ...seq(8)].map(i => `<span><b>${h.esc(d.g[i])}</b>${i ? '' : '<i>★</i>'}</span>`).join('')}</div></div>`, '<button type="button" class="cs-btn" data-toy="cs_look7" data-k="-1" aria-label="左を向く">◀</button> <button type="button" class="cs-btn" data-toy="cs_look7" data-k="1" aria-label="右を向く">▶</button>') });
ON.spin = ON.dirs;
// 左右に傾ける：玉が、枝を1段ずつころがる
def('forks', 'sway', { ok: len(3, 5), gen(a, R, { K }) { const u = [...new Set(a)], at = R.shuffle(seq(8)).slice(0, u.length), dc = fill(R, K, [...a], 8); return { g: seq(8).map(i => (at.includes(i) ? u[at.indexOf(i)] : dc[i])), m: [...a].map(x => at[u.indexOf(x)]) }; }, solve: d => [d.m.map(i => d.g[i]).join('')],
  hints: (d, a) => ['玉は、傾けたほうの枝へ落ちる。', 'メモの1枚が、玉ひとつぶん。矢印の順に左右へ傾け、玉の落ちた所の字を読む。', head(a)],
  view: (d, h, th) => { const X = (l, i) => 18 + (i + 0.5) * 288 / 2 ** l, Y = l => 16 + l * 44; return say(th, '枝分かれした、玉ころがし。') + `<p class="mm7">${d.m.map(i => `<b>${[4, 2, 1].map(b => (i & b ? '▶' : '◀')).join('')}</b>`).join('')}</p>` + wrap('forks', `<svg class="cs-svg" viewBox="0 0 324 196" width="324" height="196" data-p="" role="img" aria-label="枝分かれした玉ころがし"><rect width="324" height="196" rx="6" fill="#8a6138"/>${[0, 1, 2].map(l => seq(2 ** l).map(i => [0, 1].map(k => `<path d="M${X(l, i)} ${Y(l)}L${X(l + 1, i * 2 + k)} ${Y(l + 1)}" stroke="#f6e8c4" stroke-width="9" stroke-linecap="round"/>`).join('')).join('')).join('')}${d.g.map((c, i) => `<rect x="${X(3, i) - 16}" y="156" width="32" height="34" rx="4" fill="#f6e8c4"/><text x="${X(3, i)}" y="181" text-anchor="middle" font-size="20" font-weight="700" fill="#33220e">${h.esc(c)}</text>`).join('')}<circle class="bl7" r="9" style="transform:translate(162px,16px)"/></svg>`, '<button type="button" class="cs-btn" data-toy="cs_fork" data-k="0" aria-label="左へ傾ける">◀</button> <button type="button" class="cs-btn" data-toy="cs_fork" data-k="1" aria-label="右へ傾ける">▶</button>'); } });
ON.forks = (b, v) => { const s = b.querySelector('svg'), p = (s.dataset.p.length > 2 ? '' : s.dataset.p) + v, l = p.length, i = parseInt(p, 2); s.dataset.p = p; s.querySelector('.bl7').style.transform = `translate(${18 + (i + 0.5) * 288 / 2 ** l}px,${16 + l * 44}px)`; };
TOYS.cs_fork = el => ON.forks(el.closest('.cs-sens'), +el.dataset.k);
// じっとする：波がおさまると、水に映った字が読める
def('pond', 'still', { ok: okST(3, 6), gen: (a, R) => ({ c: [...a], n: R.int(1, 99) }), solve: d => [d.c.join('')],
  hints: (d, a) => ['水面は、さわるほど波立つ。', '端末を持ったまま、しばらくじっとする（机に置いてもよい）。波がおさまると、さかさに映った字が読める。', head(a)],
  view: (d, h, th) => { const p = 288 / d.c.length, k = Math.min(p * 0.68, 52) / 10; return say(th, '波立つ水面に、何かが映っている。') + wrap('pond', `<svg class="cs-svg" viewBox="0 0 300 130" width="300" height="130" role="img" aria-label="波立つ水面"><filter id="pd${d.n}" x="-10%" y="-40%" width="120%" height="180%"><feTurbulence type="fractalNoise" baseFrequency=".03 .11" numOctaves="2" seed="${d.n}"/><feDisplacementMap in="SourceGraphic" scale="95" xChannelSelector="R" yChannelSelector="G"/></filter><rect width="300" height="130" rx="6" fill="#2f6f86"/>${[['wv7', ` filter="url(#pd${d.n})"`], ['cm7', '']].map(([c, f]) => `<g class="${c}"${f}>${d.c.map((x, i) => `<path transform="translate(${(6 + i * p + (p - k * 10) / 2).toFixed(1)} ${(65 + k * 6).toFixed(1)}) scale(${k.toFixed(2)} ${(-k).toFixed(2)})" d="${path(ST[x])}" fill="none" stroke="#dff3f5" stroke-width="${(5 / k).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}</g>`).join('')}</svg>`); } });
ON.pond = (b, v) => { if (v === false) { b.classList.remove('on'); return; } if (v === true) { b.classList.add('on'); return; } later(b, '_t', () => b.classList.add('on'), 1500); };
// 端末ごと回す：おもりは、いつも下を指す
def('plumb', 'plumb', { gen(a, R, { K }) { const c = [...a]; if (c.some((x, i) => i && x === c[i - 1])) return null; const u = [...new Set(c)], at = R.shuffle(seq(8)).slice(0, u.length), dc = fill(R, K, c, 8); return { g: seq(8).map(i => (at.includes(i) ? u[at.indexOf(i)] : dc[i])), t: c.map(x => (12 - at[u.indexOf(x)]) % 8) }; }, solve: d => [d.t.map(t => d.g[(12 - t) % 8]).join('')],
  hints: (d, a) => ['おもりは、どう回しても下を向く。回るのは、まわりの字のほう。', '紙の絵は、端末の向き（丸いほうが上）。1枚ずつ、絵と同じ向きに端末を回し、おもりの指す字を読む。', head(a)],
  view: (d, h, th) => say(th, '字の輪と、つり下がったおもり。') + `<p class="mm7">${d.t.map(t => `<b><i class="ph7" style="transform:rotate(${t * 45}deg)"></i></b>`).join('')}</p>` + wrap('plumb', `<div class="pr7">${d.g.map((c, i) => `<b style="--a:${i * 45}deg">${h.esc(c)}</b>`).join('')}<i class="nd7"></i></div>`, '<button type="button" class="cs-btn" data-toy="cs_plumb" data-k="-1" aria-label="左へ回す">↺</button> <button type="button" class="cs-btn" data-toy="cs_plumb" data-k="1" aria-label="右へ回す">↻</button>') });
// v：端末を右へ回した角度。scr：画面が自動で回ったぶん（輪は、端末にくっついているように見せる）
ON.plumb = (b, v, scr = 0) => { const o = +b.dataset.a || 0, w = o + ((v - o) % 360 + 540) % 360 - 180; b.dataset.a = w; const e = b.querySelector('.pr7'); e.style.setProperty('--n', `${-w}deg`); e.style.setProperty('--s', `${-scr}deg`); };
TOYS.cs_plumb = el => { const b = el.closest('.cs-sens'); ON.plumb(b, Math.round((+b.dataset.a || 0) / 45) * 45 + 45 * +el.dataset.k); };

// ---- どの場所にもなじむ名前と文（部屋の表に無い分。upper.js から使う）：題名|物の名前|問いの文|部屋に入ったときの文|出す段
export const ANY = {};
// 表を足す（mech8.js から先も、これで足す）。段は 3 探偵・4 名探偵・5 伝説の探偵。見習いと助手には出さない（本人の決定 2026-12-24）
export const addAny = txt => txt.trim().split('\n').forEach(l => { const [mech, name, thing, ask, seen, lv] = l.split('|'); ANY[mech] = { mech, up: +lv, name, thing, seen, talk: '', desc: undefined, th: { ask } }; });
addAny(`nails|札の板|字の札の板|字の札をならべた、古い板。|字の札をならべた板が、立てかけてある。すこしふれると、かたかたと鳴った。|3
jar|玉のびん|字の玉のびん|字の玉がつまった、びん。|大きさのちがう玉をつめたびんが、置いてある。|3
globe|雪の置き物|スノードーム|雪のつもった、スノードーム。|スノードームが、置いてある。小さな町は、すっかり雪の下だ。|3
rattle|開かない箱|開かない箱|名札のついた、開かない箱。|名札のついた箱が、いくつか積んである。ふたは、どれも開かない。|4
sand|砂の板|砂をかぶった板|砂をかぶった、石の板。|石の板が、乾いた砂をかぶっている。|3
fog|冷たいガラス|冷たい窓ガラス|冷たい、窓ガラス。|よくみがかれた窓ガラスがある。さわると、ひやりとした。|3
candle|ろうそくの台|ろうそくの台|火のついた、10本のろうそく。|だれが火をつけたのか、ろうそくが10本、燃えている。|4
glow|昼の板|字の板|昼の光の中の、字の板。|字の板が、明るい所に置いてある。「夜用」と、札がついている。|3
eyes|昼の森の絵|森の絵|昼の森の絵。木には、字の札。|森の絵が、掛けてある。だれもいない、昼の森だ。|4
sky|昼の空の絵|空の絵|昼の空の絵に、字がうかんでいる。|空の絵が、掛けてある。題は「星空」。描いてあるのは、昼の空だ。|4
gems|眠る石|眠る石|色のついた、眠る石。|色のついた石が、並んでいる。どれも、眠っているように暗い。|3
mixgem|混ざる石|混ざった色の石|色のついた、眠る石。色は、混ざっている。|色のついた石が、並んでいる。そばに、絵の具の皿が置いてある。|5
dirs|方角のメモ|見晴らし窓|方角のメモと、まわりを見わたす窓。|ぐるりと見わたせる窓がある。そばに、方角のメモ。|3
aim|向きのメモ|のぞき窓|向きのメモと、まわりを見わたす窓。|ぐるりと見わたせる窓がある。そばに、向きのメモ。|4
lens|くもった板|くもった板|くもった板の上に、泡がひとつ。|くもった板の上で、泡がひとつ、ゆれている。|3
vanish|静かな棚|静かな棚|静かな棚。だれかが、すきを見ている。|棚に、物が並んでいる。だれかに見られているような気がする。|4
daruma|戸口の人形|戸口の人形|戸口に、人形がひとつ。床には、字。|戸口に、人形が立っている。さっきと、向きがちがう気もする。|4
radio|古い無線機|古い無線機|電波のまざった、古い無線機。|古い無線機が、字を出し続けている。|3
rings|重なる輪|重なる輪|何重もの輪。赤い線が、切れている。|何重もの輪でできた、木の盤が置いてある。|4
reel|巻き取り機|ひもの巻き取り機|ひもの終わりに、名前があるという。|ハンドルのついた、ひもの巻き取り機がある。|3
gum|しまのゴムひも|しまのゴムひも|しま模様の、ゴムひも。|しま模様のゴムひもが、くぎに掛けてある。|3
lying|寝ころんだ字|向きのばらばらな紙|向きのばらばらな字が、書かれた紙。|字の書かれた紙がある。まっすぐな字と、寝ころんだ字がまざっている。|3
ink|白い紙|落書きの紙|白い紙に、黒い落書き。|白い紙がある。黒い落書きのほかは、何も見えない。|3
hours|時計の窓|時計のついた窓|時計のついた、のぞき窓。|小さなのぞき窓がある。横の時計は、今の時刻を指している。|3
past|消された黒板|消された黒板|消された黒板と、時計。|黒板がある。何度も書いては消した、あとがある。|4
tabtalk|となりの声|となりの声|だれかが、となりの部屋で話している。|壁のむこうで、声がする。近づくと、だまってしまった。|4
shade|影のない棚|影のない棚|物の並んだ棚。影は、見えない。|物の並んだ棚がある。どういうわけか、影がひとつもない。|5
flipdeck|裏のある板|裏のある板|字の板。角に、赤いしるし。|字の板が、置いてある。裏にも、何か書いてあるらしい。|5
claps|耳のいい人形|耳のいい人形|耳のいい人形と、手の絵の紙。|輪になった字の上に、人形が立っている。物音がすると、ぴくりと動く。|3
bulb7|消えた電球|消えた電球|消えた電球の列と、色の紙。|電球が並んでいる。どれも、灯りがついていない。|3
spin|回る角度のメモ|回る角度のメモ|回る角度のメモと、まわりを見わたす窓。|ぐるりと見わたせる窓がある。そばに、角度を書いたメモ。|5
forks|玉ころがし|玉ころがしの板|枝分かれした、玉ころがし。|枝分かれした、玉ころがしの板がある。玉は、いちばん上で止まっている。|3
pond|波立つ水面|波立つ水がめ|波立つ水面に、何かが映っている。|水がめがある。さわってもいないのに、水面が波立っている。|3
plumb|つり下がったおもり|おもりのついた輪|字の輪と、つり下がったおもり。|字の書かれた輪に、おもりがつり下がっている。|5
pleat|じゃばらの看板|じゃばらの看板|じゃばらの看板と、それを見ている人。|じゃばらに折った看板が、立ててある。|4`);
// 開始の画面で選ぶ機能：i 内カメラ／o 外カメラ／t 傾き（伏せる・回すも）／s 振る（じっとするも）／m マイク／c 向き
export const GRP = { dark: 'i', color: 'o', level: 't', sway: 't', face: 't', plumb: 't', shake: 's', still: 's', blow: 'm', clap: 'm', compass: 'c', charge: 'b', shift: 'k' };
export const NEED = new Set(['shake', 'blow', 'dark', 'color', 'compass', 'level', 'face', 'clap', 'sway', 'still', 'plumb', 'charge', 'shift']); // 設定がオンのとき、または端末にその機能があるときだけ

// ==== 機能の読み取り（ボタンを押したときに始まり、盤が画面から消えたら止まる） ====
export const emit = (b, v) => { const f = b.isConnected && ON[b.dataset.id]; if (f) f(b, v); };
const emitS = (b, v) => { if (b.isConnected) ON.plumb(b, v, (window.screen && screen.orientation && screen.orientation.angle) || 0); };
export const live = (b, ms, f, stop) => { const t = setInterval(() => { if (!b.isConnected || b._off) { clearInterval(t); b._off = false; stop(); return; } f(); }, ms); };
const hue = (r, g, b) => { const M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m; if (M < 60 || d / M < 0.38) return ''; const h = ((M === r ? (g - b) / d : M === g ? 2 + (b - r) / d : 4 + (r - g) / d) * 60 + 360) % 360; return h < 18 || h > 335 ? '赤' : h > 38 && h < 70 ? '黄' : h > 80 && h < 165 ? '緑' : h > 185 && h < 255 ? '青' : ''; };
export { hue };
// あとの部品（mech8.js〜）が、読み取り（DRIVE）・画面を開いたときの準備（MORE）・いつでも出せる機能の名前（FREE）を足すための口
export const MORE = [], FREE = new Set(['away', 'offline', 'land', 'back', 'title', 'shift', 'charge']);
export const DRIVE = {
  async shake(b) { const D = window.DeviceMotionEvent; if (!D) throw 0; if (D.requestPermission && await D.requestPermission() !== 'granted') throw 0; let last = null, hit = []; const f = e => { const a = e.accelerationIncludingGravity; if (!a || a.x == null) return; if (last && Math.hypot(a.x - last[0], a.y - last[1], a.z - last[2]) > 5) { const t = Date.now(); hit = hit.filter(x => t - x < 900).concat(t); if (hit.length >= 4) { hit = []; emit(b); } } last = [a.x, a.y, a.z]; }; addEventListener('devicemotion', f); live(b, 500, () => {}, () => removeEventListener('devicemotion', f)); },
  async blow(b) { const s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }), ac = new (window.AudioContext || window.webkitAudioContext)(), an = ac.createAnalyser(), v = new Float32Array(1024); an.fftSize = 1024; ac.createMediaStreamSource(s).connect(an); let n = 0; live(b, 80, () => { an.getFloatTimeDomainData(v); const r = Math.sqrt(v.reduce((q, x) => q + x * x, 0) / v.length); n = r > 0.11 ? n + 1 : 0; if (n >= 4) { n = 0; emit(b); } }, () => { s.getTracks().forEach(t => t.stop()); ac.close(); }); },
  async cam(b, f, face = 'environment') { const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: face, width: 320 } }), v = b.querySelector('video') || document.createElement('video'), c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }); c.width = c.height = 16; v.muted = true; v.playsInline = true; v.srcObject = s; v.hidden = false; await v.play(); live(b, 150, () => { const w = v.videoWidth, h = v.videoHeight; if (!w) return; const z = Math.min(w, h) * 0.5; g.drawImage(v, (w - z) / 2, (h - z) / 2, z, z, 0, 0, 16, 16); f(g.getImageData(0, 0, 16, 16).data); }, () => { s.getTracks().forEach(t => t.stop()); v.hidden = true; }); },
  dark(b) { let was = null; return DRIVE.cam(b, p => { let s = 0; for (let i = 0; i < p.length; i += 4) s += p[i] * 0.3 + p[i + 1] * 0.6 + p[i + 2] * 0.1; const on = s / 256 < (was ? 55 : 38); if (on !== was) { was = on; emit(b, on); } }, 'user'); }, // 内カメラ：画面を見たまま、手をかざす
  color(b) { let last = '', n = 0; return DRIVE.cam(b, p => { const c = {}; for (let i = 0; i < p.length; i += 4) { const h = hue(p[i], p[i + 1], p[i + 2]); if (h) c[h] = (c[h] || 0) + 1; } const [k, m] = Object.entries(c).sort((x, y) => y[1] - x[1])[0] || ['', 0], h = m > 120 ? k : ''; n = h && h === last ? n + 1 : 0; last = h; if (n === 4) emit(b, h); }); },
  // 手をたたく音：急に大きくなって、すぐ静まる音
  async clap(b) { const s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }), ac = new (window.AudioContext || window.webkitAudioContext)(), an = ac.createAnalyser(), v = new Float32Array(1024); an.fftSize = 1024; ac.createMediaStreamSource(s).connect(an); let was = 0, t0 = 0; live(b, 20, () => { an.getFloatTimeDomainData(v); const m = v.reduce((q, x) => Math.max(q, Math.abs(x)), 0), t = Date.now(); if (m > 0.35 && was < 0.15 && t - t0 > 220) { t0 = t; emit(b); } was = m; }, () => { s.getTracks().forEach(t => t.stop()); ac.close(); }); },
  // 伏せて、起こしたとき
  face(b) { let dn = false; return DRIVE.ori(b, e => { const a = Math.abs(e.beta), g = Math.abs(e.gamma || 0); if (a > 150 && g < 35) dn = true; else if (dn && a < 100) { dn = false; emit(b); } }); },
  // 左右に傾けて、もどすと1段
  sway(b) { let up = true; return DRIVE.ori(b, e => { const g = e.gamma || 0; if (up && Math.abs(g) > 22) { up = false; emit(b, g > 0 ? 1 : 0); } else if (Math.abs(g) < 10) up = true; }); },
  async mot(b, f) { const D = window.DeviceMotionEvent; if (!D) throw 0; if (D.requestPermission && await D.requestPermission() !== 'granted') throw 0; let any = false; const g = e => { const a = e.accelerationIncludingGravity; if (!a || a.x == null) return; any = true; f(a); }; addEventListener('devicemotion', g); live(b, 500, () => {}, () => removeEventListener('devicemotion', g)); await new Promise(r => setTimeout(r, 900)); if (!any) { b._off = true; throw 0; } },
  still(b) { let last = null, t0 = Date.now(); return DRIVE.mot(b, a => { const t = Date.now(), m = last ? Math.hypot(a.x - last[0], a.y - last[1], a.z - last[2]) : 9; last = [a.x, a.y, a.z]; if (m > 0.6) { t0 = t; if (m > 2.5) emit(b, false); } else if (t - t0 > 2500) emit(b, true); }); },
  plumb(b) { const s = /iP(hone|ad|od)|Mac/.test(navigator.userAgent) ? -1 : 1; return DRIVE.mot(b, a => { if (Math.hypot(a.x, a.y) < 4) return; const an = Math.atan2(-a.x * s, -a.y * s) * 180 / Math.PI; emitS(b, 180 - an); }); },
  async ori(b, f) { const D = window.DeviceOrientationEvent; if (!D) throw 0; if (D.requestPermission && await D.requestPermission() !== 'granted') throw 0; let any = false; const g = e => { if (e.beta == null) return; any = true; f(e); }; addEventListener('deviceorientation', g); live(b, 500, () => {}, () => removeEventListener('deviceorientation', g)); await new Promise(r => setTimeout(r, 900)); if (!any) { b._off = true; throw 0; } },
  compass(b) { let a0 = null, base = +b.dataset.a || 0; return DRIVE.ori(b, e => { const a = e.webkitCompassHeading != null ? e.webkitCompassHeading : -(e.alpha || 0); if (a0 == null) a0 = a; emit(b, base + a - a0); }); },
  // 泡は、高いほうへ動く。手に持った角度（最初の傾き）を真ん中にする
  level(b) { let z = null; return DRIVE.ori(b, e => { if (!z) z = [e.gamma, e.beta]; const k = v => Math.max(0.04, Math.min(0.96, 0.5 + v / 44)); emit(b, [k(z[0] - e.gamma), k(z[1] - e.beta)]); }); }
};
TOYS.cs_sense = async el => { const b = el.closest('.cs-sens'); if (el.getAttribute('aria-pressed') === 'true') { b._off = true; el.setAttribute('aria-pressed', 'false'); return; } el.setAttribute('aria-pressed', 'true'); try { await DRIVE[b.dataset.drv](b); } catch (e) { el.setAttribute('aria-pressed', 'false'); el.disabled = true; } }; // 使えない端末・許可されないとき：ボタンを消して、指で
TOYS.cs_hand = el => { const b = el.closest('.cs-sens'); if (b.dataset.drv === 'away') { b.classList.add('shut'); setTimeout(() => { emit(b); b.classList.remove('shut'); }, 420); } else emit(b); };
TOYS.cs_col = el => emit(el.closest('.cs-sens'), el.dataset.c);
export function installSense(root) {
  if (!root || root.__sense) return; root.__sense = true; MORE.forEach(f => f(root)); const each = (k, v) => root.querySelectorAll(`.cs-sens[data-drv="${k}"]`).forEach(b => emit(b, v)); let g = null;
  let ti = ''; document.addEventListener('visibilitychange', () => { const p = root.querySelector('.tb7'); if (!document.hidden) { each('away'); if (ti) { document.title = ti; ti = ''; } } else if (p) { ti = document.title; document.title = p.dataset.m; } });
  const mq = (q, f) => { const m = window.matchMedia && matchMedia(q); if (m && m.addEventListener) m.addEventListener('change', () => f(m.matches)); }; mq('(orientation: landscape)', v => each('land', v)); mq('(prefers-color-scheme: dark)', () => root.querySelectorAll('.s-ink').forEach(b => emit(b)));
  const sh = v => e => { if (e.key === 'Shift' && !e.repeat) each('shift', v); }; addEventListener('keydown', sh(true)); addEventListener('keyup', sh(false));
  if (navigator.getBattery) navigator.getBattery().then(b => b.addEventListener('chargingchange', () => each('charge'))).catch(() => {});
  addEventListener('offline', () => each('offline', true)); addEventListener('online', () => each('offline', false));
  const move = e => { if (!g) return; const r = g.el.getBoundingClientRect(); if (g.ln) emit(g.b, [Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), Math.max(0, Math.min(1, (e.clientY - r.top) / r.height))]); else emit(g.b, g.a - (e.clientX - g.x) * 0.45); };
  root.addEventListener('pointerdown', e => { const l = e.target.closest('.ln7'), p = e.target.closest('.pv'); if (!l && !p) return; const b = e.target.closest('.cs-sens'); g = { b, el: l || p, ln: !!l, x: e.clientX, a: +b.dataset.a || 0 }; if (l) move(e); });
  addEventListener('pointermove', move); ['pointerup', 'pointercancel'].forEach(k => addEventListener(k, () => { g = null; }));
}
