// 気づきのある謎のしかけ（遊園地の試作）。問題文で解き方を言わず、見本・食い違い・触ったときの動きから気づかせる。
// 作りは mech.js と同じ（ok・gen・solve・view・hints）。やさしい（lv 1）だけ、th.easy の文で解き方も言う
import { TOYS } from '../ui/toy.js';
import { MECH, PIC, head, picLen } from './mech.js';
import { BANK } from './words.js';
const uniq = a => [...new Set(a)];
const len = (a, b) => (w, { K }) => K.ok(w) && [...w].length >= a && [...w].length <= b;
const fill = (R, K, ban, n) => R.shuffle(K.G.slice(0, 45).filter(c => !ban.includes(c))).slice(0, n);
// 洋館の片目の人形：木の顔。右の目だけが青いガラスで、もう片方は閉じている
const EYE = '<svg viewBox="0 0 60 60" width="60" height="60" aria-hidden="true"><path d="M30 8V3" stroke="#5a3a1c" stroke-width="2.4"/><circle cx="30" cy="3.5" r="2.8" fill="#c99a3f" stroke="#5a3a1c"/><rect x="3" y="24" width="8" height="14" rx="4" fill="#b98046" stroke="#5a3a1c" stroke-width="1.6"/><rect x="49" y="24" width="8" height="14" rx="4" fill="#b98046" stroke="#5a3a1c" stroke-width="1.6"/><path d="M9 30Q9 8 30 8Q51 8 51 30V36Q51 54 30 54Q9 54 9 36z" fill="#e9c48e" stroke="#5a3a1c" stroke-width="2"/><path d="M9.5 24Q12 8 30 8Q48 8 50.5 24z" fill="#a8703a" stroke="#5a3a1c" stroke-width="1.6"/><circle cx="40" cy="32" r="5.5" fill="#fff" stroke="#5a3a1c" stroke-width="1.6"/><circle cx="40" cy="32" r="3" fill="#3f86c4"/><path d="M15 32Q20 36.5 25 32" fill="none" stroke="#5a3a1c" stroke-width="2.2" stroke-linecap="round"/><path d="M24 45Q30 48.5 36 45" fill="none" stroke="#5a3a1c" stroke-width="2" stroke-linecap="round"/></svg>';
const say = (d, th, t) => `<p class="cs-say">${(d.lv === 1 && th.easy) || th.ask || t}</p>`;
const G50 = 'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわん';

// 2本の矢印（長い矢印は、いつも真上）。短い矢印のさす向きが「何時」にあたる。one＝1本だけの、ただの道しるべ
export const arrows = (h, size = 60, one = false) => {
  const c = 32, ar = (deg, l, w, hd, col = '#3a2a18') => { const a = (deg - 90) * Math.PI / 180, x = c + Math.cos(a) * l, y = c + Math.sin(a) * l, p = s => `${(x - Math.cos(a + s) * hd).toFixed(1)} ${(y - Math.sin(a + s) * hd).toFixed(1)}`; return `<path d="M${c} ${c}L${x.toFixed(1)} ${y.toFixed(1)}M${p(0.6)}L${x.toFixed(1)} ${y.toFixed(1)}L${p(-0.6)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`; };
  return `<svg class="cs-ar" viewBox="0 0 64 64" width="${size}" height="${size}" role="img" aria-label="矢印の絵">${one ? ar(h * 30, 25, 4, 9) : ar(0, 29, 2.6, 7, '#8a6238') + ar(h * 30, 19, 5.5, 9)}</svg>`;
};
// 12の字を円に並べた盤（花時計・大観覧車）
export const ring12 = (chs, h, o = {}) => {
  const c = 110, r = 84, col = ['#e58aa0', '#e9b44c', '#8fb7dd', '#b79ad6'];
  return `<svg class="cs-svg cs-ring12" viewBox="0 0 220 220" width="${o.size || 220}" height="${o.size || 220}" role="img" aria-label="${o.label || '円に並んだ12の字'}">${o.wheel ? `<path d="M110 110L62 216M110 110L158 216" stroke="#7d6a86" stroke-width="7" stroke-linecap="round"/><circle cx="110" cy="110" r="84" fill="none" stroke="#7d6a86" stroke-width="4"/>${[...Array(6).keys()].map(i => { const a = i * Math.PI / 6; return `<path d="M${(110 - Math.cos(a) * 84).toFixed(1)} ${(110 - Math.sin(a) * 84).toFixed(1)}L${(110 + Math.cos(a) * 84).toFixed(1)} ${(110 + Math.sin(a) * 84).toFixed(1)}" stroke="#b9a7c0" stroke-width="1.6"/>`; }).join('')}<circle cx="110" cy="110" r="9" fill="#7d6a86"/>` : `<circle cx="110" cy="110" r="107" fill="#7f9f5e"/><circle cx="110" cy="110" r="60" fill="#a9c283"/><circle cx="110" cy="110" r="6" fill="#5a3a24"/>`}${chs.map((ch, i) => { const a = (i * 30 - 90) * Math.PI / 180, x = c + Math.cos(a) * r, y = c + Math.sin(a) * r; return (o.wheel ? `<rect x="${(x - 16).toFixed(1)}" y="${(y - 15).toFixed(1)}" width="32" height="31" rx="9" fill="#fffdf6" stroke="${col[i % 4]}" stroke-width="3.5"/>` : `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="17" fill="#fffdf6" stroke="${col[i % 4]}" stroke-width="4"/>`) + `<text x="${x.toFixed(1)}" y="${(y + 7.5).toFixed(1)}" font-size="20" font-weight="700" fill="#22262e" text-anchor="middle">${h.esc(ch)}</text>`; }).join('')}</svg>`;
};

// 道しるべ：上に屋根、下に杭と草（倒れていても、どちらが上かひと目で分かる）。one＝行き先の絵がついた道案内
const sign = s => {
  if (s.one) { const L = s.h === 9; return `<svg viewBox="0 0 54 58" class="cs-sign" role="img" aria-label="道しるべの絵"><path d="M24 40h6v13h-6z" fill="#8a6536"/><path d="M14 56q3-7 6-1q2-9 5-1q3-8 5 0q4-6 6 2z" fill="#6f9a4f"/><path d="${L ? 'M50 12H16L3 26l13 14h34z' : 'M4 12h34l13 14-13 14H4z'}" fill="#f6edd8" stroke="#8a6536" stroke-width="2"/><text x="${L ? 31 : 23}" y="34" font-size="21" text-anchor="middle">🎡</text></svg>`; }
  const a = (s.h * 30 - 90) * Math.PI / 180, ar = (x, y, l, w, hd, col) => { const X = 27 + x * l, Y = 28 + y * l, t = Math.atan2(y, x), q = z => `${(X - Math.cos(t + z) * hd).toFixed(1)} ${(Y - Math.sin(t + z) * hd).toFixed(1)}`; return `<path d="M27 28L${X.toFixed(1)} ${Y.toFixed(1)}M${q(0.6)}L${X.toFixed(1)} ${Y.toFixed(1)}L${q(-0.6)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`; };
  return `<svg viewBox="0 0 54 58" class="cs-sign"${s.q ? ` style="rotate:${s.q * 90}deg"` : ''} role="img" aria-label="道しるべの絵"><path d="M24 44h6v11h-6z" fill="#8a6536"/><path d="M14 57q3-7 6-1q2-9 5-1q3-8 5 0q4-6 6 2z" fill="#6f9a4f"/><rect x="7" y="8" width="40" height="38" rx="3" fill="#e9d1a4" stroke="#8a6536" stroke-width="2"/><path d="M2 11L27 1l25 10z" fill="#a8483a"/>${ar(0, -1, 15.5, 2.2, 5, '#a87a48')}${ar(Math.cos(a), Math.sin(a), 12.5, 3.8, 6, '#2a1c10')}<circle cx="27" cy="28" r="2.6" fill="#2a1c10"/></svg>`;
};
// ---- 花時計：針のない時計と、矢印が2本ある道しるべ（矢印は、時計の針だった） ----
const hands = {
  id: 'hands', ok: len(3, 6),
  gen(ans, R, { K }, lv) {
    const a = [...ans], set = uniq(a), face = R.shuffle(set.concat(fill(R, K, set, 12 - set.length))), sg = a.map(c => ({ h: face.indexOf(c) }));
    if (lv > 1 && a.length < 6) sg.splice(R.int(1, a.length), 0, { h: R.pick([3, 9]), one: true }); // 行き先の絵がついた、ただの道案内
    // 倒れた道しるべ：起こして（長い矢印を真上にして）読む。はじめの1枚は立てておき、見本にする
    const fall = lv > 1 && R.int(0, 2) > 0; if (fall) R.shuffle(sg.map((_, i) => i).slice(1).filter(i => !sg[i].one)).slice(0, R.int(1, 2)).forEach(i => { sg[i].q = R.pick([1, 2, 3]); });
    return { lv, face, sg, fall };
  },
  solve: d => [d.sg.filter(s => !s.one).map(s => d.face[s.h]).join('')],
  hints: (d, ans) => [`${d.fall ? '起こして見れば、' : ''}どの道しるべも、長い矢印は真上を向いている。長い矢印と、短い矢印の2本組。花時計から無くなった物も、2本。`, `${d.fall ? '倒れた道しるべは、頭の中で起こす。' : ''}道しるべ1つが、1つの時刻。2本の矢印は、時計の針で、短いほうが時の針。花時計のいちばん上を12時として、針のさす字を左から読む。${d.sg.some(s => s.one) ? '観覧車の絵がついた板は、ただの道案内。' : ''}`, head(ans)],
  view: (d, h, th) => say(d, d.fall ? { ask: '花時計の、針が2本ともない。そばの道しるべは、風で倒れたものもある。' } : th, '針のない花時計と、おかしな道しるべ。') + ring12(d.face, h, { size: 200, label: '字の書かれた、針のない花時計' }) + `<div class="cs-signs">${d.sg.map(s => sign(s)).join('')}</div>`
};

// ---- 鏡：鏡に映った絵は、名前の前とうしろも入れかわる（見本から気づく） ----
const SIDE = ['かたつむり', 'いるか', 'いのしし', 'らくだ'];
const fr = MECH.frames, picCh = (w, up) => (up ? [...w][0] : [...w].pop());
const mirror = {
  id: 'mirror', ok: (w, c) => fr.ok(w, c),
  gen(ans, R, ctx, lv) {
    const d = fr.gen(ans, R, ctx, lv); if (!d) return d;
    // 見本は、横を向いた絵にする（きりんの顔のように左右が同じ絵だと、鏡に映ったことが分からない）
    const s = SIDE.includes(d.ex.w) ? null : PIC.find(([k]) => SIDE.includes(k) && k !== ans && ctx.K.ok(k) && !d.pics.some(p => p.w === k));
    return { ...d, ex: s ? { w: s[0], e: s[1] } : d.ex, lv };
  },
  solve: d => fr.solve(d),
  hints: (d, ans, th = {}) => [`上の見本は、同じ絵なのに字がちがう。ちがうのは、${th.nm || '鏡'}に映っているかどうかだけ。`, `${th.nm || '鏡'}の中では、前とうしろが入れかわる。${th.nm || '鏡'}に映った絵は、名前もうしろから読む。そのうえで、それぞれの絵の名前の、先頭の1字だけを読む。丸の数が、名前の字数。`, head(ans)],
  view(d, h, th) {
    const f = (p, up, t) => `<div class="cs-mir${up ? '' : ' in'}"><span class="pic" role="img" aria-label="額の絵"><i>${p.e}</i></span>${picLen(p.w, t === '？' ? -1 : up ? 0 : [...p.w].length - 1)}<b>${t}</b></div>`;
    return say(d, th, '鏡の間に、絵が並んでいる。') + `<div class="cs-frames ex">${f(d.ex, 1, h.esc(picCh(d.ex.w, 1)))}${f(d.ex, 0, h.esc(picCh(d.ex.w, 0)))}</div><div class="cs-frames">${d.pics.map(p => f(p, p.up, '？')).join('')}</div>`;
  }
};

// ---- 洋館の窓：明るいと字、暗いとおばけが見える（片方だけでは足りない） ----
const ghosts = {
  id: 'ghosts', ok: len(3, 6),
  gen(ans, R, { K }, lv) {
    const a = [...ans], L = a.length, dc = fill(R, K, a, 12 - L);
    for (let t = 0; t < 60; t++) {
      let at = R.shuffle([...Array(12).keys()]).slice(0, L); if (lv === 1) at.sort((x, y) => x - y); else if (at.every((x, i) => !i || x > at[i - 1])) continue;
      const cells = Array(12).fill(null); at.forEach((q, k) => { cells[q] = { ch: a[k], g: k + 1 }; }); let k = 0;
      cells.forEach((x, i) => { if (!x) cells[i] = { ch: dc[k++], g: 0 }; });
      return { lv, cells };
    }
    return null;
  },
  solve: d => { const g = d.cells.filter(x => x.g); return [(d.lv === 1 ? g : g.slice().sort((x, y) => x.g - y.g)).map(x => x.ch).join('')]; },
  hints: (d, ans, th = {}) => ['明るいときと、暗いとき。見える物が、まるでちがう。どちらか片方だけでは、足りない。', `暗くして、${th.nm || 'おばけのいる窓'}を覚える。明かりをつけて、同じ${th.w || '窓'}の字を読む。${d.lv === 1 ? '順番は、上の段の左から。' : `順番は、${th.cnt || 'おばけが持つろうそく'}の数。`}`, head(ans)],
  view: (d, h, th) => say(d, th, '洋館の窓。明かりのひもが下がっている。') + `<div class="cs-house ${th.sk || ''}"><div class="cs-wins">${d.cells.map((x, i) => `<span class="w"><b>${h.esc(x.ch)}</b>${x.g ? `<i class="g" role="img" aria-label="窓のしるし">${th.em || '👻'}${d.lv === 1 ? '' : `<em>${'<u></u>'.repeat(x.g)}</em>`}</i>` : ''}</span>`).join('')}</div></div><p class="cs-c"><button type="button" class="cs-btn" data-toy="cs_cord" aria-pressed="false">${th.cord || '明かりのひもを引く'}</button></p>`
};
TOYS.cs_cord = el => { const on = el.closest('.cs').querySelector('.cs-house').classList.toggle('dark'); el.setAttribute('aria-pressed', String(on)); };

// ---- 木馬：動かすたびに、旗の前へ来る木馬が変わる。途中でばねが切れるので、進み方の決まりを見抜いて続きを読む ----
const stops = (d, inc) => { const o = []; let p = d.st[0], s = (d.st[1] - d.st[0] + 12) % 12; for (let i = 0; i < d.n; i++) { o.push(p); p = (p + s + 12) % 12; s += inc; } return o; };
const turnSols = d => { const k = d.st.length, gap = d.st.slice(1).map((x, i) => (x - d.st[i] + 12) % 12); return (k < 3 ? [0] : [0, 1, 2]).filter(q => gap.every((g, i) => g === (gap[0] + q * i) % 12)).map(q => stops(d, q).map(i => d.ring[i]).join('')); };
const turn = {
  id: 'turn', ok: len(4, 6),
  gen(ans, R, { K }, lv) {
    const a = [...ans], n = a.length; if (lv > 1 && n < 5) return null; // 4字では、続きの決まりを確かめるだけの動きを見せられない
    for (let t = 0; t < 200; t++) {
      const inc = lv === 1 ? 0 : R.pick([0, 1]), s0 = lv === 1 ? R.pick([2, 3]) : inc ? R.pick([1, 2]) : R.pick([2, 3, 5, 7]), p0 = R.int(0, 11), ring = Array(12).fill('');
      const d = { lv, n, st: [p0, (p0 + s0) % 12], ring }, at = stops(d, inc); let ok = true;
      at.forEach((p, i) => { if (ring[p] && ring[p] !== a[i]) ok = false; ring[p] = a[i]; });
      if (!ok || new Set(at).size < n) continue;
      const dc = fill(R, K, a, 12); let k = 0; ring.forEach((x, i) => { if (!x) ring[i] = dc[k++]; });
      d.st = at.slice(0, 3);
      if (turnSols(d).length === 1) return d;
    }
    return null;
  },
  solve: turnSols,
  hints: (d, ans, th = {}) => { const u = th.u || '頭', g = d.st.slice(1).map((x, i) => (x - d.st[i] + 12) % 12), c = g.every(x => x === g[0]); return ['ばねが切れるまでの動きには、決まりがある。1回でいくつぶん進むかを、数えてみる。', c ? `1回ごとに、${g[0]}${u}ぶん進んでいる。続きも同じように進んだとして、灯りの数（${[...ans].length}つ）だけ、旗の前に来る字を読む。` : `${g.join(`${u}、次は`)}${u}と、進む数が1つずつ増えている。続きも同じように進んだとして、灯りの数（${[...ans].length}つ）だけ、旗の前に来る字を読む。`, `答えは「${[...ans].pop()}」で終わる${[...ans].length}文字。`]; },
  view(d, h, th) {
    return say(d, th, '木馬を動かすと、旗の前で止まる。') + `<div class="cs-merry" data-nm="${th.nm || '木馬'}" data-st="${d.st.join()}" data-n="${d.n}" data-i="0"><span class="flag" aria-hidden="true">🚩</span>${d.ring.map((c, i) => `<span class="h" data-k="${i}" style="transform:rotate(${(i - d.st[0]) * 30}deg) translateY(-94px) rotate(${(d.st[0] - i) * 30}deg)">${h.esc(c)}</span>`).join('')}<button type="button" class="cs-btn" data-toy="cs_merry">動かす</button></div><div class="cs-lamps">${[...Array(d.n).keys()].map(i => `<b class="${i ? '' : 'on'}">${i ? '' : h.esc(d.ring[d.st[0]])}</b>`).join('')}</div><p class="cs-lab cs-mnote">灯りは、${th.nm || '木馬'}が止まる回数だけある。</p>`;
  }
};
TOYS.cs_merry = el => {
  const box = el.closest('.cs-merry'), cs = el.closest('.cs'), st = box.dataset.st.split(',').map(Number), lamps = [...cs.querySelectorAll('.cs-lamps b')], note = cs.querySelector('.cs-mnote'), hs = [...box.querySelectorAll('.h')];
  let i = +box.dataset.i + 1, r = +(box.dataset.r || -st[0]);
  if (i >= st.length) { i = 0; r = -st[0]; lamps.forEach((l, k) => { l.classList.toggle('on', !k); if (k) l.textContent = ''; }); el.textContent = '動かす'; note.textContent = `灯りは、${box.dataset.nm}が止まる回数だけある。`; }
  else { r -= (st[i] - st[i - 1] + 12) % 12; lamps[i].classList.add('on'); lamps[i].textContent = hs[st[i]].textContent; if (i === st.length - 1) { el.textContent = 'はじめから'; note.textContent = 'ぷつん。ばねが切れて、動かなくなった。'; } }
  box.dataset.i = i; box.dataset.r = r; hs.forEach((x, k) => { x.style.transform = `rotate(${(k + r) * 30}deg) translateY(-94px) rotate(${-(k + r) * 30}deg)`; });
};

// ---- 屋台：レシートの「個数」は、品名の何文字目かを表している（店の見本から気づく） ----
const GOODS = 'りんごあめ わたあめ たこやき やきそば らむね かきごおり いかやき べっこうあめ ふらんくふると とうもろこし ちょこばなな からあげ すいか おめん ふうせん かざぐるま すーぱーぼーる みずふうせん こおりみず あまざけ おでん くれーぷ いちごあめ ぶどうあめ もちだんご やきとり ひやしあめ ほしいも くろみつもち きなこもち ぬいぐるみ おもちゃのへび ねこのおめん さるのおめん うちわ せんす はなび よーよー すずのねつけ てぬぐい わらいぶくろ まめだいふく けむりだま そふとくりーむ むぎちゃ ゆずさいだー れもねーど ろけっとはなび にんぎょうやき ひよこまんじゅう つりざお あみ えびせん めだか るびーのゆびわ なつみかん かめのふえ あさりごはん のしいか しおせんべい そらまめ へびのふえ ほたるかご みかんあめ ゆでたまご もものかんづめ とりのふえ ぬりえ'.split(' ').filter(w => !/[ーゃゅょっぁぃぅぇぉ]/.test(w));
const receipt = {
  id: 'receipt', ok: (w, c) => len(3, 5)(w, c) && [...w].every(ch => GOODS.some(g => [...g].indexOf(ch) >= 0)),
  gen(ans, R, { K }, lv) {
    const mk = (w, used) => { const out = []; for (const ch of w) { const o = R.shuffle(GOODS.filter(g => !used.has(g)).flatMap(g => [...g].map((c, i) => [g, i + 1, c])).filter(x => x[2] === ch)), pk = o.find(x => x[1] > 1) || o[0]; if (!pk) return null; used.add(pk[0]); out.push({ g: pk[0], n: pk[1] }); } return out; };
    for (let t = 0; t < 60; t++) {
      const used = new Set(), it = mk(ans, used); if (!it || it.every(x => x.n === it[0].n)) continue;
      const nm = R.shuffle(BANK.filter(w => [...w].length === 3 && w !== ans && K.ok(w)))[0], ex = mk(nm, used); if (!ex || new Set(ex.map(x => x.n)).size < 2) continue;
      // 見本は、まちがった読み方（最初の字・最後の字・個数＝品名の字数）では合わない物にする
      if (ex.filter(x => x.n !== [...x.g].length).length < 2 || ex.filter(x => x.n !== 1).length < 2) continue;
      return { lv, it, ex, nm };
    }
    return null;
  },
  solve: d => [d.it.map(x => [...x.g][x.n - 1]).join('')],
  hints: (d, ans) => ['見本のレシートの名前は、品物の名前の中から1字ずつ取ってできている。どの字を取ったのだろう。', '個数は、買った数ではない。2つなら2文字目、3つなら3文字目。上から順に、品物の名前の字を読む。', head(ans)],
  view(d, h, th) {
    const rc = (l, nm, t, mark) => `<div class="cs-rcp"><small>${t}</small>${l.map(x => `<p><span>${[...x.g].map((c, i) => (mark && i === x.n - 1 ? `<mark>${h.esc(c)}</mark>` : h.esc(c))).join('')}</span><b>${x.n}つ</b></p>`).join('')}<p class="nm"><span>お名前</span><b>${nm}</b></p></div>`;
    return say(d, th, '屋台のレシートが2枚。片方は、名前が破れている。') + `<div class="cs-rcps">${rc(d.ex, h.esc(d.nm), '見本', d.lv === 1)}${rc(d.it, '？'.repeat(d.it.length), 'ひろったもの')}</div>`;
  }
};

// ---- コースターの写真：乗る前と降りた後で、帽子を飛ばされた人がいる（到着の写真は前から撮ったので並びが逆） ----
const SHC = ['#c4513a', '#3f6fae', '#d8a02d', '#5c8f4a'], HAT = ['#8a4b9c', '#2f6f73', '#b5523b', '#46506e'];
const person = (p, hat, back) => {
  const pat = [``, `<path d="M8 34h28M8 40h28" stroke="#fff" stroke-width="2.4"/>`, [[14, 36], [22, 40], [30, 36]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.2" fill="#fff"/>`).join(''), `<path d="M22 30v16" stroke="#fff" stroke-width="3"/>`][p.s];
  const hair = back ? `<circle cx="22" cy="17" r="10" fill="#4a3426"/>` : '';
  const tail = [``, `<path d="M11 17q-6 8-2 14M33 17q6 8 2 14" fill="none" stroke="#4a3426" stroke-width="5" stroke-linecap="round"/>`, `<circle cx="11" cy="11" r="5" fill="#4a3426"/><circle cx="33" cy="11" r="5" fill="#4a3426"/>`][p.r];
  return `<svg viewBox="0 0 44 48" width="36" height="39" aria-hidden="true">${tail}<path d="M8 47v-8q0-11 14-11t14 11v8z" fill="${SHC[p.s]}" stroke="#22262e" stroke-width="1.3"/>${pat}<circle cx="22" cy="17" r="10" fill="#f3cfa8" stroke="#22262e" stroke-width="1.3"/>${hair}${back ? '' : `<circle cx="18" cy="18" r="1.5" fill="#22262e"/><circle cx="26" cy="18" r="1.5" fill="#22262e"/><path d="M19 22q3 2 6 0" fill="none" stroke="#22262e" stroke-width="1.3"/><path d="M12 14q10-9 20 0" fill="none" stroke="#4a3426" stroke-width="4"/>`}${hat ? `<path d="M8 11h28v3H8zM13 11V3q9-4 18 0v8z" fill="${HAT[(p.s + p.r) % 4]}" stroke="#22262e" stroke-width="1.2"/>` : ''}</svg>`;
};
const photo = {
  id: 'photo', ok: len(3, 6),
  gen(ans, R, { K }, lv) {
    const a = [...ans], L = a.length, all = []; for (let s = 0; s < 4; s++) for (let r = 0; r < 3; r++) all.push({ s, r });
    const ps = R.shuffle(all), at = R.shuffle([...Array(12).keys()]).slice(0, L).sort((x, y) => x - y), dc = fill(R, K, a, 12 - L); let k = 0;
    const before = ps.map((p, i) => ({ ...p, ch: at.includes(i) ? a[at.indexOf(i)] : dc[k++], off: at.includes(i) }));
    const d = { lv, before, flip: lv > 1 };
    if (d.flip) { const wrong = [...Array(12).keys()].filter(i => before[11 - i].off).map(i => before[i].ch).join(''); if (wrong === ans) return null; } // 逆に気づかなくても読めるものは作らない
    return d;
  },
  solve: d => [d.before.filter(p => p.off).map(p => p.ch).join('')],
  hints: (d, ans) => ['2枚の写真を、同じ服・同じ髪の人どうしで見くらべる。出発のときにあって、到着のときに無い物はないだろうか。', `空の上で、帽子を飛ばされた人が、何人かいる。その人たちが出発のときに座っていた席の字を、上の段の左から順に読む。${d.flip ? '到着の写真は前から撮ったので、席の並びが逆になっている。' : ''}`, head(ans)],
  view(d, h, th) {
    const seat = i => (d.flip ? 11 - i : i);
    return say(d, th, 'コースターの記念写真が2枚。') + `<div class="cs-photos"><figure><div>${d.before.map(p => `<span>${person(p, 1, d.flip)}<b>${h.esc(p.ch)}</b></span>`).join('')}</div><figcaption>出発${d.flip ? '（うしろから）' : ''}</figcaption></figure><figure><div>${d.before.map((_, i) => `<span>${person(d.before[seat(i)], !d.before[seat(i)].off, 0)}<b>&nbsp;</b></span>`).join('')}</div><figcaption>到着${d.flip ? '（前から）' : ''}</figcaption></figure></div>`;
  }
};

// ---- まねっこ人形：聞いた言葉を、決まったやり方で言いかえる。試しに話しかけて、やり方を見抜く ----
const sh = q => w => { const o = [...w].map(c => G50.indexOf(c) + q); return o.some(i => i < 0 || i > 44) || [...w].some(c => G50.indexOf(c) < 0 || G50.indexOf(c) > 43) ? null : o.map(i => G50[i]).join(''); };
const rev = w => [...w].reverse().join('');
const RULE = {
  rev: { f: rev, b: rev, t: 'うしろから逆さまに言っている', u: 'いま言っている言葉を、うしろから読めばよい。' },
  rot: { f: w => w.slice(1) + w[0], b: w => w.slice(-1) + w.slice(0, -1), t: '最初の字を、いちばん後ろへ回して言っている', u: 'いま言っている言葉の、最後の字を先頭へ戻せばよい。' },
  next: { f: sh(1), b: sh(-1), t: 'どの字も、五十音の1つ次の字に変えて言っている（あ→い、か→き）', u: 'どの字も、1つ前の字へ戻せばよい。' },
  prev: { f: sh(-1), b: sh(1), t: 'どの字も、五十音の1つ前の字に変えて言っている（い→あ、き→か）', u: 'どの字も、1つ次の字へ戻せばよい。' },
  revnext: { f: w => { const x = sh(1)(w); return x && rev(x); }, b: w => { const x = sh(-1)(rev(w)); return x; }, t: 'どの字も五十音の1つ次の字に変えて、しかも逆さまに言っている', u: 'うしろから読んで、どの字も1つ前の字へ戻せばよい。' }
};
const dollKeys = lv => (lv === 1 ? ['rev', 'rot'] : lv === 2 ? ['rot', 'next', 'prev'] : ['next', 'prev', 'revnext']);
const doll = {
  id: 'doll', ok: (w, c) => len(3, 6)(w, c) && uniq([...w]).length >= 3 && [...w].every(ch => { const i = G50.indexOf(ch); return i > 0 && i < 43; }),
  gen(ans, R, { K }, lv) {
    const key = R.pick(dollKeys(lv)), F = RULE[key].f, out = F(ans); if (!out || out === ans || RULE[key].b(out) !== ans) return null;
    for (let t = 0; t < 80; t++) {
      const sm = R.shuffle(BANK.filter(w => K.ok(w) && [...w].length <= 4 && [...w].length >= 3 && w !== ans && uniq([...w]).length >= 3 && F(w) && F(w) !== w)).slice(0, 3).map(w => [w, F(w)]);
      const d = { lv, sm, out }; if (sm.length === 3 && this.solve(d).length === 1) return d;
    }
    return null;
  },
  solve: d => uniq(Object.values(RULE).filter(r => d.sm.every(([a, b]) => r.f(a) === b)).map(r => r.b(d.out)).filter(Boolean)),
  hints: (d, ans, th = {}) => [`3つの言葉を、${th.nm || '人形'}に話しかけてみる。返事は、もとの言葉とどこがちがうだろう。`, (r => `${th.nm || '人形'}は、${r.t}。${r.u}`)(Object.values(RULE).find(r => d.sm.every(([a, b]) => r.f(a) === b))), head(ans)],
  view: (d, h, th) => say(d, th, 'まねっこ人形が、だれかの言葉をまねしている。') + `<div class="cs-doll"><span class="dl" role="img" aria-label="${th.nm || '人形'}">${th.pic === 'eye' ? EYE : th.em || '🤡'}</span><p class="bub" aria-live="polite">「${h.esc(d.out)}」</p></div><p class="cs-lab">${th.nm || '人形'}に話しかける</p><div class="cs-lbtn">${d.sm.map(([a, b]) => `<button type="button" class="cs-btn" data-toy="cs_doll" data-b="${h.esc(b)}">${h.esc(a)}</button>`).join('')}</div><ul class="cs-said"></ul><p class="cs-lab">さいごに${th.nm || '人形'}が聞いた、もとの言葉は？</p>`
};
TOYS.cs_doll = el => {
  const cs = el.closest('.cs'), ul = cs.querySelector('.cs-said'), a = el.textContent; el.setAttribute('aria-pressed', 'true');
  if ([...ul.children].some(x => x.dataset.a === a)) return;
  const li = document.createElement('li'); li.dataset.a = a; li.innerHTML = `<span></span><i>→</i><b></b>`; li.querySelector('span').textContent = a; li.querySelector('b').textContent = `「${el.dataset.b}」`; ul.append(li);
};

Object.assign(MECH, { hands, mirror, ghosts, turn, receipt, photo, doll });

// ---- 番号：灯りのついた乗り物が、番号の数だけまたたく（まとめて8秒で1まわり） ----
export const blink = n => { const T = 8, on = 0.55, v = [], k = []; for (let i = 0; i < n; i++) { v.push(1, 0.12); k.push(i * 2 * on / T, (i * 2 + 1) * on / T); } return `<svg viewBox="0 0 24 24" width="26" height="26" role="img" aria-label="またたく灯り"><circle cx="12" cy="12" r="11" fill="#ffcf4a" opacity=".35"><animate attributeName="opacity" calcMode="discrete" dur="${T}s" repeatCount="indefinite" values="${v.map(x => (x === 1 ? 0.55 : 0)).join(';')}" keyTimes="${k.map(x => x.toFixed(4)).join(';')}"/></circle><circle cx="12" cy="12" r="7" fill="#ffcf4a" stroke="#7a5a1a" stroke-width="1.5"><animate attributeName="opacity" calcMode="discrete" dur="${T}s" repeatCount="indefinite" values="${v.join(';')}" keyTimes="${k.map(x => x.toFixed(4)).join(';')}"/></circle></svg>`; };
