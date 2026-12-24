// 触って気づくしかけ7種（2026-12-24。元のアイデアは「謎解き仕掛けアイデア集」）。作りは mech2.js・mech5.js と同じ
// panes ガラス戸／micro 句点／wide 巻き紙の幅／keys キーの通り道／tilt 傾ける箱／roll ころがる箱／loop ひねった輪
import { TOYS } from '../ui/toy.js';
import { MECH, head } from './mech.js';
const len = (a, b) => (w, { K }) => K.ok(w) && [...w].length >= a && [...w].length <= b;
const fill = (R, K, ban, n) => R.shuffle(K.G.slice(0, 45).filter(c => !ban.includes(c))).slice(0, n);
const say = (th, t) => `<p class="cs-say">${th.ask || t}</p>`;
const isWord = (ctx, w) => (ctx.words && ctx.words.has(w)) || ctx.dict.list.some(e => e.kana === w);

// ---- カタカナの線（よこ10×たて12）。「/」の前と後ろで、2枚のガラスに分ける。形の似ている ソ・ン・シ・ツ は使わない ----
export const ST = {
  あ: '1 1.5 9 1.5 6 5.5/5 4 4.6 8 2 12', い: '8.5 .5 5.5 4 1 7/5.7 4 5.7 12', う: '5 0 5 2.5|1.2 6 1.2 2.7/1.2 2.7 8.8 2.7 8 7.5 3.2 12', え: '1.5 2 8.5 2|5 2 5 10/.5 10.3 9.5 10.3', お: '.8 3.6 9.2 3.6|6.4 .5 6.4 11.5/6.2 3.8 1 10',
  か: '1 3.6 8.8 3.6 8.1 11.3 6 10.8/4.6 .5 4.2 6.5 1 12', き: '1 3.8 8.8 2.8|.6 7.7 9.4 6.6/4.2 .5 6 12', く: '4 .5 3.2 3 1 6.3/3.6 2.6 8.8 2.6 7.6 7.6 2.6 12', け: '3 .5 2.6 3.2 .8 6.3|2.6 3.5 9.4 3.5/6.6 3.5 6.1 8.4 3 12', こ: '1.4 2 8.6 2 8.6 10.4/1.2 10.4 8.6 10.4',
  さ: '.6 4 9.4 4|3 .8 3 8/7 .8 7 7.4 4 12', す: '1.4 1.8 8 1.8 5.4 7 1 11.4/5.6 6.8 9.2 11.2', せ: '.6 5 9.2 3.6 7.2 7.2/3.4 .8 3.4 10.6 9 10.6', た: '4 .5 3.2 3 1 6.3|3.6 2.6 8.8 2.6 7.6 7.6 2.6 12/3.6 5.4 7.4 8.4', ち: '8 1 2 2.2/.6 5.4 9.4 5.4|5.3 2 5.2 7.6 2.4 12',
  て: '2 1.6 8 1.6|.8 5.2 9.2 5.2/5.4 5.2 5 8.6 2.4 12', と: '3.4 .5 3.4 12/3.6 4.6 8.4 7.4', な: '.6 4 9.4 4/5.4 .5 5.2 7 2 12', に: '1.6 3 8.4 3/.6 9.8 9.4 9.8', ぬ: '1.4 1.8 8.4 1.8 6.6 7 1.6 12/2.6 5 8.6 10.4', ね: '5 0 5 2|1.4 3 8 3 5 6.4 .8 9/5 6.2 5 12|6.4 7 9 9', の: '8 1 7.2 4.8 5.6 8/5.6 8 2 12',
  は: '3.4 2.6 2.6 7 .6 11/6.2 2.6 7.6 7 9.4 11', ひ: '2 1 2 10.6 9 10.6/8.4 3.6 2 6', ふ: '1.2 2 8.6 2/8.6 2 7.4 7.6 2.6 12', へ: '.6 7.6 3.8 3.6/3.8 3.6 9.4 9.6', ほ: '.8 3.6 9.2 3.6|5 .5 5 12/2.6 6.2 1 9.8|7.4 6.2 9 9.8',
  ま: '1 2 9 2 5.2 7.6/3.4 6 6.6 10.6', み: '2 1.6 8 3/2 5.4 7.6 6.8|1.4 9.2 8.6 11.2', む: '4.6 1 2 9.8 8.6 9/6.6 6 9.2 11.4', め: '8 1 6.2 6.6 1.4 12/2.4 4.2 8.2 9.4', も: '1.8 2 8.2 2|.8 6 9.2 6/4.6 2 4.6 10.8 8.8 10.8',
  や: '.6 4.6 9 3 7 7/3 .8 5 12', ゆ: '1.8 2.6 7.4 2.6 6.8 10/.6 10.2 9.4 10.2', よ: '1.6 2 8.4 2 8.4 11.4|1.4 11 8.4 11/2 6.4 8.4 6.4', ら: '2 1.6 8 1.6/1 5 8.8 5 7.6 9 3 12', り: '2.4 1.4 2.4 7.4/7.6 1 7.6 7 4 12', る: '3 1.6 3 7 .8 11.6/5.8 1.2 5.8 11 9.4 7.2', れ: '2.4 1 2.4 11/2.4 11 6 9 9 5', ろ: '1.4 2 1.4 10.6 8.6 10.6/1.4 2 8.6 2 8.6 10.6', わ: '1.4 6 1.4 2/1.4 2 8.8 2 7.8 7.6 3 12'
};
const SK = Object.keys(ST), path = s => s.split('|').map(p => { const n = p.trim().split(/\s+/); let o = 'M'; n.forEach((v, i) => { o += (i ? (i % 2 ? ' ' : 'L') : '') + v; }); return o; }).join('');
const okST = (a, b) => (w, c) => len(a, b)(w, c) && [...w].every(x => ST[x]);

// ---- ガラス戸：2枚の引き戸に、線が書いてある。戸を引いて重ねると、線が合わさってカタカナになる ----
const panes = {
  id: 'panes', ok: okST(3, 6),
  gen: (ans, R, ctx, lv) => ({ g: [...ans].map(c => SK.indexOf(c)), s: [...ans].map(() => (lv >= 2 ? R.int(0, 1) : 0)) }),
  solve: d => [d.g.map(i => SK[i]).join('')],
  hints: (d, ans) => ['2枚の戸に書いてある線は、数がそろっている。そして、戸は動く物。', '戸を引いて、2枚のガラスを重ねる。左の線と右の線が合わさって、カタカナになる。', head(ans)],
  view: (d, h, th) => {
    const L = d.g.length, p = Math.min(44, Math.floor(290 / (2 * L))), k = p * 0.72 / 10, W = L * p + 28, H = Math.max(96, Math.round(12 * k + 56)), y = (H - 12 * k) / 2;
    const pane = side => `<g class="pn ${side ? 'r' : 'l'}"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" fill="#bfe0e6" fill-opacity=".16" stroke="#6d4a2c" stroke-width="5"/><path d="M${W * 0.62} 8L${W * 0.5} ${H - 8}M${W * 0.7} 8L${W * 0.58} ${H - 8}" stroke="#fff" stroke-opacity=".3" stroke-width="3"/>${d.g.map((g, i) => `<path transform="translate(${(14 + i * p + p * 0.14).toFixed(1)} ${y.toFixed(1)}) scale(${k.toFixed(3)})" d="${path(ST[SK[g]].split('/')[side ^ d.s[i]])}" fill="none" stroke="#1f3f56" stroke-width="${(3 / k).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}<rect x="${side ? 6 : W - 12}" y="${H / 2 - 12}" width="6" height="24" rx="3" fill="#4b311c"/></g>`;
    return say(th, '2枚のガラス戸に、だれかの落書き。') + `<svg class="cs-svg cs-up cs-panes" data-toy="cs_panes" data-w="${W}" viewBox="0 0 ${W * 2 + 8} ${H + 12}" width="${W * 2 + 8}" height="${H + 12}" role="img" aria-label="線の書かれた、2枚のガラス戸"><rect width="${W * 2 + 8}" height="${H + 12}" fill="#8a6138"/><rect x="4" y="6" width="${W * 2}" height="${H}" fill="#e9f3ee"/><g transform="translate(4 6)">${pane(0)}<g transform="translate(${W} 0)">${pane(1)}</g></g></svg>`;
  }
};
// 戸を引く：0＝閉じている、1＝重なっている。右の戸だけでなく、2枚が歩み寄る
const slide = (el, v) => { v = Math.max(0, Math.min(1, v)); el.dataset.v = v; const w = +el.dataset.w / 2; el.querySelector('.l').style.transform = `translateX(${v * w}px)`; el.querySelector('.r').style.transform = `translateX(${-v * w}px)`; };
TOYS.cs_panes = el => { if (el.__dragged) { el.__dragged = false; return; } slide(el, +(el.dataset.v || 0) > 0.5 ? 0 : 1); };

// ---- 句点：手紙の「。」のうち、いくつかが黒くつぶれている。拡大すると、字が入っている ----
const LET = ['変わりはない', '荷物は、たしかに届いた', '返事は、急がなくていい', '例の物は、いつもの所に', '読んだら、しまっておくこと', 'だれにも見せないように', '近いうちに、また書く', 'あなたなら、分かるはずだ', '今日は、少し寒い', '話したいことが、たくさんある', '約束は、忘れていない', '名前は、書かないでおく', '元気でいてほしい', 'この手紙は、二枚目がない', '昨日は、早く休んだ', 'お茶を、いれておいた'];
const micro = {
  id: 'micro', ok: okST(3, 6),
  gen(ans, R, ctx, lv) { const L = [...ans].length, n = Math.min(8, L + (lv >= 3 ? 3 : 2)), at = R.shuffle([...Array(n).keys()]).slice(0, L).sort((a, b) => a - b); return { ls: R.shuffle(LET.map((_, i) => i)).slice(0, n), at, g: [...ans].map(c => SK.indexOf(c)) }; },
  solve: d => [d.g.map(i => SK[i]).join('')],
  hints: (d, ans) => ['文の中身は、どれも当たりさわりがない。書いた人が気をつかったのは、文字ではない所らしい。', '「。」のうち、黒くつぶれている物がある。そこを押すと、大きく見える。中の字を、上から順に読む。', head(ans)],
  view: (d, h, th) => {
    const W = 300, LH = 27, H = d.ls.length * LH + 20;
    const ls = d.ls.map((q, i) => { const t = LET[q], y = 26 + i * LH, x = 20 + [...t].length * 15 + 5, k = d.at.indexOf(i), dot = k < 0 ? `<circle cx="${x}" cy="${y - 2}" r="2.6" fill="none" stroke="#33291c" stroke-width="1"/>` : `<circle cx="${x}" cy="${y - 2}" r="3" fill="#33291c"/><path transform="translate(${x - 1.75} ${y - 4.1}) scale(.35)" d="${path(ST[SK[d.g[k]]].replace('/', '|'))}" fill="none" stroke="#fff3d2" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round"/>`; return `<path d="M14 ${y + 7}H${W - 14}" stroke="#d3bf95" stroke-width=".7"/><text x="20" y="${y}" font-size="15" textLength="${[...t].length * 15}" fill="#33291c">${h.esc(t)}</text>${dot}`; }).join('');
    return say(th, '机に置かれた、短い手紙。') + `<svg class="cs-svg cs-up cs-micro" data-toy="cs_micro" data-w="${W}" data-h="${H}" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="短い手紙"><rect width="${W}" height="${H}" fill="#fbf3dc"/>${ls}</svg>`;
  }
};
// 押した所を大きくする。もう一度押すと戻る。「。」の近くなら、そこを真ん中にする
TOYS.cs_micro = (el, ev) => {
  const W = +el.dataset.w, H = +el.dataset.h; if (el.classList.contains('z')) { el.classList.remove('z'); el.setAttribute('viewBox', `0 0 ${W} ${H}`); return; }
  const b = el.getBoundingClientRect(); let x = ((ev && ev.clientX || 0) - b.left) / (b.width || W) * W, y = ((ev && ev.clientY || 0) - b.top) / (b.height || H) * H;
  const near = [...el.querySelectorAll('circle')].map(c => [Math.hypot(+c.getAttribute('cx') - x, +c.getAttribute('cy') - y), c]).sort((p, q) => p[0] - q[0])[0]; if (near && near[0] < 18) { x = +near[1].getAttribute('cx'); y = +near[1].getAttribute('cy'); }
  const Z = near && near[0] < 18 ? 14 : 3, w = W / Z, hh = H / Z; el.classList.add('z'); el.setAttribute('viewBox', `${(x - w / 2).toFixed(2)} ${(y - hh / 2).toFixed(2)} ${w.toFixed(2)} ${hh.toFixed(2)}`);
};

// ---- 巻き紙の幅：幅を変えると、折り返しの位置が変わる。きっちり四角に収まる幅は1つだけ。赤い線のわきを縦に読む ----
const wides = d => [...Array(d.hi - d.lo + 1).keys()].map(i => d.lo + i), col0 = (d, w) => d.t.filter((_, i) => i % w === 0).join('');
const wide = {
  id: 'wide', ok: len(3, 6),
  gen(ans, R, ctx, lv) {
    const a = [...ans], L = a.length, opt = []; for (const [lo, hi] of [[5, 9], [6, 10], [7, 10]]) for (let w = lo; w <= hi; w++) { const c = []; for (let v = lo; v <= hi; v++) if (L * w % v === 0) c.push(v); if (c.length === 1 && w > lo) opt.push([lo, hi, w]); }
    if (!opt.length) return null;
    for (let q = 0; q < 30; q++) {
      const [lo, hi, w] = R.pick(opt), t = Array.from({ length: L * w }, (_, i) => (i % w ? R.pick(ctx.K.G.slice(0, 44)) : a[i / w])), d = { t, lo, hi, w0: R.pick([...Array(hi - lo + 1).keys()].map(i => lo + i).filter(v => v !== w)) };
      if (wides(d).every(v => v === w || !isWord(ctx, col0(d, v)))) return d;
    }
    return null;
  },
  solve: d => wides(d).filter(v => d.t.length % v === 0).map(v => col0(d, v)),
  hints: (d, ans) => ['右のはしを動かすと、字の折り返しが変わる。最後の段が、半端に余らない幅を探す。', 'きっちり四角に収まる幅は、1つだけ。その幅で、赤い線のわきの字を、上から縦に読む。', head(ans)],
  view: (d, h, th) => say(th, '右のはしを引くと、幅の変わる巻き紙。') + `<div class="cs-wide" style="--w:${d.w0};--mw:${d.hi};--mr:${Math.ceil(d.t.length / d.lo)}"><div class="pp"><div class="tx">${d.t.map(c => `<b>${h.esc(c)}</b>`).join('')}</div></div><input type="range" data-toyin="cs_wide" min="${d.lo}" max="${d.hi}" step="1" value="${d.w0}" aria-label="紙の幅"></div>`
};
TOYS.cs_wide = el => { el.closest('.cs-wide').style.setProperty('--w', el.value); };

// ---- キーの通り道：打ち損じのような文字。キーの上を順にたどると、カタカナの形になる ----
const KB = ['1234567890', 'QWERTYUIOP', 'ASDFGHJKL;', 'ZXCVBNM,./'];
const KS = { い: '30 03|21 23', え: '00 20|10 13|03 23', お: '01 31|20 23|21 03', か: '01 31 33|10 11 03', き: '01 31|02 32|10 23', く: '10 01|10 30 13', こ: '00 30 33 03', さ: '01 31|10 12|20 22 13', す: '00 30 03|12 33', せ: '01 31 22|10 13 33', ち: '30 00|01 31|20 22 13', て: '00 30|01 31|21 13', と: '00 03|01 22', な: '01 31|20 21 13', に: '00 20|03 23', の: '30 03', は: '10 03|20 33', ひ: '00 03 33|01 31', ふ: '00 30 03', へ: '02 10 33', め: '30 03|01 23', も: '00 30|01 31|10 13 33', ゆ: '00 20 23|03 33', よ: '00 20 23 03|01 21', ら: '00 30|01 31 03', り: '00 02|30 32 13', る: '10 12 03|20 23 32', れ: '00 03 31', ろ: '00 30 33 03 00', わ: '02 00 30 13' };
const KK = Object.keys(KS), memo = (c, o) => KS[c].split('|').map(s => s.split(' ').map(q => KB[+q[1]][+q[0] + o]).join(''));
const kxy = (c, r) => [8 + c * 31 + r * 6, 8 + r * 33];
const keys = {
  id: 'keys', ok: (w, c) => len(3, 5)(w, c) && [...w].every(x => KS[x]),
  gen: (ans, R) => { let p = -1; return { m: [...ans].map(c => { let o; do o = R.int(0, 3); while (o === p); p = o; return memo(c, o); }) }; },
  // 打った字だけから、線の形に戻して字を決める（同じ形になる字が2つあれば、答えが2つになる）
  solve: d => { let out = ['']; for (const m of d.m) { const cs = KK.filter(c => [0, 1, 2, 3].some(o => memo(c, o).join(' ') === m.join(' '))); out = out.flatMap(p => cs.map(c => p + c)); } return out; },
  hints: (d, ans) => ['言葉として読もうとしても、どこの国の言葉でもない。気にするのは、打った字より、指の動き。', '1行が1文字。キーを順に線で結ぶと、カタカナの形になる。すき間の所で、いったん指を離す。', head(ans)],
  view: (d, h, th) => {
    const W = 340, H = 178, k = (x, y, w, t, id) => `<g data-toy="cs_key" data-k="${id}" data-x="${x + w / 2}" data-y="${y + 14}"><rect x="${x}" y="${y}" width="${w}" height="28" rx="6" fill="#f6ecd2" stroke="#4c3a26" stroke-width="1.6"/><text x="${x + w / 2}" y="${y + 19}" text-anchor="middle" font-size="14" font-weight="700" fill="#33291c">${t}</text></g>`;
    return say(th, '打ち損じの紙と、古いタイプライター。') + `<div class="cs-kbd"><div class="mm">${d.m.map(m => `<p>${m.map(s => `<span>${h.esc(s)}</span>`).join('')}</p>`).join('')}</div><svg class="cs-svg" data-last="" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="group" aria-label="タイプライターのキー"><rect width="${W}" height="${H}" rx="12" fill="#6b5a49"/>${KB.map((row, r) => [...row].map((c, i) => k(kxy(i, r)[0], kxy(i, r)[1], 27, h.esc(c), c)).join('')).join('')}${k(76, 142, 150, '', 'sp')}${k(268, 142, 52, '⌫', 'del')}<g class="tr" fill="none" stroke="#d0402b" stroke-width="5" stroke-linecap="round" pointer-events="none"></g></svg></div>`;
  }
};
// 押したキーを、直前のキーと線で結ぶ。空白のキーで指を離す
TOYS.cs_key = el => {
  const s = el.closest('svg'), g = s.querySelector('.tr'), k = el.dataset.k; if (k === 'del') { g.innerHTML = ''; s.dataset.last = ''; return; } if (k === 'sp') { s.dataset.last = ''; return; }
  const { x, y } = el.dataset, l = s.dataset.last; g.insertAdjacentHTML('beforeend', l ? `<path d="M${l}L${x} ${y}"/>` : `<path d="M${x} ${y}h.01"/>`); s.dataset.last = `${x} ${y}`;
};

// ---- 傾ける箱：箱を傾けると、字の石がいっぺんにすべる。底の丸い印に、石が全部のる形は1つだけ ----
const TN = 5, DV = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const tiltTo = (st, q, wall) => { const [dx, dy] = DV[q], o = st.map((p, i) => i).sort((a, b) => (st[b] % TN - st[a] % TN) * dx + (Math.floor(st[b] / TN) - Math.floor(st[a] / TN)) * dy), out = st.slice(), busy = new Set(wall); for (const i of o) { let x = st[i] % TN, y = Math.floor(st[i] / TN); for (;;) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= TN || ny >= TN || busy.has(ny * TN + nx)) break; x = nx; y = ny; } out[i] = y * TN + x; busy.add(out[i]); } return out; };
const reach = (st, wall) => { const seen = new Map([[st.join(), 0]]), qu = [st]; for (let h = 0; h < qu.length && qu.length < 900; h++) for (let q = 0; q < 4; q++) { const n = tiltTo(qu[h], q, wall), k = n.join(); if (!seen.has(k)) { seen.set(k, seen.get(qu[h].join()) + 1); qu.push(n); } } return qu.map(s => [s, seen.get(s.join())]); };
const readAt = (d, s) => (d.tg.every(c => s.includes(c)) ? d.tg.map(c => d.ch[s.indexOf(c)]).join('') : null);
const tilt = {
  id: 'tilt', ok: len(3, 6),
  gen(ans, R, { K }, lv) {
    const a = [...ans], L = a.length, M = L + (lv >= 3 ? 2 : 1), [lo, hi] = lv >= 4 ? [4, 6] : lv >= 3 ? [3, 5] : [2, 4];
    for (let t = 0; t < 40; t++) {
      const c = R.shuffle([...Array(TN * TN).keys()]), wall = c.slice(0, R.int(3, 5)), st = c.slice(5, 5 + M), all = reach(st, wall), g = R.shuffle(all.filter(([, n]) => n >= lo && n <= hi)).slice(0, 12);
      for (const [s] of g) {
        const tk = R.shuffle([...Array(M).keys()]).slice(0, L).sort((x, y) => s[x] - s[y]), ch = Array(M), dc = fill(R, K, a, M); tk.forEach((i, k) => { ch[i] = a[k]; }); for (let i = 0, k = 0; i < M; i++) if (!ch[i]) ch[i] = dc[k++];
        const d = { wall, st, ch, tg: tk.map(i => s[i]) }, hit = all.filter(([x]) => readAt(d, x));
        if (new Set(hit.map(([x]) => readAt(d, x))).size === 1 && Math.min(...hit.map(x => x[1])) >= lo) return d;
      }
    }
    return null;
  },
  solve: d => [...new Set(reach(d.st, d.wall).map(([s]) => readAt(d, s)).filter(Boolean))],
  hints: (d, ans) => [`石は${d.st.length}つ、丸い印は${d.tg.length}つ。傾けると、石は何かに当たるまで止まらない。`, '丸い印が全部、石でうまる形が1つだけある。そのとき、印の上にある字を、上の段の左から読む。', head(ans)],
  view: (d, h, th) => { const C = 44, W = TN * C + 16, p = i => `transform:translate(${(i % TN) * C}px,${Math.floor(i / TN) * C}px)`;
    return say(th, '字の石が入った、浅い箱。底に、丸い印。') + `<div class="cs-tilt" data-st="${d.st.join()}" data-s0="${d.st.join()}" data-wall="${d.wall.join()}"><button type="button" class="cs-btn u" data-toy="cs_tilt" data-q="0" aria-label="上へ傾ける">▲</button><button type="button" class="cs-btn l" data-toy="cs_tilt" data-q="3" aria-label="左へ傾ける">◀</button><div class="bx" style="width:${W}px;height:${W}px">${d.tg.map(i => `<i class="tg" style="${p(i)}"></i>`).join('')}${d.wall.map(i => `<i class="wl" style="${p(i)}"></i>`).join('')}${d.st.map((i, k) => `<b style="${p(i)}">${h.esc(d.ch[k])}</b>`).join('')}</div><button type="button" class="cs-btn r" data-toy="cs_tilt" data-q="1" aria-label="右へ傾ける">▶</button><button type="button" class="cs-btn d" data-toy="cs_tilt" data-q="2" aria-label="下へ傾ける">▼</button><button type="button" class="cs-btn z" data-toy="cs_tilt" data-q="z" aria-label="はじめに戻す">↺</button></div>`; }
};
TOYS.cs_tilt = el => { const b = el.closest('.cs-tilt'), q = el.dataset.q, n = s => s.split(',').map(Number), s = q === 'z' ? n(b.dataset.s0) : tiltTo(n(b.dataset.st), +q, n(b.dataset.wall)); b.dataset.st = s.join(); b.querySelectorAll('.bx b').forEach((e, i) => { e.style.transform = `translate(${(s[i] % TN) * 44}px,${Math.floor(s[i] / TN) * 44}px)`; }); const x = b.querySelector('.bx'); if (q !== 'z' && x.animate) { const [dx, dy] = DV[+q]; x.animate([{ transform: 'none' }, { transform: `perspective(500px) rotateY(${dx * 9}deg) rotateX(${-dy * 9}deg)` }, { transform: 'none' }], { duration: 320 }); } };

// ---- ころがる箱：床に広げた展開図を組み立てて、道のとおりにころがす。床につく面の字を読む ----
// 面：0底 1北 2東 3南 4西 5ふた。ふたは、北・東・南・西のどれかの先につながっている
const rollCube = (f, q) => { const [b, n, e, s, w, t] = f; return [[n, t, e, b, w, s], [e, n, t, s, b, w], [s, b, e, t, w, n], [w, n, b, s, t, e]][q]; };
const walk = d => { let f = [0, 1, 2, 3, 4, 5]; const o = [0]; for (const q of d.p) { f = rollCube(f, q); o.push(f[0]); } return o; };
const roll = {
  id: 'roll', ok: len(3, 6),
  gen(ans, R, { K }) {
    const a = [...ans], L = a.length;
    for (let t = 0; t < 400; t++) {
      const p = [], at = [[0, 0]]; while (p.length < L - 1) { const q = R.int(0, 3), [x, y] = at[at.length - 1], n = [x + DV[q][0], y + DV[q][1]]; if (at.some(z => z[0] === n[0] && z[1] === n[1])) { if (R() < 0.2) break; continue; } p.push(q); at.push(n); }
      if (p.length < L - 1 || (L > 3 && new Set(p).size < 2)) continue;
      const xs = at.map(z => z[0]), ys = at.map(z => z[1]); if (Math.max(...xs) - Math.min(...xs) > 3 || Math.max(...ys) - Math.min(...ys) > 3) continue;
      const w = walk({ p }), f = Array(6).fill(null); let ok = true; w.forEach((s, i) => { if (f[s] && f[s] !== a[i]) ok = false; f[s] = a[i]; }); if (!ok || new Set(w).size < Math.min(4, L)) continue;
      const dc = fill(R, K, a, 6); let k = 0; f.forEach((x, i) => { if (!x) f[i] = dc[k++]; });
      // ふたを使う道だけにする（使わないと、組み立てなくても読める）
      if (L > 3 && !w.includes(5)) continue;
      return { f, p, cap: R.int(0, 3) };
    }
    return null;
  },
  solve: d => [walk(d).map(s => d.f[s]).join('')],
  hints: (d, ans) => ['広げた紙は、組み立てると箱になる。★の面を下にして、道の★に置く。', '箱を、道のとおりに1マスずつころがす。はじめの★と、ころがるたびに床につく面の字を、順に読む。', head(ans)],
  view: (d, h, th) => {
    const C = 42, pos = [[0, 0], [0, -1], [1, 0], [0, 1], [-1, 0], DV[d.cap].map(v => v * 2)], x0 = Math.min(...pos.map(p => p[0])), y0 = Math.min(...pos.map(p => p[1])), nw = (Math.max(...pos.map(p => p[0])) - x0 + 1) * C, nh = (Math.max(...pos.map(p => p[1])) - y0 + 1) * C;
    const net = pos.map(([x, y], i) => { const X = (x - x0) * C, Y = (y - y0) * C; return `<rect x="${X + 1}" y="${Y + 1}" width="${C}" height="${C}" fill="${i ? '#f3dfae' : '#ffd98a'}" stroke="#6b4c28" stroke-width="1.8"${i ? '' : ''}/>${i ? '' : `<text x="${X + 9}" y="${Y + 13}" font-size="10" fill="#b0451f">★</text>`}<text x="${X + C / 2 + 1}" y="${Y + 30}" text-anchor="middle" font-size="21" font-weight="700" fill="#33220e">${h.esc(d.f[i])}</text>`; }).join('');
    const at = [[0, 0]]; d.p.forEach(q => { const [x, y] = at[at.length - 1]; at.push([x + DV[q][0], y + DV[q][1]]); });
    const a0 = Math.min(...at.map(p => p[0])), b0 = Math.min(...at.map(p => p[1])), D = 34, pw = (Math.max(...at.map(p => p[0])) - a0 + 1) * D, ph = (Math.max(...at.map(p => p[1])) - b0 + 1) * D, W = nw + pw + 34, H = Math.max(nh, ph) + 4;
    const c = ([x, y]) => [(x - a0) * D + D / 2, (y - b0) * D + D / 2], road = at.map((p, i) => { const [x, y] = c(p); return `<rect x="${x - D / 2}" y="${y - D / 2}" width="${D}" height="${D}" fill="#dfe6dc" stroke="#7b8a78"/>${i ? '' : `<text x="${x}" y="${y + 6}" text-anchor="middle" font-size="17" fill="#b0451f">★</text>`}`; }).join('') + d.p.map((q, i) => { const [x, y] = c(at[i + 1]); return `<path transform="translate(${x} ${y}) rotate(${q * 90})" d="M0 -9l8 10h-5v8h-6v-8h-5z" fill="#4d6b52"/>`; }).join('');
    return say(th, '床に広げた、箱の紙。となりに、★から続く道。') + `<svg class="cs-svg cs-up" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="字の書かれた箱の展開図と、マスの道"><g transform="translate(0 ${(H - nh) / 2 - 1})">${net}</g><g transform="translate(${nw + 32} ${(H - ph) / 2})">${road}</g></svg>`;
  }
};

// ---- ひねった輪：帯の両はしを、同じ印どうしが合うようにつなぐと、ひねりが1つ入る。表の続きは、裏になる ----
const loop = {
  id: 'loop', ok: len(4, 6),
  gen(ans, R, ctx) {
    const a = [...ans], L = a.length, n = 7, m = R.int(2, L - 2), dc = R.shuffle(ctx.K.G.slice(0, 45).filter(c => !a.includes(c))); let k = 0;
    const fr = Array.from({ length: n }, (_, i) => (i >= n - m ? a[i - n + m] : dc[k++])), bk = Array.from({ length: n }, (_, i) => (i < L - m ? a[m + i] : dc[k++]));
    const d = { fr, bk, s: n - m, L, tw: 1 }; return isWord(ctx, fr.slice(n - m).concat(fr.slice(0, L - m)).join('')) ? null : d;
  },
  solve: d => [d.fr.slice(d.s).concat(d.tw ? d.bk : d.fr).slice(0, d.L).join('')],
  hints: (d, ans) => ['両はしに、丸と三角の印がある。同じ印どうしが重なるようにつなぐと、帯はどうなるだろう。', '印を合わせると、帯は半分ひねれて、表の右はしが、裏の左はしにつながる。★の字から、表を右へ、続けて裏を左はしから読む。', head(ans)],
  view: (d, h, th) => {
    const C = 40, X0 = 26, W = d.fr.length * C + X0 * 2, H = 62, face = (cs, back) => `<g class="fc ${back ? 'bk' : 'fr'}"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" fill="${back ? '#cfdfe8' : '#f6e3b4'}" stroke="#6b4c28" stroke-width="2"/>${cs.map((c, i) => `<text x="${X0 + i * C + C / 2}" y="39" text-anchor="middle" font-size="22" font-weight="700" fill="#33220e">${h.esc(c)}</text>${!back && i === d.s ? `<text x="${X0 + i * C + C / 2}" y="16" text-anchor="middle" font-size="12" fill="#b0451f">★</text>` : ''}`).join('')}${[[13, back ? 1 : 0], [W - 13, back ? 0 : 1]].map(([x, q]) => [15, H - 15].map((y, r) => (r ^ q ? `<circle cx="${x}" cy="${y}" r="6" fill="#b0451f"/>` : `<path d="M${x} ${y - 7}l7 12h-14z" fill="#2f6b8a"/>`)).join('')).join('')}</g>`;
    return say(th, '表と裏に字のある、紙の帯。') + `<p class="cs-lab">輪にして、★から${d.L}文字</p><svg class="cs-svg cs-loop" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="字の書かれた紙の帯">${face(d.bk, true)}${face(d.fr, false)}</svg><p class="cs-c"><button type="button" class="cs-btn" data-toy="cs_loop">⇅ 裏返す</button></p>`;
  }
};
TOYS.cs_loop = el => { const s = el.closest('.cs').querySelector('.cs-loop'); s.classList.toggle('b'); el.setAttribute('aria-pressed', String(s.classList.contains('b'))); };

Object.assign(MECH, { panes, micro, wide, keys, tilt, roll, loop });

// ---- 指やマウスで引く（ガラス戸）・傾ける（箱をなぞる）・つまみを動かす ----
export function installDrag(root) {
  if (!root || root.__drag) return; root.__drag = true; let g = null;
  root.addEventListener('input', e => { const f = e.target.dataset && TOYS[e.target.dataset.toyin]; if (f) f(e.target, e); });
  root.addEventListener('pointerdown', e => {
    const p = e.target.closest('.cs-panes'), t = e.target.closest('.cs-tilt .bx'); if (!p && !t) return;
    if (p && g && g.el === p) { g.two = [g.x, e.clientX]; g.id2 = e.pointerId; return; } // 2本目の指：つまむ
    g = { el: p || t, tilt: !!t, id: e.pointerId, x: e.clientX, y: e.clientY, v: p ? +(p.dataset.v || 0) : 0, w: (p || t).getBoundingClientRect().width || 300 }; if (p) { p.__dragged = false; g.side = e.clientX - p.getBoundingClientRect().left < g.w / 2 ? 1 : -1; }
  });
  addEventListener('pointermove', e => {
    if (!g || g.tilt) return; let k;
    if (g.two) { if (e.pointerId === g.id) g.nx = e.clientX; else if (e.pointerId === g.id2) g.nx2 = e.clientX; else return; k = (Math.abs(g.two[0] - g.two[1]) - Math.abs((g.nx ?? g.two[0]) - (g.nx2 ?? g.two[1]))) / (g.w / 2); }
    else if (e.pointerId === g.id) k = (e.clientX - g.x) * g.side / (g.w / 4); else return;
    if (Math.abs(k) > 0.05) g.el.__dragged = true; if (g.el.__dragged) { g.el.classList.add('drag'); slide(g.el, g.v + k); }
  });
  const end = e => { if (!g) return; if (g.tilt) { const dx = e.clientX - g.x, dy = e.clientY - g.y; if (e.type === 'pointerup' && Math.max(Math.abs(dx), Math.abs(dy)) > 24) { const q = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : dy > 0 ? 2 : 0; TOYS.cs_tilt(g.el.parentNode.querySelector(`[data-q="${q}"]`)); } }
    else { const el = g.el, v = +(el.dataset.v || 0); el.classList.remove('drag'); if (el.__dragged) { slide(el, v > 0.8 ? 1 : v < 0.2 ? 0 : v); setTimeout(() => { el.__dragged = false; }, 60); } } g = null; };
  addEventListener('pointerup', end); addEventListener('pointercancel', end);
}
