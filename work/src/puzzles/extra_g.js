import { TOYS, pickOne } from '../ui/toy.js';
// Web上で操作・観察して解く新型（担当G）。1ファイルに型をまとめ、末尾で配列にして index.js に足す
const POOL = c => c.slice(0, 45);
const tile = (h, c, cls = '') => `<span class="tile${cls}">${h.esc(c)}</span>`;
const okLen = (lo, hi) => (w, { K }) => K.chars(w).length >= lo && K.chars(w).length <= hi;
const first = (ans, n) => `答えは「${[...ans][0]}」で始まる${n}文字。`;

// 隣の字：各行の「◇の字」の右どなりを、上から順に読む
const tonari = {
  id: 'tonari', name: '右どなり', tier: 'small', lv: 1, ok: okLen(2, 5),
  gen(ans, R, { K }) {
    const a = K.chars(ans), G = POOL(K.G);
    const rows = a.map(c => {
      for (let t = 0; t < 40; t++) {
        const key = R.pick(G.filter(x => x !== c)), cs = R.shuffle(G.filter(x => x !== key && x !== c)).slice(0, 4);
        const pos = R.int(0, 3); cs.splice(pos, 0, key, c);
        return { key, s: cs };
      }
    });
    return { rows };
  },
  solve: d => [d.rows.map(r => r.s[r.s.indexOf(r.key) + 1]).join('')],
  hints: (d, ans) => ['各行の左にある字を、その行の中から探そう。', 'その字の、すぐ右どなりの字を読む。上の行から順に。', first(ans, [...ans].length)],
  view: (d, h) => `<style>.tn-c.dim{opacity:.3;text-decoration:line-through}</style><div class="memo" style="line-height:2.2">${d.rows.map(r => `<div><b style="display:inline-block;width:2em">${h.esc(r.key)}</b>→ ${r.s.map(c => `<button type="button" class="tn-c" data-toy="tonari_cross" aria-pressed="false" aria-label="字を消す" style="min-width:44px;min-height:44px;margin:2px;padding:0;border:1.5px solid var(--ink);border-radius:8px;background:var(--box);font:inherit;font-size:18px;cursor:pointer;color:inherit">${h.esc(c)}</button>`).join('')}</div>`).join('')}</div><p class="rule">左の字の、右どなりの字を、上から順に読む。字を押すと薄くなり、もう一度で戻る（いらない字を消す紙）</p>`
};

// 色戻し：色つきの札を、台の色の順にならべかえて読む
const COL = [['あか', '#e74c3c'], ['あお', '#3498db'], ['きいろ', '#f1c40f'], ['みどり', '#2ecc71'], ['むらさき', '#9b59b6'], ['だいだい', '#e67e22']];
const irodai = {
  id: 'irodai', name: '色の台', tier: 'small', lv: 1, ok: okLen(2, 5),
  gen(ans, R, { K }) {
    const a = K.chars(ans), cs = R.shuffle(COL).slice(0, a.length);
    const chips = cs.map((c, i) => ({ c, ch: a[i] }));
    const view = R.shuffle(chips);
    if (a.length > 2 && view.every((x, i) => x === chips[i])) return null;
    return { chips: view, order: cs };
  },
  solve: d => [d.order.map(c => d.chips.find(x => x.c === c).ch).join('')],
  hints: (d, ans) => ['札の色と、台の色を見くらべよう。', '台の左から順に、同じ色の札の字を読む。', first(ans, [...ans].length)],
  view: (d, h) => `<div data-toybox><div class="tiles" style="justify-content:center">${d.chips.map(x => `<button type="button" data-toy="irodai_pick" data-ch="${h.esc(x.ch)}" data-col="${x.c[1]}" data-cn="${h.esc(x.c[0])}" aria-label="${x.c[0]}の札を下の列に並べる" style="min-width:44px;min-height:44px;margin:2px;padding:2px 6px;border:0;border-radius:8px;background:${x.c[1]};color:#fff;font:inherit;font-size:18px;cursor:pointer">${h.esc(x.ch)}<small style="display:block;font-size:10px">${x.c[0]}</small></button>`).join('')}</div>
    <p class="rule">台の色（左から）：${d.order.map(c => `<span style="display:inline-block;padding:2px 8px;margin:0 2px;border-radius:4px;background:${c[1]};color:#fff">${c[0]}</span>`).join('→')}</p>
    <div class="ir-row" style="display:flex;flex-wrap:wrap;justify-content:center;gap:4px;min-height:44px;margin:4px 0;padding:4px;border:1.5px dashed var(--line,#888);border-radius:8px"></div>
    <div style="text-align:center"><button type="button" data-toy="irodai_clear" style="min-width:110px;min-height:44px;border:1.5px solid var(--ink);border-radius:8px;background:var(--box);font:inherit;cursor:pointer;color:inherit">並べ直す</button></div></div>
    <p class="rule">札の字を、台の色の順に読む。札を押すと、下の列に押した順で並ぶ（列の札を押すと外れる）</p>`
};

// 鍵穴合わせ：鍵穴と同じ形の鍵に書かれた字を読む
const kagiana = {
  id: 'kagiana', name: '鍵穴合わせ', tier: 'small', lv: 1, ok: okLen(2, 4),
  gen(ans, R, { K }) {
    const a = K.chars(ans), G = POOL(K.G);
    const rows = a.map(c => {
      const pats = []; while (pats.length < 4) { const p = R.int(1, 14); if (!pats.includes(p)) pats.push(p); }
      const others = R.shuffle(G.filter(x => x !== c)).slice(0, 3);
      const keys = pats.map((p, i) => ({ p, ch: i === 0 ? c : others[i - 1] }));
      return { hole: pats[0], keys: R.shuffle(keys) };
    });
    return { rows };
  },
  solve: d => [d.rows.map(r => r.keys.find(k => k.p === r.hole).ch).join('')],
  hints: (d, ans) => ['鍵穴と同じ形の鍵をさがす。', '各段で、合う鍵は1本だけ。書かれた字を上から読む。', first(ans, [...ans].length)],
  view: (d, h) => `<style>.kg-k[aria-pressed="true"]{outline:3px solid var(--gold);background:var(--soft)}</style><div class="memo" style="line-height:2.2;font-family:monospace">${d.rows.map((r, i) => `<div data-toybox style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:4px 0"><span><img src="assets/art/puzzle/padlock.webp" alt="鍵穴" style="width:22px;height:30px;vertical-align:middle;object-fit:contain"> <b>${KEYSVG(r.hole, true)}</b></span><span data-slot style="font-family:monospace;font-size:17px;min-width:3.6em;min-height:1.6em;border:1.5px dashed var(--line);border-radius:6px;padding:2px 6px;text-align:center">　</span>${r.keys.map(k => `<button type="button" class="kg-k" data-toy="kagiana_insert" data-grp="${i}" data-p="${k.p}" aria-pressed="false" style="min-width:44px;min-height:44px;padding:2px 6px;border:1.5px solid var(--ink);border-radius:8px;background:var(--box);font-family:monospace;font-size:13px;cursor:pointer;color:inherit">${KEYSVG(k.p, false)}<strong style="display:block;font-size:17px;font-family:inherit">${h.esc(k.ch)}</strong></button>`).join('')}</div>`).join('')}</div><p class="rule">鍵を押すと、その段の欄に鍵の形が差し込まれる。鍵穴と同じ形の鍵の字を、上の段から順に読む</p>`
};

// 歯車の向き：左はしの歯車を右回りにまわす。右回りになる歯車の字を、左から読む
const haguruma = {
  id: 'haguruma', name: '歯車の向き', tier: 'small', lv: 2, ok: okLen(2, 4),
  gen(ans, R, { K }) {
    const a = K.chars(ans), G = POOL(K.G);
    for (let t = 0; t < 200; t++) {
      const n = R.int(a.length + 2, a.length + 4), link = [];
      for (let i = 0; i < n - 1; i++) link.push(R() < 0.7);
      const cw = [true]; let on = true;
      for (let i = 1; i < n; i++) { on = on && link[i - 1]; cw.push(on ? !cw[i - 1] : null); }
      // 動かない歯車(null)は読まない。右回りの数が答えの字数に合う並びだけ使う
      const idx = cw.map((v, i) => (v === true ? i : -1)).filter(i => i >= 0);
      if (idx.length !== a.length) continue;
      const gs = [...Array(n)].map(() => R.pick(G.filter(x => !a.includes(x))));
      idx.forEach((p, i) => { gs[p] = a[i]; });
      if (link.every(Boolean)) continue;
      return { gs, link };
    }
    return null;
  },
  solve(d) {
    const n = d.gs.length, out = []; let on = true, cw = true;
    for (let i = 0; i < n; i++) { if (i > 0) { on = on && d.link[i - 1]; cw = !cw; } if (on && cw) out.push(d.gs[i]); }
    return [out.join('')];
  },
  hints: (d, ans) => ['歯車は、かみ合っているものだけが回る。となりの歯車は逆向きに回る。', '左はしから、かみ合いが切れたところで止まる。右回りの歯車の字だけを読む。', first(ans, [...ans].length)],
  view: (d, h) => `${GEAR_CSS}<div data-toybox data-links="${d.link.map(x => (x ? 1 : 0)).join(',')}" class="gr-box memo">${d.gs.map((c, i) => `<span class="gr-g">${gearEl(GEAR_IMG[i % 4], i === 0, 'haguruma_turn')}<strong>${h.esc(c)}</strong></span>${i < d.gs.length - 1 ? (d.link[i] ? '<span class="gr-l"><b>⇄</b></span>' : '<span class="gr-l" style="opacity:.35">╳</span>') : ''}`).join('')}</div>
    <p class="rule">点線の歯車（左はし）を押すと回る。左はしの歯車は、右回り（↻）。⇄はかみ合い、╳は切れている。右回りの歯車の字を、左から読む</p>`
};

// 矢印たどり：スタートから、矢印のとおりにすすみ、通った字を読む
const AR = { U: '↑', D: '↓', L: '←', R: '→' }, DV = { U: [-1, 0], D: [1, 0], L: [0, -1], R: [0, 1] };
const yajirushi = {
  id: 'yajirushi', name: '矢印たどり', tier: 'small', lv: 1, ok: okLen(2, 5),
  gen(ans, R, { K }) {
    const a = K.chars(ans), G = POOL(K.G), W = 4, H = 4;
    for (let t = 0; t < 200; t++) {
      let r = R.int(0, H - 1), c = R.int(0, W - 1); const path = [[r, c]], dirs = [];
      let ok = true;
      for (let i = 1; i < a.length; i++) {
        const cand = Object.keys(DV).filter(d => { const nr = r + DV[d][0], nc = c + DV[d][1]; return nr >= 0 && nr < H && nc >= 0 && nc < W && !path.some(p => p[0] === nr && p[1] === nc); });
        if (!cand.length) { ok = false; break; }
        const d = R.pick(cand); dirs.push(d); r += DV[d][0]; c += DV[d][1]; path.push([r, c]);
      }
      if (!ok) continue;
      const g = [...Array(H)].map(() => [...Array(W)].map(() => ({ ch: R.pick(G), d: R.pick(Object.keys(DV)) })));
      path.forEach(([pr, pc], i) => { g[pr][pc] = { ch: a[i], d: i < dirs.length ? dirs[i] : '*' }; });
      return { g, start: path[0] };
    }
    return null;
  },
  solve(d) {
    let [r, c] = d.start; const out = []; const seen = new Set();
    for (let k = 0; k < 20; k++) { const cell = d.g[r][c]; out.push(cell.ch); if (cell.d === '*' || seen.has(r + ',' + c)) break; seen.add(r + ',' + c); r += DV[cell.d][0]; c += DV[cell.d][1]; if (r < 0 || c < 0 || r >= d.g.length || c >= d.g[0].length) break; }
    return [out.join('')];
  },
  hints: (d, ans) => ['スタート（★）の字から、その字の矢印の向きへ1マスすすむ。', 'すすんだ先でも、その字の矢印にしたがう。◎はゴール。', first(ans, [...ans].length)],
  view: (d, h) => `<style>.yj-c[data-n]{outline:3px solid var(--gold,#c90)}</style><div data-toybox><div class="kgrid" style="--w:${d.g[0].length}">${d.g.map((row, r) => row.map((x, c) => `<button type="button" class="yj-c" data-toy="yaji_mark" data-c="${h.esc(x.ch)}" aria-label="この字に通った印をつける" style="min-width:44px;min-height:44px;padding:0;border:1.5px solid var(--ink);border-radius:6px;background:var(--box);font:inherit;font-size:16px;cursor:pointer;color:inherit">${r === d.start[0] && c === d.start[1] ? '★' : ''}${h.esc(x.ch)}${x.d === '*' ? '◎' : AR[x.d]}</button>`).join('')).join('')}</div>
    <p class="rule">★から、字についた矢印のとおりにすすみ、通った字を順に読む（◎で終わり）。字を押すと通った順の印がつく（もう一度で外れる）</p><div class="yj-log" style="min-height:44px;padding:6px;border:1.5px dashed var(--line,#888);border-radius:8px;font-size:18px;letter-spacing:.15em;word-break:break-all"></div></div>`
};
// 字に印をつけると、印の字を押した順に下の欄へ書きとめる（矢印の判定はしない）
TOYS.yaji_mark = el => {
  const box = el.closest('[data-toybox]'); if (!box) return;
  if (el.dataset.n) delete el.dataset.n;
  else { const used = [...box.querySelectorAll('.yj-c[data-n]')].map(b => +b.dataset.n); el.dataset.n = String((used.length ? Math.max(...used) : 0) + 1); }
  const marked = [...box.querySelectorAll('.yj-c[data-n]')].sort((a, b) => +a.dataset.n - +b.dataset.n);
  box.querySelector('.yj-log').textContent = marked.map(b => b.dataset.c).join('');
};

// 双六：サイコロの目のとおりにすすみ、止まったマスの字を読む
const sugoroku = {
  id: 'sugoroku', name: '双六', tier: 'small', lv: 1, ok: okLen(2, 5),
  gen(ans, R, { K }) {
    const a = K.chars(ans), G = POOL(K.G);
    const moves = a.map(() => R.int(1, 4)), cells = [...Array(moves.reduce((x, y) => x + y, 0) + 1)].map(() => R.pick(G));
    let p = 0; moves.forEach((m, i) => { p += m; cells[p] = a[i]; });
    return { cells, moves };
  },
  solve(d) { let p = 0; return [d.moves.map(m => { p += m; return d.cells[p]; }).join('')]; },
  hints: (d, ans) => ['スタートから、サイコロの目の数だけ進む。', '止まったマスの字を、順に読む。', first(ans, [...ans].length)],
  view: (d, h) => `<style>.sg-on{outline:3px solid var(--gold,#c90)}.sg-used{opacity:.4}</style><div data-toybox data-p="0" data-next="0"><div class="tiles"><span class="tile sg-on" data-cell="0" style="opacity:.6">ス</span>${d.cells.slice(1).map((c, i) => `<span class="tile" data-cell="${i + 1}">${h.esc(c)}</span>`).join('')}</div>
    <p class="rule">スタートから、出た目の数だけ進み、止まったマスの字を読む。出た目（左から順に、押すと進む）：${d.moves.map((m, i) => `<button type="button" data-toy="sugoroku_roll" data-m="${m}" data-i="${i}" aria-label="${i + 1}番目の目で進む" style="min-width:52px;min-height:44px;margin:2px 3px;padding:0 4px;border:1.5px solid var(--ink);border-radius:8px;background:var(--box);font:inherit;font-size:22px;cursor:pointer;color:inherit">${'⚀⚁⚂⚃'[m - 1]}</button>`).join('')}</p>
    <div style="text-align:center"><button type="button" data-toy="sugoroku_reset" style="min-width:110px;min-height:44px;border:1.5px solid var(--ink);border-radius:8px;background:var(--box);font:inherit;cursor:pointer;color:inherit">こまを戻す</button></div></div>`
};
// 出た目は、左から順にしか進めない。押すとこまが進み、止まったマスが光る
TOYS.sugoroku_roll = el => {
  const box = el.closest('[data-toybox]'); if (!box) return;
  const i = +el.dataset.i; if (i !== +box.dataset.next) return;
  const p = +box.dataset.p + +el.dataset.m;
  box.dataset.p = String(p); box.dataset.next = String(i + 1); el.classList.add('sg-used');
  box.querySelectorAll('[data-cell]').forEach(c => c.classList.remove('sg-on'));
  const cell = box.querySelector(`[data-cell="${p}"]`); if (cell) cell.classList.add('sg-on');
};
TOYS.sugoroku_reset = el => {
  const box = el.closest('[data-toybox]'); if (!box) return;
  box.dataset.p = '0'; box.dataset.next = '0';
  box.querySelectorAll('[data-toy="sugoroku_roll"]').forEach(b => b.classList.remove('sg-used'));
  box.querySelectorAll('[data-cell]').forEach(c => c.classList.toggle('sg-on', c.dataset.cell === '0'));
};

// 筋読み：正方形の字の表を、決まった筋（縦・ななめ）で読む
const SUJI = [['左上から右下へのななめ', (i, n) => [i, i]], ['右上から左下へのななめ', (i, n) => [i, n - 1 - i]], ['左から2番めの縦（上から下）', (i, n) => [i, 1]], ['いちばん右の縦（上から下）', (i, n) => [i, n - 1]]];
const suji = {
  id: 'suji', name: '筋読み', tier: 'small', lv: 1, ok: okLen(3, 5),
  gen(ans, R, { K }) {
    const a = K.chars(ans), n = a.length, G = POOL(K.G), s = R.int(0, SUJI.length - 1);
    const g = [...Array(n)].map(() => [...Array(n)].map(() => R.pick(G)));
    a.forEach((c, i) => { const [r, cc] = SUJI[s][1](i, n); g[r][cc] = c; });
    return { g, s };
  },
  solve: d => [d.g.map((_, i) => { const [r, c] = SUJI[d.s][1](i, d.g.length); return d.g[r][c]; }).join('')],
  hints: d => [`「${SUJI[d.s][0]}」を読む。`, '読む向きは、上から下へ。', '表の字が全部答えに使われるわけではない。'],
  view: (d, h) => `<style>.sj-c.dim{opacity:.3;text-decoration:line-through}</style><div data-toybox><div class="kgrid" style="--w:${d.g.length}">${d.g.flat().map(c => `<button type="button" class="sj-c" data-toy="suji_cross" aria-pressed="false" aria-label="字を消す" style="min-width:44px;min-height:44px;padding:0;border:1.5px solid var(--ink);border-radius:6px;background:var(--box);font:inherit;font-size:16px;cursor:pointer;color:inherit">${h.esc(c)}</button>`).join('')}</div><p class="rule">${SUJI[d.s][0]}を、上から順に読む。字を押すと薄くなる（使わない字を消す紙。もう一度で戻る）</p></div>`
};
// 字を押すと薄く消す（もう一度で戻る）。判定には使わない
TOYS.suji_cross = el => { const on = el.classList.toggle('dim'); el.setAttribute('aria-pressed', on ? 'true' : 'false'); };

// 天気の表：天気のしるしと番号で、表の字を引く
const WX = ['☀', '☁', '☔', '❄'];
const tenki = {
  id: 'tenki', name: '天気の表', tier: 'small', lv: 1, ok: okLen(2, 5),
  gen(ans, R, { K }) {
    const a = K.chars(ans), G = R.shuffle(POOL(K.G).filter(x => !a.includes(x)));
    const g = [...Array(4)].map(() => [...Array(5)].map(() => G.pop()));
    const q = a.map(c => { for (let r = 0; r < 4; r++) for (let k = 0; k < 5; k++) if (false) return null; const r = R.int(0, 3), k = R.int(0, 4); g[r][k] = c; return [r, k]; });
    const seen = new Set(q.map(x => x.join(','))); if (seen.size !== q.length || new Set(a).size !== a.length) return null;
    return { g, q };
  },
  solve: d => [d.q.map(([r, k]) => d.g[r][k]).join('')],
  hints: (d, ans) => ['表の左のしるしが「行」、上の数が「番」。', '問いを1つずつ、表の字に直す。', first(ans, [...ans].length)],
  view: (d, h) => `<style>.tk-hl{background:#fde9a8!important}</style><div data-toybox><table class="gtab"><tr><th></th>${[1, 2, 3, 4, 5].map((i, k) => `<th data-ch="${k}">${i}</th>`).join('')}</tr>${d.g.map((row, r) => `<tr><th data-rh="${r}">${WX[r]}</th>${row.map((c, k) => `<td data-r="${r}" data-c="${k}"><strong>${h.esc(c)}</strong></td>`).join('')}</tr>`).join('')}</table>
    <p class="rule">問い（この順に読む）：${d.q.map(([r, k]) => `<button type="button" data-toy="tenki_find" data-r="${r}" data-c="${k}" aria-label="${WX[r]}の${k + 1}を色づける" style="display:inline-block;min-width:64px;min-height:44px;margin:2px 4px;padding:0 6px;border:1.5px solid var(--ink);border-radius:8px;background:var(--box);font:inherit;font-size:16px;cursor:pointer;color:inherit"><b>${WX[r]}の${k + 1}</b></button>`).join('')}</p><p class="small" style="margin:0">問いを押すと、その行・列・字が色づく（押すたびに前の色は消える）</p></div>`
};
// 問いを押すと、その行と列と字を色づける。判定には使わない
TOYS.tenki_find = el => {
  const box = el.closest('[data-toybox]'); if (!box) return;
  box.querySelectorAll('.tk-hl').forEach(x => x.classList.remove('tk-hl'));
  const r = el.dataset.r, c = el.dataset.c;
  [box.querySelector(`[data-rh="${r}"]`), box.querySelector(`[data-ch="${c}"]`), box.querySelector(`td[data-r="${r}"][data-c="${c}"]`)].forEach(x => x && x.classList.add('tk-hl'));
};

// 字を押すと薄く消す（もう一度で戻る）。いらない字を消す紙。判定には使わない
TOYS.tonari_cross = el => { const on = el.classList.toggle('dim'); el.setAttribute('aria-pressed', on ? 'true' : 'false'); };
// 札を押すと、下の列の終わりに押した順で並ぶ。列の札を押すと外れる。判定には使わない
TOYS.irodai_pick = el => {
  const box = el.closest('[data-toybox]'), row = box && box.querySelector('.ir-row'); if (!row) return;
  const b = document.createElement('button');
  b.type = 'button'; b.dataset.toy = 'irodai_back'; b.setAttribute('aria-label', 'この札を外す');
  b.style.cssText = `min-width:44px;min-height:44px;padding:2px 6px;border:0;border-radius:8px;background:${el.dataset.col};color:#fff;font:inherit;font-size:18px;cursor:pointer`;
  b.textContent = el.dataset.ch; row.appendChild(b);
};
TOYS.irodai_back = el => el.remove();
TOYS.irodai_clear = el => { const box = el.closest('[data-toybox]'), row = box && box.querySelector('.ir-row'); if (row) row.textContent = ''; };

// ---- 部品の絵を使う型 ----
import { dialHtml } from './_dial.js';
import { spr } from './_parts.js';
const img = (n, w = 64) => spr(n, w);

// ---- 触って動かす型の共通（操作の結果だけを見せる。答えの判定には使わない） ----
const SH = p => [8, 4, 2, 1].map(b => (p & b ? '█' : '▁')).join('');
// 鍵と鍵穴の絵：歯の高い所と低い所（█＝高い）
const KEYSVG = (p, hole) => `<span role="img" aria-label="${SH(p)}" style="display:inline-flex;align-items:flex-end;gap:2px;height:30px;padding:3px 5px;border-radius:5px;vertical-align:middle;background:#3a3f4b;${hole ? 'border:3px solid #d8b44a;box-shadow:0 0 0 2px #6b4f23' : 'border:2px solid #20232b'}">${[8, 4, 2, 1].map(b => `<i style="display:block;width:8px;height:${p & b ? 22 : 8}px;border-radius:1px;background:#d8b44a"></i>`).join('')}</span>`;
const GEAR_IMG = ['gear_s', 'gear_m', 'gear_l', 'gear_blue'];
const GEAR_CSS = `<style>.gr-box{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:2px}.gr-g{display:flex;flex-direction:column;align-items:center;margin:0 2px}.gr-g strong{font-size:20px;line-height:1.4}.gr-rot{display:inline-block;transition:transform .35s;background:none;border:0;padding:0;min-width:44px;min-height:44px;cursor:pointer;color:inherit}.gr-crank{border-radius:50%;outline:2px dashed var(--gold)}.gr-l{font-size:18px;min-width:1.2em;text-align:center}</style>`;
const gearEl = (name, crank, toy) => crank ? `<button type="button" class="gr-rot gr-crank" data-toy="${toy}" data-a="0" aria-label="左はしの歯車を回す">${spr(name, 56)}</button>` : `<span class="gr-rot" data-a="0">${spr(name, 56)}</span>`;
// 歯車の列を回す：左はし（.gr-crank）を押すと、かみ合っている歯車は逆向きに回る。切れたところから先は回らない
const gearSpin = el => {
  const box = el.closest('[data-toybox]'); if (!box) return;
  const gs = [...box.querySelectorAll('.gr-rot')], links = (box.dataset.links || '').split(',').map(x => x === '1');
  let on = true, dir = 1;
  gs.forEach((g, i) => {
    if (i > 0) { on = on && links[i - 1]; dir = -dir; }
    if (!on) return;
    const a = (+g.dataset.a || 0) + 90 * dir; g.dataset.a = a; g.style.transform = `rotate(${a}deg)`;
  });
};
TOYS.haguruma_turn = gearSpin;
TOYS.hagurumaretsu_turn = gearSpin;
// 鍵穴：鍵を押すと、その行の欄に鍵の形が差し込まれる
TOYS.kagiana_insert = el => {
  pickOne(el);
  const row = el.closest('[data-toybox]'), slot = row && row.querySelector('[data-slot]');
  if (slot) slot.innerHTML = KEYSVG(+el.dataset.p, false);
};
// ロボづくり：部品を押すと、左のロボの、その場所に組みつく
TOYS.robot_pick = el => {
  pickOne(el);
  const robo = el.closest('[data-robo]'), prev = robo && robo.querySelector(`[data-prev="${el.dataset.s}"]`);
  if (prev) prev.innerHTML = spr(el.dataset.img, 56);
};
// 鍵の歯：鍵を押すと下の列に並ぶ。列の鍵を押すともどる
TOYS.kagikazu_put = el => {
  if (el.classList.contains('out')) return;
  el.classList.add('out');
  const line = el.closest('[data-toybox]').querySelector('.kk-line');
  line.insertAdjacentHTML('beforeend', `<button type="button" class="kk-chip" data-toy="kagikazu_back" data-k="${el.dataset.k}" aria-label="鍵をもどす" style="min-width:44px;min-height:44px;margin:0;padding:2px;border:1.5px solid var(--ink);border-radius:8px;background:var(--box);cursor:pointer;color:inherit">${spr('key_' + el.dataset.k, 40)}<strong style="display:block">${el.querySelector('strong').textContent}</strong></button>`);
};
TOYS.kagikazu_back = el => {
  const box = el.closest('[data-toybox]'), key = box && box.querySelector(`.kk-key[data-k="${el.dataset.k}"]`);
  if (key) key.classList.remove('out');
  el.remove();
};
// 回す盤：回す数を1つずつ増減する（スライダーと同じ見た目の動き）
TOYS.kaiten_step = el => {
  const box = el.closest('[data-toybox]'), inp = box && box.querySelector('[data-dial]'); if (!inp) return;
  const n = Math.max(0, Math.min(45, (+inp.value || 0) + (+el.dataset.d)));
  inp.value = n;
  const dial = box.querySelector('[data-dialroot]'); if (dial) dial.style.setProperty('--rot', `${(-n * 360 / 46).toFixed(3)}deg`);
  const lb = box.querySelector('[data-dialn]'); if (lb) lb.textContent = n;
};
// パイプの分かれ道：T字の弁を押すと、水の出る口が上と下で切りかわる（空→上→下→上…）
TOYS.paipu_flip = el => {
  const c = el.closest('.pp-c'); if (!c) return;
  const nx = c.dataset.st === 'u' ? 'd' : 'u';
  c.dataset.st = nx;
  const up = c.querySelector('.pp-up'), dn = c.querySelector('.pp-dn');
  up.classList.toggle('wet', nx === 'u'); up.classList.toggle('dry', nx === 'd');
  dn.classList.toggle('wet', nx === 'd'); dn.classList.toggle('dry', nx === 'u');
  el.querySelector('.pp-v').style.transform = nx === 'd' ? 'scaleY(-1)' : '';
};

// ロボづくり：指示どおりに部品を選び、選んだ部品の字を順に読む
const ROBO = [
  ['頭', [['head_a', 'アンテナが1本ある丸い頭'], ['head_b', '耳に丸いライトがついた四角い頭'], ['head_c', '三角ぼうしをかぶった頭']]],
  ['胴', [['body_a', 'ボタンが3つ並んだ、まるい胴'], ['body_b', 'ハート形の窓がある四角い胴'], ['body_c', 'ダイヤルのついた、たる形の胴']]],
  ['足', [['legs_a', 'ブーツをはいた2本の足'], ['legs_b', '車輪の足'], ['legs_c', 'バネの足']]],
  ['腕', [['arm_a', 'ハサミの手の腕'], ['arm_b', 'にぎりこぶしの腕'], ['arm_c', 'じょうろを持った腕']]]
];
const robot = {
  id: 'robot', name: 'ロボづくり', tier: 'small', lv: 1, ok: okLen(2, 4),
  gen(ans, R, { K }) {
    const a = K.chars(ans), G = POOL(K.G);
    if (new Set(a).size !== a.length) return null;
    const slots = a.map((c, i) => {
      const pick = R.int(0, 2), others = R.shuffle(G.filter(x => !a.includes(x))).slice(0, 2);
      let o = 0; const letters = [0, 1, 2].map(j => (j === pick ? c : others[o++]));
      return { s: i, pick, letters };
    });
    return { slots };
  },
  solve: d => [d.slots.map(x => x.letters[x.pick]).join('')],
  hints: (d, ans) => ['指示の順に、それぞれの部品を1つ選ぶ。', '選んだ部品の下の字を、指示の順に読む。', first(ans, [...ans].length)],
  view: (d, h) => `<ol class="memo" style="line-height:1.9;margin:0 0 8px 1.2em">${d.slots.map(x => `<li>${ROBO[x.s][0]}は、${h.esc(ROBO[x.s][1][x.pick][1])}を選ぶ</li>`).join('')}</ol>
    <style>.rb-opt[aria-pressed="true"]{outline:3px solid var(--gold)}</style><div data-robo style="display:flex;flex-wrap:wrap;gap:12px;align-items:flex-start;justify-content:center"><div style="width:96px;min-height:150px;border:1.5px dashed var(--line);border-radius:8px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:4px">${d.slots.map(x => `<div data-prev="${x.s}" style="min-height:44px;display:flex;align-items:center;justify-content:center;font-size:12px;color:var(--sub)">${ROBO[x.s][0]}？</div>`).join('')}</div><div style="flex:1;min-width:230px">${d.slots.map(x => `<div data-toybox style="display:flex;flex-wrap:wrap;align-items:center;margin:4px 0"><span style="display:inline-block;width:2.4em">${ROBO[x.s][0]}</span>${[0, 1, 2].map(j => `<button type="button" class="rb-opt" data-toy="robot_pick" data-grp="${x.s}" data-s="${x.s}" data-img="robot_${ROBO[x.s][1][j][0]}" aria-pressed="false" style="min-width:64px;min-height:44px;margin:2px 4px;padding:2px;border:1.5px solid var(--ink);border-radius:8px;background:var(--box);cursor:pointer;color:inherit">${img('robot_' + ROBO[x.s][1][j][0], 56)}<strong style="display:block">${h.esc(x.letters[j])}</strong></button>`).join('')}</div>`).join('')}</div></div>
    <p class="rule">部品を押すと、左のロボのその場所に組みつく。選んだ部品の下の字を、指示の順に読む</p>`
};

// 鍵の歯：歯の数の順に、鍵の字を読む
const kagikazu = {
  id: 'kagikazu', name: '鍵の歯', tier: 'small', lv: 1, ok: okLen(2, 3),
  gen(ans, R, { K }) {
    const a = K.chars(ans), G = POOL(K.G);
    if (new Set(a).size !== a.length) return null;
    const teeth = R.shuffle([2, 3, 4]).slice(0, a.length), rest = [2, 3, 4].filter(t => !teeth.includes(t));
    const letter = {}; teeth.forEach((t, i) => { letter[t] = a[i]; });
    rest.forEach(t => { letter[t] = R.pick(G.filter(x => !a.includes(x))); });
    return { teeth, letter, order: R.shuffle([2, 3, 4]) };
  },
  solve: d => [d.teeth.map(t => d.letter[t]).join('')],
  hints: (d, ans) => ['鍵の歯（出っぱり）の数を数える。', '指示された歯の数の順に、その鍵の下の字を読む。', first(ans, [...ans].length)],
  view: (d, h) => `<style>.kk-key.out{opacity:.3}</style><div data-toybox class="kk-box" style="text-align:center"><div style="display:flex;flex-wrap:wrap;justify-content:center;gap:6px">${d.order.map(t => `<button type="button" class="kk-key" data-toy="kagikazu_put" data-k="${t}" aria-label="鍵を並べる" style="min-width:44px;min-height:44px;margin:0 4px;padding:4px;border:1.5px solid var(--ink);border-radius:8px;background:var(--box);cursor:pointer;color:inherit">${img('key_' + t, 64)}<strong style="display:block;font-size:20px">${h.esc(d.letter[t])}</strong></button>`).join('')}</div><div class="kk-line" style="display:flex;flex-wrap:wrap;justify-content:center;gap:6px;min-height:64px;margin:10px 0;padding:6px;border:1.5px dashed var(--line);border-radius:8px"></div></div>
    <p class="rule">鍵を押すと、下の列に並ぶ（列の鍵を押すともどる）。歯の数が ${d.teeth.map(t => `<b>${t}</b>`).join('→')} の順に、鍵の字を読む</p>`
};

// 回す盤：盤を回して、字をずらす
const kaiten = {
  id: 'kaiten', name: '回す盤', tier: 'small', lv: 1, ok: okLen(2, 5),
  gen(ans, R, { K }) {
    const k = R.int(2, 9), s = K.shift(ans, -k);
    if (!s || s === ans) return null;
    return { s, k };
  },
  solve: (d, { K }) => [K.shift(d.s, d.k)],
  hints: (d, ans) => [`盤の内の輪を、${d.k}回しよう。`, '外の輪の字に向かい合った、内の輪の字を読む。', first(ans, [...ans].length)],
  view: (d, h) => `<div data-toybox><div class="tiles">${[...d.s].map(c => tile(h, c)).join('')}</div>${dialHtml(h.esc)}<div style="display:flex;justify-content:center;gap:10px;margin:6px 0"><button type="button" class="kt-b" data-toy="kaiten_step" data-d="-1" style="min-width:84px;min-height:44px;border:1.5px solid var(--ink);border-radius:8px;background:var(--box);cursor:pointer;color:inherit">回す数 −1</button><button type="button" class="kt-b" data-toy="kaiten_step" data-d="1" style="min-width:84px;min-height:44px;border:1.5px solid var(--ink);border-radius:8px;background:var(--box);cursor:pointer;color:inherit">回す数 +1</button></div></div><p class="rule">盤の内の輪を <b>${d.k}</b> 回し、上の字を、外の輪から探して、向かい合った内の字に読みかえる</p>`
};

// 歯車の列：左の歯車を回すと、となりは逆に回る。指定の向きの歯車の字を左から読む
const GEARS = ['gear_s', 'gear_m', 'gear_l', 'gear_blue'];
const haguruma2 = {
  id: 'hagurumaretsu', name: '歯車の列', tier: 'small', lv: 1, ok: okLen(2, 4),
  gen(ans, R, { K }) {
    const a = K.chars(ans), G = POOL(K.G);
    if (new Set(a).size !== a.length) return null;
    const right = R() < 0.5, n = right ? a.length * 2 - 1 + R.int(0, 1) : a.length * 2 + R.int(0, 1) - 0;
    const want = i => (i % 2 === 0) === right; // 左端は右回り
    const rest = R.shuffle(G.filter(x => !a.includes(x)));
    let ai = 0, ri = 0;
    const letters = [...Array(n)].map((_, i) => (want(i) && ai < a.length ? a[ai++] : rest[ri++]));
    if (ai !== a.length) return null;
    return { right, letters, g: letters.map(() => R.pick(GEARS)) };
  },
  solve: d => [d.letters.filter((_, i) => (i % 2 === 0) === d.right).join('')],
  hints: (d, ans) => ['左はしの歯車は右回り。となりあう歯車は、逆に回る。', `${d.right ? '右' : '左'}回りになる歯車を、左から数えて探す。`, first(ans, [...ans].length)],
  view: (d, h) => `${GEAR_CSS}<div data-toybox data-links="${d.letters.slice(1).map(() => 1).join(',')}" class="gr-box memo">${d.letters.map((c, i) => `<span class="gr-g">${gearEl(d.g[i], i === 0, 'hagurumaretsu_turn')}<strong>${h.esc(c)}</strong></span>${i < d.letters.length - 1 ? '<span class="gr-l"><b>⇄</b></span>' : ''}`).join('')}</div>
    <p class="rule">点線の歯車（左はし）を押すと回る。いちばん左の歯車は <b>右回り</b>（時計の針と同じ向き）。<b>${d.right ? '右' : '左'}回り</b>になる歯車の字を、左から順に読む</p>`
};

// パイプの分かれ道：T字の弁ごとに、上か下かを指示どおりに進み、通った出口の字を読む
const paipu = {
  id: 'paipu', name: 'パイプの分かれ道', tier: 'small', lv: 1, ok: okLen(2, 4),
  gen(ans, R, { K }) {
    const a = K.chars(ans), G = POOL(K.G);
    if (new Set(a).size !== a.length) return null;
    const rest = R.shuffle(G.filter(x => !a.includes(x)));
    const cells = a.map((c, i) => { const up = R() < 0.5; return { up, u: up ? c : rest[i], d: up ? rest[i + 4] : c }; });
    return { cells };
  },
  solve: d => [d.cells.map(x => (x.up ? x.u : x.d)).join('')],
  hints: (d, ans) => ['指示どおり、分かれ道ごとに上か下の出口へ進む。', '通った出口に書かれた字を、順に読む。', first(ans, [...ans].length)],
  view: (d, h) => `<style>.pp-x{display:block;min-width:44px;min-height:30px;line-height:30px;border:1.5px solid var(--line);border-radius:6px;background:var(--box)}.pp-x.wet{background:#9fd3f7;border-color:#2b7bd6;color:#0b3a66}.pp-x.dry{opacity:.35}.pp-v{display:inline-block;transition:transform .3s}</style><div class="memo" style="text-align:center;white-space:nowrap;overflow-x:auto">${spr('pipe_source', 54)}${d.cells.map(x => `<span class="pp-c" data-st="" style="display:inline-block;vertical-align:middle;text-align:center;margin:0 4px"><span class="pp-x pp-up"><strong>${h.esc(x.u)}</strong></span><button type="button" data-toy="paipu_flip" aria-label="分かれ道を切りかえる" style="background:none;border:0;padding:0;min-width:44px;min-height:44px;cursor:pointer"><span class="pp-v">${spr('pipe_t', 54)}</span></button><span class="pp-x pp-dn"><strong>${h.esc(x.d)}</strong></span></span>`).join('')}${spr('pipe_goal', 54)}</div>
    <p class="rule">水の通る道：${d.cells.map(x => `<b>${x.up ? '上' : '下'}</b>`).join('→')}。T字の弁を押すと、水の出る口が切りかわる。通った出口の字を、順に読む</p>`
};

export default [tonari, irodai, kagiana, haguruma, yajirushi, sugoroku, suji, tenki, robot, kagikazu, kaiten, haguruma2, paipu];
