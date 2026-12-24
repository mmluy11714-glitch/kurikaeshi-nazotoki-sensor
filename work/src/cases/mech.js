// 本編（舞台ごとに作り込んだ物語）で使う謎のしかけ。どれも「その場所にある物」が手がかりになる。
// 1つのしかけ＝ { id, ok(ans,ctx), gen(ans,R,ctx,lv,th), solve(d,ctx), view(d,h,th), hints(d,ans,th) }
//   lv：1やさしい 2ふつう 3むずかしい　th：舞台側の言いかえ（物の名前・絵・文）
//   solve は盤に出ている情報だけから答えを全部出す（1つに決まることの検算に使う）
// 字は14px以上、幅は328pxまでに収める（スマホで縮めずに読めるように）
import { TOYS } from '../ui/toy.js';
const uniq = a => [...new Set(a)];
const len = (a, b) => (w, { K }) => K.ok(w) && [...w].length >= a && [...w].length <= b;
const fill = (R, K, ban, n) => R.shuffle(K.G.slice(0, 45).filter(c => !ban.includes(c))).slice(0, n);
// 紙の呼び名は、問いの文に出ている言い方にそろえる
export const slip = th => ((th && th.ask) || '').match(/レシート|控え|伝票|$/)[0] || 'レシート';
export const head = ans => `答えは「${[...ans][0]}」で始まる${[...ans].length}文字。`;
const svg = (w, h, body, label) => `<svg class="cs-svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${label}">${body}</svg>`;
const say = t => `<p class="cs-say">${t}</p>`;

// ---- 1. 地層：札つきの物を、古い順（下の層から）に読む。ふつう以上は断層があり、右側の地面がずれている（高さでなく層の模様で比べる） ----
const LAYER = ['#c9a26b', '#8f6b4a', '#d9c6a0', '#a9745a', '#7d8a72', '#e0b98a', '#6f6a7c', '#b9a58c', '#94785c'];
const layerPat = (k, x, y, w, h) => {
  const o = []; const ink = 'rgba(30,20,10,.42)';
  if (k % 9 === 0) for (let i = 0; i < 9; i++) o.push(`<circle cx="${x + 9 + i * 17}" cy="${y + (i % 2 ? h * 0.3 : h * 0.7)}" r="2.2" fill="${ink}"/>`);
  if (k % 9 === 1) for (let i = 1; i < 4; i++) o.push(`<path d="M${x} ${y + h * i / 4}h${w}" stroke="${ink}" stroke-width="1.4"/>`);
  if (k % 9 === 2) o.push(`<path d="M${x} ${y + h / 2}${'q9 -9 18 0t18 0'.repeat(Math.floor(w / 36))}" fill="none" stroke="${ink}" stroke-width="1.8"/>`);
  if (k % 9 === 3) for (let i = 0; i < 10; i++) o.push(`<path d="M${x + 6 + i * 15} ${y + h - 6}l8 ${-h + 12}" stroke="${ink}" stroke-width="1.6"/>`);
  if (k % 9 === 4) for (let i = 0; i < 8; i++) o.push(`<rect x="${x + 6 + i * 19}" y="${y + h / 2 - 4}" width="9" height="8" fill="none" stroke="${ink}" stroke-width="1.5"/>`);
  if (k % 9 === 5) for (let i = 0; i < 9; i++) o.push(`<path d="M${x + 6 + i * 17} ${y + h / 2 + 4}l4 -8l4 8z" fill="${ink}"/>`);
  if (k % 9 === 6) for (let i = 0; i < 10; i++) o.push(`<path d="M${x + 5 + i * 15} ${y + 8}l8 8m0 -8l-8 8" stroke="${ink}" stroke-width="1.5"/>`);
  if (k % 9 === 7) for (let i = 0; i < 5; i++) o.push(`<ellipse cx="${x + 17 + i * 31}" cy="${y + h / 2}" rx="10" ry="4" fill="none" stroke="${ink}" stroke-width="1.5"/>`);
  return o.join('');
};
const strata = {
  id: 'strata', ok: len(3, 6),
  gen(ans, R, { K }, lv, th) {
    const a = [...ans], L = a.length, M = Math.max(7, L + 2), s = lv === 1 ? 0 : R.int(2, 3), pat = R.shuffle([...LAYER.keys()]).slice(0, M);
    for (let t = 0; t < 200; t++) {
      const lay = R.shuffle([...Array(M).keys()]).slice(0, L).sort((x, y) => y - x); // 下（古い）から
      const it = lay.map((j, k) => ({ ch: a[k], j, side: s ? (j > M - 1 - s ? 0 : R.int(0, 1)) : R.int(0, 1) }));
      if (s && new Set(it.map(x => x.side)).size < 2) continue;
      const row = x => x.j + (x.side ? s : 0), byH = it.slice().sort((x, y) => row(y) - row(x) || x.side - y.side).map(x => x.ch).join('');
      if (s && byH === ans) continue; // 断層に気づかなくても読めるものは作らない
      if (it.some((x, i) => it.some((y, k) => i < k && row(x) === row(y) && x.side === y.side))) continue;
      // まぎれ：札はあるが種類の違う物（空いている所に）
      const dec = []; const used = new Set(it.map(x => row(x) + ',' + x.side));
      for (const c of fill(R, K, a, lv === 1 ? 1 : 2)) for (let q = 0; q < 20; q++) { const r = R.int(s, M - 1), side = R.int(0, 1); if (used.has(r + ',' + side)) continue; used.add(r + ',' + side); dec.push({ ch: c, j: r - (side ? s : 0), side }); break; }
      return { M, s, pat, it: R.shuffle(it), dec };
    }
    return null;
  },
  solve: d => [d.it.slice().sort((x, y) => y.j - x.j).map(x => x.ch).join('')],
  hints: (d, ans, th) => [th.hint1 || '古い物ほど、深い所に埋まっている。', d.s ? '真ん中のひび割れで、右側の地面がまるごと落ちている。高さではなく、層の模様で比べる。' : 'いちばん下の層から、上へ向かって読む。', head(ans)],
  view(d, h, th) {
    const W = 322, rh = 38, H = d.M * rh, half = W / 2 - 3, o = [];
    for (const side of [0, 1]) for (let r = 0; r < d.M; r++) {
      const j = side ? r - d.s : r, x = side ? W / 2 + 3 : 0, y = r * rh;
      if (j < 0) o.push(`<rect x="${x}" y="${y}" width="${half}" height="${rh}" fill="#6d8f56"/><path d="M${x} ${y + 12}${'l6 -7l6 7'.repeat(13)}" fill="none" stroke="#3f5a33" stroke-width="1.5"/>`);
      else o.push(`<rect x="${x}" y="${y}" width="${half}" height="${rh}" fill="${LAYER[d.pat[j]]}"/>${layerPat(d.pat[j], x, y, half, rh)}`);
    }
    if (d.s) o.push(`<path d="M${W / 2} 0l-3 ${H * 0.3}l6 ${H * 0.2}l-5 ${H * 0.25}l3 ${H * 0.25}" stroke="#2b1d12" stroke-width="5" fill="none"/>`); else o.push(`<rect x="${W / 2 - 3}" y="0" width="6" height="${H}" fill="rgba(0,0,0,.12)"/>`);
    const put = (x, ic, main) => { const r = x.j + (x.side ? d.s : 0), cx = (x.side ? W / 2 + 3 : 0) + half / 2, y = r * rh; o.push(`<g><rect x="${cx - 34}" y="${y + 3}" width="68" height="${rh - 6}" rx="8" fill="#fffdf6" stroke="#2b1d12" stroke-width="1.5"/><text x="${cx - 15}" y="${y + rh / 2 + 7}" font-size="19" text-anchor="middle">${ic}</text><text x="${cx + 15}" y="${y + rh / 2 + 7}" font-size="19" font-weight="700" fill="#22262e" text-anchor="middle">${h.esc(x.ch)}</text></g>`); void main; };
    d.it.forEach(x => put(x, th.ic || '🦴', true)); d.dec.forEach(x => put(x, th.dec || '🌿', false));
    return say(th.ask || `${th.ic || '🦴'}の札だけを、古いものから順に。`) + svg(W, H, o.join(''), '地層の断面');
  }
};

// ---- 2. くるった時計：札に書かれた「進み・おくれ」を直してから、大きな文字盤の字を読む ----
const hand = (cx, cy, deg, l, w) => { const a = (deg - 90) * Math.PI / 180; return `<path d="M${cx} ${cy}L${(cx + Math.cos(a) * l).toFixed(1)} ${(cy + Math.sin(a) * l).toFixed(1)}" stroke="#22262e" stroke-width="${w}" stroke-linecap="round"/>`; };
const clocks = {
  id: 'clocks', ok: len(3, 6),
  gen(ans, R, { K }, lv) {
    const a = [...ans], set = uniq(a), face = R.shuffle(set.concat(fill(R, K, set, 12 - set.length)));
    for (let t = 0; t < 100; t++) {
      const cs = a.map(c => { const h = face.indexOf(c), off = R.pick(lv === 1 ? [0, 1, 1, -1] : lv === 2 ? [1, 2, 3, -1, -2, -3] : [2, 3, 4, 5, -2, -3, -4, -5]); return { h: ((h + off) % 12 + 12) % 12, off }; });
      if (cs.map(c => face[c.h]).join('') === ans) continue;
      if (lv > 1 && (cs.every(c => c.off > 0) || cs.every(c => c.off < 0))) continue;
      return { face, cs };
    }
    return null;
  },
  solve: d => [d.cs.map(c => d.face[((c.h - c.off) % 12 + 12) % 12]).join('')],
  hints: (d, ans) => ['小さな時計は、どれも正しい時刻を指していない。下の札に、どれだけくるっているかが書いてある。', '「進んでいる」時計は、本当の時刻がもっと前。「おくれている」時計は、もっと後。直した時刻を、大きな文字盤で読む。', head(ans)],
  view(d, h, th) {
    const c = 98, o = [`<circle cx="${c}" cy="${c}" r="94" fill="#fffdf6" stroke="#5a3a24" stroke-width="6"/>`];
    d.face.forEach((ch, i) => { const a = (i * 30 - 90) * Math.PI / 180, x = c + Math.cos(a) * 72, y = c + Math.sin(a) * 72; o.push(`<text x="${x.toFixed(1)}" y="${(y + 8).toFixed(1)}" font-size="22" font-weight="700" fill="#22262e" text-anchor="middle">${h.esc(ch)}</text>`); });
    o.push(`<text x="${c}" y="${c - 28}" font-size="13" fill="#6b5d4b" text-anchor="middle">12時の位置↑</text><circle cx="${c}" cy="${c}" r="5" fill="#5a3a24"/>`);
    const small = d.cs.map((k, i) => `<div class="cs-ck">${svg(64, 64, `<circle cx="32" cy="32" r="29" fill="#fffdf6" stroke="#5a3a24" stroke-width="3"/>${[...Array(12).keys()].map(q => { const a = q * Math.PI / 6; return `<circle cx="${(32 + Math.sin(a) * 23).toFixed(1)}" cy="${(32 - Math.cos(a) * 23).toFixed(1)}" r="${q % 3 ? 1.2 : 2.2}" fill="#5a3a24"/>`; }).join('')}${hand(32, 32, k.h * 30, 14, 4.5)}${hand(32, 32, 0, 22, 2.5)}`, `${i + 1}つめの時計`)}<small>${k.off === 0 ? '正しい' : `${Math.abs(k.off)}時間<br>${k.off > 0 ? '進み' : 'おくれ'}`}</small></div>`).join('');
    return say(th.ask || '左の時計から順に、本当の時刻を読む。') + svg(196, 196, o.join(''), '字の書かれた大きな文字盤') + `<div class="cs-cks">${small}</div>`;
  }
};

// ---- 3. 弦（鐘・管）：長い（大きい）ほど低い音。曲の音の高さから、どの弦かを読む ----
const strings = {
  id: 'strings', ok: (w, c) => len(3, 6)(w, c) && uniq([...w]).length >= 3,
  gen(ans, R, { K }, lv) {
    const a = [...ans], set = uniq(a), m = Math.min(8, Math.max(set.length, lv === 1 ? 4 : 6));
    const chs = R.shuffle(set.concat(fill(R, K, set, m - set.length)));      // chs[r]＝低い方から r 番目の音の字
    const pos = R.shuffle([...Array(m).keys()]);                              // 左から並ぶ順
    if (pos.every((x, i) => i === 0 || x > pos[i - 1])) return null;
    return { m, bars: pos.map(r => ({ r, ch: chs[r] })), tune: a.map(c => chs.indexOf(c)) };
  },
  solve: d => { const by = d.bars.slice().sort((x, y) => x.r - y.r); return [d.tune.map(r => by[r].ch).join('')]; },
  hints: (d, ans, th) => { const [nm, big] = th.shape === 'bell' ? ['ベル', '大き'] : th.shape === 'pipe' ? ['管', '長'] : ['弦', '長']; return [th.hint1 || `楽譜の点は、上にあるほど高い音。${nm}の${big}さと、音の高さには関係がある。`, th.hint2 || `いちばん${big}い${nm}が、いちばん低い音。${big}い順に並べれば、下の線から順に当てはまる。`, head(ans)]; },
  view(d, h, th) {
    const m = d.m, W = 322, gx = W / m, H1 = 150, col = i => ['#b5523b', '#c98a2b', '#6f8f4e', '#3f7f86', '#4d62a3', '#7a4f95', '#a34d74', '#5b5b5b'][i % 8];
    const L = r => 114 - r * (82 / Math.max(1, m - 1));
    const s1 = d.bars.map((b, i) => { const x = gx * i + gx / 2; return `<g data-tones="${b.r}"><rect x="${x - 17}" y="0" width="34" height="${H1}" fill="transparent"/>${th.shape === 'bell' ? `<path d="M${x} 6v8" stroke="#5a3a24" stroke-width="2"/><path d="M${x - L(b.r) / 8} ${14 + L(b.r) / 2.4}q0 ${-L(b.r) / 2.4} ${L(b.r) / 8} ${-L(b.r) / 2.4}q${L(b.r) / 8} 0 ${L(b.r) / 8} ${L(b.r) / 2.4}z" fill="${col(i)}" stroke="#2b1d12"/>` : `<path d="M${x} 6v${L(b.r)}" stroke="${col(i)}" stroke-width="${th.shape === 'pipe' ? 13 : 4}" stroke-linecap="round"/>`}<rect x="${x - 15}" y="${H1 - 30}" width="30" height="28" rx="6" fill="#fffdf6" stroke="#2b1d12"/><text x="${x}" y="${H1 - 9}" font-size="19" font-weight="700" fill="#22262e" text-anchor="middle">${h.esc(b.ch)}</text></g>`; }).join('');
    const rh = 17, H2 = m * rh + 14, nx = 280 / d.tune.length;
    const s2 = [...Array(m).keys()].map(r => `<path d="M14 ${H2 - 14 - r * rh}H308" stroke="#b9a58c" stroke-width="1.4"/>`).join('') + d.tune.map((r, i) => `<circle cx="${28 + nx * i + nx / 2 - 6}" cy="${H2 - 14 - r * rh}" r="8" fill="#22262e"/>`).join('');
    return say(th.ask || '残された曲を、この弦でひく。') + svg(W, H1, `<rect x="0" y="0" width="${W}" height="7" rx="3" fill="#5a3a24"/>` + s1, th.shape === 'bell' ? '大きさのちがうベル' : th.shape === 'pipe' ? '長さのちがう管' : '長さのちがう弦') + `<div class="cs-score"><small>↑高い音</small>${svg(322, H2, s2, '曲の音の高さ')}<small>↓低い音</small></div><p class="cs-c"><button type="button" class="cs-btn" data-tones="${d.tune.join(',')}">♪ 曲を聞く</button></p>`;
  }
};

// ---- 4. ひとりぼっち：同じ柄の仲間がいない物だけを拾う ----
const HUE = ['#c4513a', '#3f6fae', '#d8a02d', '#5c8f4a'];
function token(sh, col, pat, id) {
  const f = HUE[col], ink = '#22262e';
  const body = { wing: '<path d="M30 22q-20-20-26-4q-2 14 22 12q-16 6-10 16q8 6 14-14q6 20 14 14q6-10-10-16q24 2 22-12q-6-16-26 4z"/>', fish: '<path d="M6 26q18-24 38 0l12-11v22l-12-11q-20 24-38 0z"/>', leaf: '<path d="M30 2q26 18 0 48q-26-30 0-48z"/>', kite: '<path d="M30 2l20 20l-20 28l-20-28z"/>', shoe: '<path d="M8 10q8 7 17 1q5 13 23 17q7 3 6 14h-46q-5-15 0-32z"/>', book: '<path d="M10 5h34q5 0 5 5v36h-39q-5 0-5-5v-31q0-5 5-5zM6 41q1-5 7-5h36"/>', cup: '<path d="M10 10h36v18q-4 18-18 18q-14 0-18-18zM46 16q12 2 0 14"/>' }[sh] || '';
  const p = pat === 0 ? '' : pat === 1 ? [[16, 18], [44, 18], [22, 36], [38, 36], [30, 26]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.4" fill="#fffdf6"/>`).join('') : `<g stroke="#fffdf6" stroke-width="3">${[12, 22, 32, 42].map(y => `<path d="M0 ${y}H60"/>`).join('')}</g>`;
  return `<svg viewBox="0 0 60 54" width="52" height="46" aria-hidden="true"><defs><clipPath id="${id}">${body}</clipPath></defs><g fill="${f}" stroke="${ink}" stroke-width="1.6">${body}</g><g clip-path="url(#${id})">${p}</g></svg>`;
}
let tokN = 0;
const singles = {
  id: 'singles', ok: len(3, 6),
  gen(ans, R, { K }, lv) {
    const a = [...ans], L = a.length, P = Math.floor(((lv === 1 ? 12 : 16) - L) / 2) + (L % 2 && lv > 1 ? 0 : 0), all = [];
    for (let c = 0; c < 4; c++) for (let p = 0; p < 3; p++) all.push([c, p]);
    if (L + P > 12) return null;
    const des = R.shuffle(all), sg = des.slice(0, L), pr = des.slice(L, L + P), n = L + P * 2;
    const at = R.shuffle([...Array(n).keys()]).slice(0, L).sort((x, y) => x - y), cells = Array(n).fill(null);
    at.forEach((q, k) => { cells[q] = { c: sg[k][0], p: sg[k][1], ch: a[k] }; });
    const dc = R.shuffle(fill(R, K, [], P * 2)), ps = R.shuffle(pr.concat(pr)); let k = 0;
    cells.forEach((x, i) => { if (!x) { cells[i] = { c: ps[k][0], p: ps[k][1], ch: dc[k] }; k++; } });
    return { cells };
  },
  solve: d => { const n = {}; d.cells.forEach(x => { n[x.c + ',' + x.p] = (n[x.c + ',' + x.p] || 0) + 1; }); return [d.cells.filter(x => n[x.c + ',' + x.p] === 1).map(x => x.ch).join('')]; },
  hints: (d, ans) => ['よく似ていても、色と柄の両方がそろわなければ、同じ仲間ではない。', '同じ物が2つある組を消していく（押すと印がつく）。相手のいない物だけが残る。', head(ans)],
  view(d, h, th) {
    return say(th.ask || '仲間のいないものだけを、上の段の左から。') + `<div class="cs-grid4">${d.cells.map(x => `<button type="button" class="cs-tok" data-toy="cs_dim" aria-label="飾り ${h.esc(x.ch)}">${token(th.shape || 'wing', x.c, x.p, 'tk' + (tokN++))}<b>${h.esc(x.ch)}</b></button>`).join('')}</div>`;
  }
};
TOYS.cs_dim = el => el.classList.toggle('dim');

// ---- 5. 値段：レシートの合計から1つずつの値段を割り出し、値札の字を読む ----
function priceSols(d, cap = 2) {
  const out = [], n = d.k, v = Array(n).fill(0), used = new Set();
  const rc = d.rec.map(r => ({ it: r.it, sum: r.sum, last: Math.max(...r.it) }));
  const go = i => { if (out.length >= cap) return; if (i === n) { out.push(v.slice()); return; } for (const x of d.tags.map(t => t[0])) { if (used.has(x)) continue; v[i] = x; if (rc.some(r => r.last === i && r.it.reduce((s, q) => s + v[q], 0) !== r.sum)) continue; used.add(x); go(i + 1); used.delete(x); } };
  go(0); return out;
}
// ヒント2：この盤で、最初に手をつけられる行を言う（同じ品だけの行 → 1品だけちがう2行 → 値札の組み合わせがいちばん少ない行）
export const priceWays = (d, r) => { const it = uniq(r.it), tg = d.tags.map(t => t[0]); let n = 0; const go = (i, s, us) => { if (i === it.length) { if (s === r.sum) n++; return; } const c = r.it.filter(x => x === it[i]).length; for (const x of tg) if (!us.includes(x)) go(i + 1, s + x * c, us.concat(x)); }; go(0, 0, []); return n; };
export const priceDiff = d => { for (const a of d.rec) for (const b of d.rec) { if (a === b) continue; const x = a.it.slice(), y = []; b.it.forEach(i => { const k = x.indexOf(i); if (k < 0) y.push(i); else x.splice(k, 1); }); if (x.length < a.it.length && x.length === 1 && y.length < 2 && a.sum > b.sum) return [a, b, y.length]; } return null; };
function priceStep(d, th) {
  const u = th.unit || '枚', one = d.rec.find(r => uniq(r.it).length === 1); if (one) return `合計${one.sum}${u}の行は、同じ品だけ。${one.it.length}で割ると、その品の値段が出る。`;
  const f = priceDiff(d); if (f) return `合計${f[0].sum}${u}の行と${f[1].sum}${u}の行をくらべる。同じ品を消すと、${f[2] ? '残った2つの品の、値段の差が分かる' : '残った品の値段が分かる'}。`;
  const m = d.rec.map(r => [priceWays(d, r), r]).sort((a, b) => a[0] - b[0])[0]; return `合計${m[1].sum}${u}の行から考える。値札の数字を当てはめると、合う組み合わせは${m[0]}通りしかない。`;
}
const price = {
  id: 'price', ok: (w, c) => len(3, 6)(w, c) && uniq([...w]).length <= 5 && uniq([...w]).length >= 3,
  gen(ans, R, { K }, lv, th) {
    const a = [...ans], set = uniq(a), k = set.length, m = k + (lv === 1 ? 1 : 2);
    const nums = R.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, m), pr = nums.slice(0, k), ics = R.shuffle((th.ics || ['🧸', '🦖', '🦋', '🔑', '📕', '🎈']).slice()).slice(0, k), dec = fill(R, K, set, m - k);
    const tags = set.map((c, i) => [pr[i], c]).concat(dec.map((c, i) => [nums[k + i], c])).sort((x, y) => x[0] - y[0]);
    for (let t = 0; t < 60; t++) {
      const d = { k, ics, tags, rec: [], bag: a.map(c => set.indexOf(c)) };
      while (d.rec.length < k + 1 && priceSols(d).length !== 1) { const q = R.pick(lv === 1 ? [2, 2] : [2, 2, 3]), it = [...Array(q)].map(() => R.int(0, k - 1)).sort((x, y) => x - y); if (d.rec.some(r => r.it.join() === it.join())) continue; if (lv > 1 && uniq(it).length === 1 && d.rec.some(r => uniq(r.it).length === 1)) continue; d.rec.push({ it, sum: it.reduce((s, x) => s + pr[x], 0) }); }
      if (priceSols(d).length !== 1) continue;
      for (let i = d.rec.length - 1; i >= 0; i--) { const e = { ...d, rec: d.rec.filter((_, j) => j !== i) }; if (e.rec.length && priceSols(e).length === 1) d.rec = e.rec; }
      if (d.rec.length > 5) continue;
      d.rec = R.shuffle(d.rec); return d;
    }
    return null;
  },
  solve: d => uniq(priceSols(d, 50).map(v => d.bag.map(i => (d.tags.find(t => t[0] === v[i]) || [])[1]).join(''))),
  hints: (d, ans, th) => [th.hint1 || slip(th) + 'の合計から、1つの値段を割り出す。値段は、値札の中のどれか。ちがう品は、ちがう値段。', priceStep(d, th), head(ans)],
  view(d, h, th) {
    return say(th.ask || 'かごの品を、値札の字で読む。') + `<div class="cs-recs">${d.rec.map(r => `<div class="cs-rec">${r.it.map(i => `<span>${d.ics[i]}</span>`).join('<i>＋</i>')}<b>${r.sum}${th.unit || '枚'}</b></div>`).join('')}</div>
      <p class="cs-lab">${th.tag || '値札'}</p><div class="cs-tags">${d.tags.map(t => `<span><b>${h.esc(t[1])}</b><small>${t[0]}${th.unit || '枚'}</small></span>`).join('')}</div>
      <p class="cs-lab">${th.bag || 'かごの中'}</p><div class="cs-bag">${d.bag.map(i => `<span>${d.ics[i]}</span>`).join('<i>→</i>')}</div>`;
  }
};

// ---- 6. 色の光：同じ色の光を当てると、その色の字は見えなくなる ----
const LC = [['赤', '#c43d2f', '●'], ['青', '#2f62b5', '◆'], ['黄', '#b98500', '▲'], ['緑', '#35803f', '■']];
const lampLeft = (d, mask) => d.cells.filter(x => !(mask >> x.c & 1)).map(x => x.ch).join('');
const lamp = {
  id: 'lamp', ok: len(3, 6),
  gen(ans, R, ctx, lv) {
    const { K, dict } = ctx, a = [...ans], L = a.length, C = lv === 1 ? 3 : 4;
    if (!dict.has(ans) && !(ctx.words && ctx.words.has(ans))) return null; // 残った字は言葉でないと決められない（二重の謎の、並びだけの言葉では作れない）
    for (let t = 0; t < 200; t++) {
      const off = R.shuffle([...Array(C).keys()]).slice(0, lv === 1 ? 1 : 2), on = [...Array(C).keys()].filter(c => !off.includes(c));
      const n = lv === 1 ? 9 : 16; if (n - L < off.length * 2) return null;
      const at = R.shuffle([...Array(n).keys()]).slice(0, L).sort((x, y) => x - y), dc = fill(R, K, a, n - L), cells = []; let k = 0;
      for (let i = 0; i < n; i++) { const j = at.indexOf(i); cells.push(j >= 0 ? { ch: a[j], c: R.pick(on) } : { ch: dc[k], c: off[k++ % off.length] }); }
      if (on.some(c => !cells.some(x => x.c === c))) continue;
      const d = { C, n: L, cells };
      if (this.solve(d, ctx).length !== 1) continue;
      // 字数だけでは決まらないよう、同じ字数が残る当て方がほかにもあるものを、ふつう以上では先に選ぶ
      const same = [...Array(1 << C).keys()].filter(m => [...lampLeft(d, m)].length === L).length;
      if (lv > 1 && same < 2 && t < 120) continue;
      void dict; return d;
    }
    return null;
  },
  // 残った字がちょうど n 字で、言葉になる当て方（辞書か、この場所の言葉）
  solve: (d, ctx) => uniq([...Array(1 << d.C).keys()].map(m => lampLeft(d, m)).filter(w => [...w].length === d.n && (ctx.dict.has(w) || (ctx.words && ctx.words.has(w))))),
  hints: (d, ans) => ['ボタンで光を当てると、同じ色の字が光にまぎれて見えなくなる。いくつ同時に当ててもよい。', `残る字が、ちょうど${d.n}つになる当て方を探す。その中で、言葉になるものは1つだけ。`, head(ans)],
  view(d, h, th) {
    return say((th.ask || 'この石は、{n}文字の名を持つ。').replace('{n}', d.n)) + `<div class="cs-lamp" data-lampbox><div class="cs-lgrid" style="grid-template-columns:repeat(${d.cells.length === 9 ? 3 : 4},56px)">${d.cells.map(x => `<span data-c="${x.c}" style="--c:${LC[x.c][1]}"><i>${LC[x.c][2]}</i>${h.esc(x.ch)}</span>`).join('')}</div>
      <div class="cs-lbtn">${[...Array(d.C).keys()].map(c => `<button type="button" class="cs-btn" data-toy="cs_lamp" data-c="${c}" aria-pressed="false" style="--c:${LC[c][1]}"><i>${LC[c][2]}</i>${LC[c][0]}の光</button>`).join('')}</div></div>`;
  }
};
TOYS.cs_lamp = el => {
  const on = el.getAttribute('aria-pressed') !== 'true', box = el.closest('[data-lampbox]'); el.setAttribute('aria-pressed', String(on));
  box.querySelectorAll(`.cs-lgrid [data-c="${el.dataset.c}"]`).forEach(x => x.classList.toggle('gone', on));
};

// ---- 7. さかさの絵：絵のかけ方で、読む字が変わる（見本から気づく） ----
export const PIC = Object.entries({ 'りんご': '🍎', 'ねこ': '🐱', 'いぬ': '🐶', 'さかな': '🐟', 'さくら': '🌸', 'いちご': '🍓', 'らいおん': '🦁', 'うさぎ': '🐰', 'くるま': '🚗', 'かめ': '🐢', 'たこ': '🐙', 'かに': '🦀', 'すいか': '🍉', 'ばなな': '🍌', 'かえる': '🐸', 'さる': '🐵', 'うし': '🐮', 'にわとり': '🐔', 'きりん': '🦒', 'めがね': '👓', 'つき': '🌙', 'ほし': '⭐', 'ゆきだるま': '⛄', 'はさみ': '✂️', 'くつ': '👟', 'ひこうき': '✈️', 'きのこ': '🍄', 'おにぎり': '🍙', 'とまと': '🍅', 'にんじん': '🥕', 'なす': '🍆', 'ふくろう': '🦉', 'はち': '🐝', 'かたつむり': '🐌', 'れもん': '🍋', 'みみ': '👂', 'くつした': '🧦', 'たいよう': '☀️', 'ひまわり': '🌻', 'みかん': '🍊', 'もも': '🍑', 'いす': '🪑', 'はしご': '🪜', 'しか': '🦌', 'おおかみ': '🐺', 'うま': '🐴', 'ひつじ': '🐑', 'とら': '🐯', 'ねずみ': '🐭', 'きつね': '🦊', 'いのしし': '🐗', 'くり': '🌰', 'えび': '🦐', 'いか': '🦑', 'くじら': '🐳', 'いるか': '🐬', 'おうかん': '👑', 'ふね': '🚢', 'ろけっと': '🚀', 'ろぼっと': '🤖', 'てがみ': '✉️', 'やま': '⛰️', 'あり': '🐜', 'ほん': '📕', 'むし': '🐛', 'せっけん': '🧼', 'そり': '🛷', 'へび': '🐍', 'めだま': '👀', 'よっと': '⛵', 'えんぴつ': '✏️', 'けーき': '🍰', 'ちょう': '🦋', 'まめ': '🫘', 'なみ': '🌊', 'こおり': '🧊' , 'てぶくろ': '🧤', 'はーと': '❤️', 'ひよこ': '🐤', 'こあら': '🐨', 'わに': '🐊', 'ろうそく': '🕯️', 'くま': '🐻', 'かさ': '☂️', 'ゆびわ': '💍', 'さぼてん': '🌵', 'ふうせん': '🎈', 'でんわ': '☎️', 'とうもろこし': '🌽', 'へりこぷたー': '🚁', 'めろん': '🍈', 'ぶどう': '🍇', 'らくだ': '🐪', 'ぴあの': '🎹', 'ちーず': '🧀', 'りす': '🐿️', 'ぺんぎん': '🐧' })
  // 使わない絵：呼び名が割れるもの（車と自動車、王冠とかんむり など）と、さかさにしても見分けにくいもの（はしご・花・ななめの物 など）
  .filter(([k]) => !['まめ', 'ほし', 'ひまわり', 'たいよう', 'つき', 'はさみ', 'みかん', 'めだま', 'くり', 'なみ', 'こおり', 'ほん', 'むし', 'せっけん', 'へび', 'めがね', 'くるま', 'うま', 'おおかみ', 'おうかん', 'てがみ', 'よっと', 'くつ', 'はち', 'ちょう', 'はしご', 'さくら', 'えんぴつ', 'にんじん', 'ひこうき', 'ろけっと', 'めろん', 'ちーず', 'あり', 'れもん', 'しか', 'にわとり'].includes(k));
// 絵の名前の字数を丸で示す（車＝くるま・じどうしゃ のように、呼び名が割れるのを防ぐ）
// 名前の字数だけの丸。at（0から）を渡すと、読む字の丸を塗る
export const picLen = (w, at = -1) => `<small class="cs-len" aria-hidden="true">${[...w].map((_, i) => `<i${i === at ? ' class="on"' : ''}></i>`).join('')}</small>`;
const picCh = (w, up) => (up ? [...w][0] : [...w].pop());
// 上下を返しても、返したと分からない絵（魚は反対向きに見え、丸い物は変わらない）。さかさには掛けない
const FLAT = new Set(['さかな', 'たいよう', 'ひまわり', 'みかん', 'ほし', 'さくら', 'てがみ', 'せっけん', 'はしご', 'えんぴつ', 'つき', 'れもん', 'ほん', 'めだま', 'めがね', 'もも', 'とまと', 'ほね', 'こおり', 'はさみ', 'ひこうき', 'なす', 'ばなな', 'にんじん', 'えび', 'へび', 'むし', 'とうもろこし']);
const frames = {
  id: 'frames', ok: (w, c) => len(3, 6)(w, c) && [...w].every(ch => PIC.some(([k]) => picCh(k, 1) === ch || (!FLAT.has(k) && picCh(k, 0) === ch))),
  gen(ans, R, { K }) {
    const used = new Set(), a = [...ans], pics = [];
    for (let t = 0; t < 60; t++) {
      pics.length = 0; used.clear();
      for (const ch of a) { const o = R.shuffle(PIC.flatMap(([k, e]) => [1, 0].filter(u => (u || !FLAT.has(k)) && picCh(k, u) === ch && !used.has(k) && k !== ans).map(u => ({ w: k, e, up: u })))); if (!o.length) break; const pk = o.find(x => x.up !== (pics.length % 2)) || o[0]; pics.push(pk); used.add(pk.w); }
      if (pics.length === a.length && pics.some(p => p.up) && pics.some(p => !p.up)) break;
    }
    if (pics.length !== a.length || !pics.some(p => !p.up) || !pics.some(p => p.up)) return null;
    // 見本：同じ絵を、ふつうの向きと、さかさの向きで1枚ずつ
    const ex = R.shuffle(PIC.filter(([k]) => !used.has(k) && !FLAT.has(k) && k !== ans && K.ok(k) && [...k].length >= 3 && picCh(k, 1) !== picCh(k, 0)))[0];
    return { pics, ex: { w: ex[0], e: ex[1] } };
  },
  solve: d => [d.pics.map(p => picCh(p.w, p.up)).join('')],
  hints: (d, ans) => ['上の見本は、同じ絵なのに字がちがう。ちがうのは、絵のかけ方だけ。', '絵の名前を思い浮かべる（丸の数が、名前の字数）。まっすぐな絵は名前の最初の字、さかさの絵は最後の字。', head(ans)],
  view(d, h, th) {
    const fr = (e, up, t, w) => `<div class="cs-frame"><span class="pic${up ? '' : ' flip'}"${w ? ` role="img" aria-label="額の絵"` : ''}>${e}</span>${picLen(w, t === '？' ? -1 : up ? 0 : [...w].length - 1)}<b>${t}</b></div>`;
    return say(th.ask || '題名の落ちた絵が、並んでいる。') + `<div class="cs-frames ex">${fr(d.ex.e, 1, h.esc(picCh(d.ex.w, 1)), d.ex.w)}${fr(d.ex.e, 0, h.esc(picCh(d.ex.w, 0)), d.ex.w)}</div><div class="cs-frames">${d.pics.map(p => fr(p.e, p.up, '？', p.w)).join('')}</div>`;
  }
};

// ---- 8. 星座：札に描かれた線の形を、星空の中から見つけてなぞる（札の向きは、星空と同じとはかぎらない） ----
const rot = ([x, y], q) => (q === 0 ? [x, y] : q === 1 ? [-y, x] : q === 2 ? [-x, -y] : [y, -x]);
function starFinds(d) {
  const at = new Map(d.stars.map((s, i) => [s.x + ',' + s.y, i])), out = [];
  for (let q = 0; q < 4; q++) { const P = d.path.map(p => rot(p, q)); for (const s of d.stars) { const dx = s.x - P[0][0], dy = s.y - P[0][1], hit = P.map(p => at.get((p[0] + dx) + ',' + (p[1] + dy))); if (hit.every(i => i !== undefined)) out.push(hit); } }
  return out;
}
const stars = {
  id: 'stars', ok: len(3, 6),
  gen(ans, R, { K }, lv) {
    const a = [...ans], L = a.length, W = 6, H = 6;
    for (let t = 0; t < 400; t++) {
      const pts = [[R.int(0, 3), R.int(0, 3)]];
      while (pts.length < L) { const p = [R.int(0, 3), R.int(0, 3)]; const l = pts[pts.length - 1]; if (pts.some(z => z[0] === p[0] && z[1] === p[1])) { if (R() < 0.02) break; continue; } if (Math.abs(l[0] - p[0]) + Math.abs(l[1] - p[1]) > 4) { if (R() < 0.05) break; continue; } pts.push(p); }
      if (pts.length < L) continue;
      const q = lv === 1 ? 0 : R.int(1, 3), P = pts.map(p => rot(p, q)), mx = Math.min(...P.map(p => p[0])), my = Math.min(...P.map(p => p[1])), w = Math.max(...P.map(p => p[0])) - mx, hh = Math.max(...P.map(p => p[1])) - my;
      const ox = R.int(0, W - 1 - w) - mx, oy = R.int(0, H - 1 - hh) - my, st = P.map((p, i) => ({ x: p[0] + ox, y: p[1] + oy, ch: a[i] }));
      const free = []; for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) if (!st.some(s => s.x === x && s.y === y)) free.push([x, y]);
      const n = (lv === 1 ? 6 : 10), dc = fill(R, K, a, n);
      R.shuffle(free).slice(0, n).forEach(([x, y], i) => st.push({ x, y, ch: dc[i] }));
      const d = { W, H, path: pts, stars: R.shuffle(st), turned: q !== 0 };
      if (starFinds(d).length === 1) return d;
    }
    return null;
  },
  solve: d => uniq(starFinds(d).map(f => f.map(i => d.stars[i].ch).join(''))),
  hints: (d, ans, th) => [th.hint1 || '札の線は、星空の中の、ある星たちを結んだ形。まわりの関係ない星に惑わされない。', d.turned ? '札は、くるりと回っている。札の向きを変えて（回すボタン）、同じ形を探す。太い丸から順に読む。' : '同じ形、同じ大きさの並びを探す。太い丸から順に読む。', head(ans)],
  view(d, h, th) {
    const g = 48, W = d.W * g + 8, H = d.H * g + 8;
    const sky = `<rect width="${W}" height="${H}" rx="10" fill="${th.ground ? '#6d7f4a' : '#141c3c'}"/>` + d.stars.map(s => { const x = s.x * g + g / 2 + 4, y = s.y * g + g / 2 + 4; return `<g class="cs-star" data-toy="cs_star"><circle cx="${x}" cy="${y}" r="21" fill="transparent"/><circle class="s" cx="${x}" cy="${y}" r="16" fill="${th.ground ? '#8a5f38' : '#26315f'}" stroke="${th.ground ? '#e6c48f' : '#8d9ad6'}" stroke-width="1.4"/><text x="${x}" y="${y + 7}" font-size="19" font-weight="700" fill="#fff6d0" text-anchor="middle">${h.esc(s.ch)}</text></g>`; }).join('');
    const c = 20, xs = d.path.map(p => p[0]), ys = d.path.map(p => p[1]), mx = Math.min(...xs), my = Math.min(...ys), sz = 4 * c + 8, ox = (sz - (Math.max(...xs) - mx) * c) / 2, oy = (sz - (Math.max(...ys) - my) * c) / 2, P = d.path.map(p => [(p[0] - mx) * c + ox, (p[1] - my) * c + oy]);
    const card = svg(sz, sz, `<path d="M${P.map(p => p.join(' ')).join('L')}" fill="none" stroke="#5a3a24" stroke-width="2.5"/>${P.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="${i ? 4.5 : 8}" fill="${i ? '#5a3a24' : '#d9772b'}" stroke="#5a3a24" stroke-width="1.5"/>`).join('')}`, '星座の札');
    return say(th.ask || '床に落ちていた札の星座を、天井から探す。') + `<div class="cs-side"><div class="cs-card" data-r="0">${card}</div><button type="button" class="cs-btn" data-toy="cs_turn">札を回す ↻</button></div>` + svg(W, H, sky, '字の書かれた星空').replace('cs-svg', 'cs-svg cs-sky');
  }
};
TOYS.cs_star = el => el.classList.toggle('lit');
TOYS.cs_turn = el => { const c = el.parentElement.querySelector('.cs-card'), r = (+c.dataset.r || 0) + 1; c.dataset.r = r; c.style.transform = `rotate(${r * 90}deg)`; };

export const MECH = { strata, clocks, strings, singles, price, lamp, frames, stars };
