// 担当cの型で共有する道具：画面の小さな操作（インラインの処理）と、共通の見た目。
// view が返すHTMLは、先頭の <img onerror> で XC（操作用の関数）を1回だけ用意する。ビルド・外部ファイルは使わない。
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function xcRuntime() {
  const X = {};
  const root = el => el.closest('.xc');
  // 傾ける（玉転がし）：0上 1右 2下 3左
  X.roll = (el, d) => {
    const r = root(el), c = JSON.parse(r.dataset.cfg), wall = new Set(c.walls);
    const p = r.dataset.pos === undefined || r.dataset.pos === '' ? c.start : +r.dataset.pos;
    let x = p % c.W, y = Math.floor(p / c.W); const dx = [0, 1, 0, -1][d], dy = [-1, 0, 1, 0][d];
    for (;;) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= c.W || ny >= c.H || wall.has(ny * c.W + nx)) break; x = nx; y = ny; }
    const np = y * c.W + x; r.dataset.pos = np;
    r.querySelectorAll('.cl').forEach(e => e.classList.toggle('ball', +e.dataset.i === np));
    if (np !== p) { r.dataset.trail = (r.dataset.trail || '') + c.chars[np]; }
    r.querySelector('.log').textContent = r.dataset.trail || '（まだ転がしていない）';
  };
  X.rollReset = el => { const r = root(el); r.dataset.pos = ''; r.dataset.trail = ''; const c = JSON.parse(r.dataset.cfg); r.querySelectorAll('.cl').forEach(e => e.classList.toggle('ball', +e.dataset.i === c.start)); r.querySelector('.log').textContent = '（まだ転がしていない）'; };
  X.rollKey = (ev, el) => { const k = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3 }[ev.key]; if (k === undefined) return; ev.preventDefault(); X.roll(el, k); };
  // 振る：重い字ほど左へ集まる
  X.shake = el => {
    const box = root(el).querySelector('.tiles'); if (box.dataset.busy) return; box.dataset.busy = '1';
    box.classList.remove('jig'); void box.offsetWidth; box.classList.add('jig');
    setTimeout(() => { [...box.children].sort((a, b) => b.dataset.w - a.dataset.w).forEach(t => box.appendChild(t)); delete box.dataset.busy; }, 380);
  };
  X.unshake = el => { const box = root(el).querySelector('.tiles'); [...box.children].sort((a, b) => a.dataset.o - b.dataset.o).forEach(t => box.appendChild(t)); };
  // 同時押し：パッドを同時にオンにした組み合わせから字を出す
  X.pad = el => {
    const r = root(el); el.classList.toggle('on'); const key = JSON.parse(r.dataset.key);
    const m = [...r.querySelectorAll('.pad.on')].map(x => x.dataset.n).sort().join('');
    r.querySelector('.disp').textContent = m ? (key[m] ? '出た字：' + key[m] : '表にない組み合わせ') : '押してみよう';
  };
  X.padClr = el => { const r = root(el); r.querySelectorAll('.pad.on').forEach(x => x.classList.remove('on')); r.querySelector('.disp').textContent = '押してみよう'; };
  // 押している長さ：長押し（マウス・指・Space/Enter）か、タップで1秒ずつ
  const showHold = (r, v) => { r.querySelector('.gauge i').style.width = Math.min(v, 6.99) * 16 + 'px'; r.querySelector('.hv').textContent = Math.floor(v) + '秒'; };
  X.hs = el => { const r = root(el); if (r._t) return; r._t = Date.now(); r._i = setInterval(() => showHold(r, (Date.now() - r._t) / 1000), 60); };
  X.he = el => {
    const r = root(el); if (!r._t) return; clearInterval(r._i); const s = (Date.now() - r._t) / 1000; r._t = 0;
    r._v = s < 0.3 ? Math.min(6, Math.floor(r._v || 0) + 1) : s; showHold(r, r._v);
  };
  X.hReset = el => { const r = root(el); r._v = 0; showHold(r, 0); };
  // なぞる：3×3の点を順にタップして線を引く
  X.dot = (el, i) => {
    const r = root(el), p = r.dataset.path ? r.dataset.path.split(',').map(Number) : [];
    if (p[p.length - 1] !== i) p.push(i); X.drawPath(r, p);
  };
  X.drawPath = (r, p) => {
    r.dataset.path = p.join(','); const pts = p.map(i => (22 + 44 * (i % 3)) + ',' + (22 + 44 * Math.floor(i / 3))).join(' ');
    r.querySelector('.trace').setAttribute('points', pts);
    const key = JSON.parse(r.dataset.key), s = p.join(''), t = p.slice().reverse().join('');
    r.querySelector('.disp').textContent = p.length ? (key[s] || key[t] ? '出た字：' + (key[s] || key[t]) : '表にない形') : 'なぞってみよう';
  };
  X.undo = el => { const r = root(el), p = r.dataset.path ? r.dataset.path.split(',').map(Number) : []; p.pop(); X.drawPath(r, p); };
  X.clear = el => X.drawPath(root(el), []);
  // 塗り分け：タップで 白→赤→青→黄→白
  X.col = el => { if (el.dataset.lock) return; const n = (+el.dataset.c + 1) % 4; el.dataset.c = n; el.className = 'cl cc' + n; el.querySelector('i').textContent = ['', '●', '▲', '■'][n]; };
  // 振る動作（スマホの加速度）にも反応する。許可が出ない端末はボタンで遊べる
  let last = 0;
  window.addEventListener('devicemotion', e => {
    const a = e.accelerationIncludingGravity; if (!a || Date.now() - last < 1200) return;
    if (Math.abs(a.x || 0) + Math.abs(a.y || 0) + Math.abs(a.z || 0) > 38) { last = Date.now(); document.querySelectorAll('.furu .tiles').forEach(t => { if (t.offsetParent) X.shake(t); }); }
  });
  return X;
}
// ゲームの中では、先に用意しておく（画像の失敗を待つあいだに押されると、まだ XC が無くてエラーになるため）
if (typeof window !== 'undefined' && window.document && !window.XC) window.XC = xcRuntime();
const BOOT = `<img class="xcb" alt="" src="data:," onerror="window.XC||(window.XC=(${esc(xcRuntime.toString())})());this.remove()">`;
const STYLE = `<style>.xc{font-size:14px;line-height:1.3;outline:0}.xc *{box-sizing:border-box}.xc button{min-height:44px;min-width:44px;margin:0}.xc .row{display:flex;gap:4px;align-items:center;flex-wrap:wrap}.xc .cap{font-size:12px;color:var(--sub);margin:2px 0}
.xc .chip{display:inline-flex;flex-direction:column;align-items:center;justify-content:center;border:1px solid var(--line);border-radius:6px;background:var(--box);padding:1px 4px;min-width:34px}.xc .chip b{font-family:"Zen Old Mincho",serif;font-size:16px}
.xc .cl{width:44px;height:44px;border:1px solid var(--line);border-radius:6px;background:var(--box);display:grid;place-items:center;font-size:20px;font-family:"Zen Old Mincho",serif;position:relative}.xc .cl i{position:absolute;top:0;left:3px;font-size:10px;font-style:normal;line-height:1.2}
.xc .cl.ball{background:#f5d76e;box-shadow:inset 0 0 0 3px #d4ac0d}.xc .cl.wall{background:#555;color:#555}
.xc .cc1{background:#f5b7b1}.xc .cc2{background:#aed6f1}.xc .cc3{background:#f9e79f}.xc .cl[data-lock]{box-shadow:inset 0 0 0 2px var(--ink)}
.xc .pad{width:44px;height:44px;border:2px solid var(--line);border-radius:10px;background:var(--box);font-size:18px}.xc .pad.on{background:#f5d76e;border-color:#d4ac0d}
.xc .tiles{display:flex;gap:4px;min-height:60px}.xc .tiles .t{width:44px;height:58px;border:1.5px solid var(--ink);border-radius:8px;background:var(--box);display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:20px;font-family:"Zen Old Mincho",serif}.xc .tiles .t small{font-size:9px;letter-spacing:-1px;font-family:sans-serif}
.xc .tiles.jig{animation:xcj .38s}@keyframes xcj{0%,100%{transform:none}20%{transform:translate(-5px,2px) rotate(-2deg)}40%{transform:translate(5px,-2px) rotate(2deg)}60%{transform:translate(-4px,-2px)}80%{transform:translate(4px,2px)}}
.xc .gauge{width:112px;height:14px;border:1px solid var(--ink);border-radius:7px;overflow:hidden;background:var(--box)}.xc .gauge i{display:block;height:100%;width:0;background:#e59866}
.xc .bar{height:12px;background:#5d6d7e;border-radius:3px}.xc .disp{min-height:20px;font-weight:700}
@media(prefers-reduced-motion:reduce){.xc .tiles.jig{animation:none}}</style>`;
export const wrap = (cls, inner, extra = '') => `${BOOT}${STYLE}<div class="xc ${cls}" ${extra}>${inner}</div>`;
export { esc };

// 数→字の表：Aの中の字ごとに数（lo〜hi）を割り当て、残りの数には、Aにない字をあてる
export function numKey(A, R, K, lo, hi) {
  const set = [...new Set(A)]; const nums = R.shuffle(Array.from({ length: hi - lo + 1 }, (_, i) => lo + i));
  if (set.length > nums.length) return null;
  const m = new Map(); set.forEach((c, i) => m.set(c, nums[i]));
  const decoy = R.shuffle(K.G.filter(c => !set.includes(c)));
  const tbl = []; nums.slice(set.length).forEach((n, i) => tbl.push([n, decoy[i]]));
  set.forEach(c => tbl.push([m.get(c), c]));
  tbl.sort((a, b) => a[0] - b[0]);
  return { tbl, nums: A.map(c => m.get(c)) };
}
// 3×5のドット数字（遠目の字）
export const DIGITS = {
  1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001', 5: '111100111001111',
  6: '111100111101111', 7: '111001001010010', 8: '111101111101111', 9: '111101111001111'
};
// 3×3の点の上の線の形（点の番号は左上0〜右下8）
export const SHAPES = {
  L: [0, 3, 6, 7, 8], Z: [0, 1, 2, 4, 6, 7, 8], N: [6, 3, 0, 4, 8, 5, 2], U: [0, 3, 6, 7, 8, 5, 2],
  O: [0, 1, 2, 5, 8, 7, 6, 3, 0], C: [2, 1, 0, 3, 6, 7, 8], S7: [0, 1, 2, 4, 6], T: [0, 1, 2, 1, 4, 7]
};
export const shapeSvg = (seq, size = 36) => {
  const u = size / 3, pt = i => `${(u / 2 + u * (i % 3)).toFixed(1)},${(u / 2 + u * Math.floor(i / 3)).toFixed(1)}`;
  const dots = [...Array(9).keys()].map(i => `<circle cx="${pt(i).split(',')[0]}" cy="${pt(i).split(',')[1]}" r="1.4" fill="#999"/>`).join('');
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true">${dots}<polyline points="${seq.map(pt).join(' ')}" fill="none" stroke="#c0392b" stroke-width="2.4" stroke-linejoin="round"/><circle cx="${pt(seq[0]).split(',')[0]}" cy="${pt(seq[0]).split(',')[1]}" r="3.2" fill="#229954"/></svg>`;
};
export const GYOU = ['あいうえお', 'かきくけこ', 'さしすせそ', 'たちつてと', 'なにぬねの', 'はひふへほ', 'まみむめも', 'や　ゆ　よ', 'らりるれろ', 'わ　　　を', 'ん'];
