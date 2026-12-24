// 「むずかしい」だけの、もうひとひねり
// ① 言いかえ：盤で読んだ言葉は、そのままでは通らない。部屋に残った「書き直しのあと」2組から直し方を見抜いて、同じように直した言葉が答え
// ② 奥の扉：最後の扉の内側にある2枚目の扉。彫られた道を地図に重ね、足を止めた部屋の札から、点の数だけ進んだ字を読む
import { BANK } from './words.js';
const G50 = 'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわ';
const sh = q => w => { const o = [...w].map(c => { const i = G50.indexOf(c); return i < 0 ? -1 : i + q; }); return o.some(i => i < 0 || i >= G50.length) ? null : o.map(i => G50[i]).join(''); };
const rev = w => [...w].reverse().join('');
const swap = w => { const a = [...w]; for (let i = 0; i + 1 < a.length; i += 2) [a[i], a[i + 1]] = [a[i + 1], a[i]]; return a.join(''); };
const ends = w => { const a = [...w]; [a[0], a[a.length - 1]] = [a[a.length - 1], a[0]]; return a.join(''); };
const rotL = w => w.slice(1) + w[0], rotR = w => w.slice(-1) + w.slice(0, -1);
// f：読んだ言葉→答え　b：答え→読んだ言葉
export const TWIST = {
  rev: { f: rev, b: rev, t: 'うしろから逆さまに' },
  rotL: { f: rotL, b: rotR, t: '最初の字を、いちばん後ろへ' },
  rotR: { f: rotR, b: rotL, t: '最後の字を、いちばん前へ' },
  swap: { f: swap, b: swap, t: '2字ずつ、前と後ろを入れかえて' },
  ends: { f: ends, b: ends, t: '最初と最後の字だけを入れかえて' },
  next: { f: sh(1), b: sh(-1), t: 'どの字も、五十音の1つ次の字へ' },
  prev: { f: sh(-1), b: sh(1), t: 'どの字も、五十音の1つ前の字へ' },
  // x：重ね技（いちばん上の段だけ）
  revnext: { x: true, f: w => { const v = sh(1)(w); return v && rev(v); }, b: w => sh(-1)(rev(w)), t: 'どの字も五十音の1つ次の字にして、そのうえ逆さまに' },
  revprev: { x: true, f: w => { const v = sh(-1)(w); return v && rev(v); }, b: w => sh(1)(rev(w)), t: 'どの字も五十音の1つ前の字にして、そのうえ逆さまに' },
  swapnext: { x: true, f: w => { const v = sh(1)(w); return v && swap(v); }, b: w => sh(-1)(swap(w)), t: 'どの字も五十音の1つ次の字にして、そのうえ2字ずつ前後を入れかえて' }
};
const uniq = a => [...new Set(a)];
export const twistOut = (tw, mid) => uniq(Object.values(TWIST).filter(r => tw.sm.every(([a, b]) => r.f(a) === b)).map(r => r.f(mid)).filter(Boolean));
// 答え ans の部屋に、使う決まりと見本を決める（作れなければ null）。ban＝この回でもう使った決まり
export function makeTwist(ans, R, K, ban = [], lv = 4) {
  for (const key of R.shuffle(Object.keys(TWIST).filter(k => !ban.includes(k) && (lv >= 5 || !TWIST[k].x)))) {
    const r = TWIST[key], mid = r.b(ans); if (!mid || mid === ans || r.f(mid) !== ans || !K.ok(mid)) continue;
    const n = [...ans].length, bk = BANK.filter(w => K.ok(w) && w !== ans && uniq([...w]).length === [...w].length && r.b(w) && r.b(w) !== w);
    for (let t = 0; t < 40; t++) {
      const a = R.pick(bk.filter(w => [...w].length === n && n <= 5).concat(n > 5 ? bk.filter(w => [...w].length === 4) : [])), b = R.pick(bk.filter(w => [...w].length === (n === 4 ? 5 : 4))); if (!a || !b || a === b) continue;
      const tw = { key, mid, sm: [[r.b(a), a], [r.b(b), b]] }, o = twistOut(tw, mid);
      if (o.length === 1 && o[0] === ans) return tw;
    }
  }
  return null;
}
const slipHtml = (tw, esc, seal = '') => `<div class="cs-tw" role="group" aria-label="書き直しのあと"><small>書き直しのあと${seal ? `<b class="seal">${seal}</b>` : ''}</small>${tw.sm.map(([a, b]) => `<span><s>${esc(a)}</s><i aria-label="を直して">→</i><b>${esc(b)}</b></span>`).join('')}</div>`;
// 謎の部屋に出すもの：見本そのもの。いちばん上の段では、印だけ（見本は、同じ印の紙切れとして別の場所に落ちている）
export const twistHtml = (tw, esc) => (tw.seal ? `<p class="cs-seal">すみに、小さな印。<b class="seal">${tw.seal}</b></p>` : slipHtml(tw, esc));
// 場所 cells（番号の列）に落ちている紙切れ。拾う手間は無く、行けば読めて、手帳にも残る
export const slipsAt = (g, cells, esc) => (g.slips || []).filter(s => cells.includes(s.c)).map(s => slipHtml(g.puzzles.find(p => p.id === s.id).tw, esc, s.seal)).join('');
// 紙切れの置き場所：人のいる場所と入口へ散らす。どの順に進んでも詰まないことを、地図の上で確かめてから決める
export function reachAll(g, at) {
  const cell = {}, solved = new Set(); g.puzzles.forEach(p => { cell[p.cell] = p; });
  const shut = c => { const p = cell[c]; return !!p && !!p.lock && !p.lock.every(x => solved.has(x)); };
  for (let r = 0; r < 20; r++) {
    const seen = new Set([0]), q = [0]; while (q.length) { const x = q.shift(); if (shut(x)) continue; g.map.edges.forEach(([a, b]) => { const y = a === x ? b : b === x ? a : -1; if (y >= 0 && !seen.has(y)) { seen.add(y); q.push(y); } }); }
    const n = solved.size; g.puzzles.forEach(p => { if (seen.has(p.cell) && !shut(p.cell) && (!p.tw || seen.has(at[p.id])) && (p.far == null || seen.has(p.far))) solved.add(p.id); });
    if (solved.size === g.puzzles.length) return true; if (solved.size === n) return false;
  }
  return false;
}
export function placeSlips(g, R, isFar) {
  const cs = g.map.cells.filter(c => c.kind !== 'puzzle').map(c => c.i), ps = g.puzzles.filter(p => p.tw), seals = R.shuffle(['◆', '●', '▲', '★', '■']);
  for (let t = 0; t < 80; t++) {
    const at = {}, o = R.shuffle(cs); ps.forEach((p, i) => { at[p.id] = o[i % o.length]; });
    // 別の場所にある物は、なるべく人のいる場所へ（入口は、はじめから見えているため）
    const fs = g.puzzles.filter(p => p.tier === 'small' && isFar(p)), ns = R.shuffle(g.map.cells.filter(c => c.kind === 'npc').map(c => c.i)); fs.forEach((p, i) => { p.far = (ns.length ? ns : cs)[i % (ns.length || cs.length)]; }); g.farAll = fs;
    if (!reachAll(g, at)) continue;
    ps.forEach((p, i) => { p.tw.seal = seals[i]; p.hints[1] = `出てきた言葉は、そのままでは通らない。盤と同じ印の紙切れが、人のいる場所か入口に落ちている。その紙切れの書き直しは、2つとも「${TWIST[p.tw.key].t}」直してある。`; }); return ps.map((p, i) => ({ id: p.id, c: at[p.id], seal: seals[i] }));
  }
  return null;
}
export const twistHints = (hs, tw) => [hs[1], `出てきた言葉は、そのままでは通らない。書き直しのあとは、2つとも「${TWIST[tw.key].t}」直してある。`, hs[2]];

// ---- 奥の扉 ----
// 彫り方は4種類：pip＝黒い点の数だけ頭から／ring＝白い輪の点は、うしろから数える／slot＝字数ぶんのマスのうち、黒いマスの字／turn＝点は pip と同じで、地図が回して彫ってある（入口の印が手がかり）
export const INNER = {
  pip: { how: '道が立ち寄る部屋の札を、点の数だけ数えた字が、本当の答えだった。', clue: 'この四角の並び、見おぼえがある。歩いてきた地図だ。彫られた道は、場所から場所へ。小さな点は……その場所の札の字を、いくつめまで数えるか。読む順は、もう番号ではない。道のとおりだ。' },
  ring: { how: '道が立ち寄る部屋の札を、黒い点は頭から、白い点はうしろから、その数だけ数えた字が、本当の答えだった。', clue: 'この四角の並び、見おぼえがある。歩いてきた地図だ。小さな点は、その場所の札の字を、いくつめまで数えるか。けれど、点には黒と白がある。……白いほうは、反対の端から数えたら、どうなるだろう。読む順は、もう番号ではない。道のとおりだ。' },
  slot: { how: '道が立ち寄る部屋の札を、横に並んだマスと重ね、黒いマスに当たる字が、本当の答えだった。', clue: 'この四角の並び、見おぼえがある。歩いてきた地図だ。道が立ち寄る所の、小さなマスの列。数えてみると、その場所の札の字の数と、ぴったり同じだ。読む順は、もう番号ではない。道のとおりだ。' },
  turn: { how: 'ただし、地図は回して彫ってあった。入口の印を合わせてから、道が立ち寄る部屋の札を、点の数だけ数えた字が、本当の答えだった。', clue: '四角の並びに、小さな門の印がひとつ。……入口だ。これは、歩いてきた地図を回したものだ。小さな点は、その場所の札の字を、いくつめまで数えるか。読む順は、もう番号ではない。道のとおりだ。' }
};
export const readInner = (g, d = g.inner) => { const byCell = {}; g.puzzles.filter(p => p.tier === 'small').forEach(p => { byCell[p.cell] = p; }); return d.st.map(s => { const a = [...(byCell[s.c] || { answer: '' }).answer]; return (s.b ? a[a.length - s.k] : a[s.k - 1]) || ''; }).join(''); };
export function makeInner(g, C, R, K, len, U0) {
  const sm = g.puzzles.filter(p => p.tier === 'small'), ng = new Set(g.puzzles.map(p => p.answer).concat([g.T, g.B]));
  if (ng.has(U0) || !K.ok(U0) || [...U0].length !== len) return null;
  for (let q = 0; q < 12; q++) {
    const U = U0;
    const st = [], go = k => {
      if (k === [...U].length) return true;
      for (const p of R.shuffle(sm)) { if (st.some(s => s.c === p.cell)) continue; const at = R.shuffle([...p.answer].map((c, i) => (c === [...U][k] ? i + 1 : 0)).filter(Boolean))[0]; if (!at) continue; st.push({ c: p.cell, k: at }); if (go(k + 1)) return true; st.pop(); }
      return false;
    };
    if (!go(0)) continue;
    // 札を番号の順にたどるだけの道は使わない
    const no = st.map(s => sm.find(p => p.cell === s.c).tag.no); if (no.every((x, i) => !i || x > no[i - 1])) continue;
    const kind = R.pick(Object.keys(INNER)), L = c => [...sm.find(p => p.cell === c).answer].length;
    if (kind === 'ring') { const w = R.shuffle(st.map((_, i) => i)), n = R.int(2, st.length - 2 || 1); st.forEach((s, i) => { if (w.indexOf(i) < n) { s.b = 1; s.k = L(s.c) + 1 - s.k; } }); }
    if (kind === 'slot') st.forEach(s => { s.n = L(s.c); });
    return { U, st, kind, q: kind === 'turn' ? R.int(1, 3) : 0 };
  }
  return null;
}
// 飾り彫りのふちの見方（始まりの輪と、点・マスの数え方）。道と地図の合わせ方は書かない（そこは自分で気づく）
const kS = (b, w = 26) => `<svg viewBox="0 0 ${w} 18" width="${w}" height="18" aria-hidden="true">${b}</svg>`, kP = (n, f) => Array.from({ length: n }, (_, i) => `<circle cx="${7 + i * 11}" cy="9" r="3.6" fill="${f ? '#fffaf0' : '#2b1d12'}" stroke="#2b1d12" stroke-width="1.6"/>`).join('');
export const innerKey = g => { const k = g.inner.kind, it = [[kS('<circle cx="13" cy="9" r="7" fill="none" stroke="#9a3b24" stroke-width="2.4"/>'), 'はじまり']];
  if (k === 'slot') it.push([kS([0, 1, 2].map(i => `<rect x="${3 + i * 7}" y="5" width="6" height="8" fill="${i === 1 ? '#2b1d12' : '#fffaf0'}" stroke="#2b1d12"/>`).join('')), '読む字']); else it.push([kS(kP(2, 0)), '前から2つ目']);
  if (k === 'ring') it.push([kS(kP(2, 1)), '後ろから2つ目']);
  if (k === 'turn') it.push([kS('<path d="M6 16V8a7 7 0 0 1 14 0v8zM13 1.500V16" fill="none" stroke="#5d4a30" stroke-width="2"/>'), '入口']);
  return `<span class="cvkey">${it.map(([s, t]) => `<span>${s}<i>${t}</i></span>`).join('')}</span>`; };
export function innerSvg(g) {
  const { map, inner } = g, S = 46, G = 20, P = 12, q = inner.q || 0;
  // q：右まわりに90度を何回まわして彫ってあるか
  const at = c => { const x = map.cells[c], [r, k] = q === 1 ? [x.c, map.H - 1 - x.r] : q === 2 ? [map.H - 1 - x.r, map.W - 1 - x.c] : q === 3 ? [map.W - 1 - x.c, x.r] : [x.r, x.c]; return [P + k * (S + G) + S / 2, P + r * (S + G) + S / 2]; };
  // 場所の無い列や段は、地図では見えない。彫り物でも空けずに詰める
  const bb = [0, 1].map(k => { const v = map.cells.map(x => at(x.i)[k]); return [Math.min(...v) - S / 2 - P, Math.max(...v) + S / 2 + P]; }), [bx, by] = bb.map(v => v[0]), [bw, bh] = bb.map(v => v[1] - v[0]);
  const o = map.cells.map(x => { const [cx, cy] = at(x.i); return `<rect x="${cx - S / 2}" y="${cy - S / 2}" width="${S}" height="${S}" rx="9" fill="#e9dfc8" stroke="#8a7657" stroke-width="2"/>`; });
  if (q) { const [cx, cy] = at(0); o.push(`<path d="M${cx - 9} ${cy + 13}V${cy - 3}a9 9 0 0 1 18 0V${cy + 13}zM${cx} ${cy - 12}V${cy + 13}" fill="none" stroke="#5d4a30" stroke-width="2.6"/>`); }
  // 道：四角のふちから次の四角のふちまで、四角の上に引く。曲げ方は、ほかの点や四角・前の線の端にいちばん重ならないものを選ぶ（重なると、どこから出た道か分からない）
  const f1 = v => v.toFixed(1), stops = inner.st.map(s => at(s.c)), used = [];
  inner.st.forEach((s, i) => {
    if (!i) return; const [ax, ay] = stops[i - 1], [zx, zy] = stops[i], dx = zx - ax, dy = zy - ay, l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l;
    const best = [0, 26, -26, 46, -46, 66, -66].map(bend => {
      const mx = (ax + zx) / 2 + nx * bend, my = (ay + zy) / 2 + ny * bend, la = Math.hypot(mx - ax, my - ay), lb = Math.hypot(zx - mx, zy - my), vx = (zx - mx) / lb, vy = (zy - my) / lb;
      const sx = ax + (mx - ax) / la * 20, sy = ay + (my - ay) / la * 20, ex = zx - vx * 20, ey = zy - vy * 20, pts = Array.from({ length: 21 }, (_, k) => { const t = k / 20, u = 1 - t; return [u * u * sx + 2 * u * t * mx + t * t * ex, u * u * sy + 2 * u * t * my + t * t * ey]; });
      let bad = Math.abs(bend) * 0.05;
      pts.forEach(([x, y], k) => { if (x < bx + 5 || y < by + 5 || x > bx + bw - 5 || y > by + bh - 5) bad += 50;
        stops.forEach(([cx, cy], n) => { if (n !== i && n !== i - 1 && Math.hypot(x - cx, y - cy) < 19) bad += 20; });
        map.cells.forEach(c => { const [cx, cy] = at(c.i); if (!stops.some(q => q[0] === cx && q[1] === cy) && Math.abs(x - cx) < S / 2 && Math.abs(y - cy) < S / 2) bad += 1; });
        if (used.some(([a, b]) => Math.hypot(x - a, y - b) < 7)) bad += k < 3 || k > 17 ? 4 : 1.5; });
      return { bad, mx, my, sx, sy, ex, ey, vx, vy, pts };
    }).sort((a, b) => a.bad - b.bad)[0], { mx, my, sx, sy, ex, ey, vx, vy } = best; used.push(...best.pts);
    o.push(`<path d="M${f1(sx)} ${f1(sy)}Q${f1(mx)} ${f1(my)} ${f1(ex)} ${f1(ey)}" fill="none" stroke="#9a3b24" stroke-width="3.2" stroke-linecap="round"/><path d="M${f1(ex)} ${f1(ey)}l${f1(-vx * 9 - vy * 6)} ${f1(-vy * 9 + vx * 6)}M${f1(ex)} ${f1(ey)}l${f1(-vx * 9 + vy * 6)} ${f1(-vy * 9 - vx * 6)}" stroke="#9a3b24" stroke-width="3.2" stroke-linecap="round"/>`);
  });
  const PIP = { 1: [[0, 0]], 2: [[-6, 0], [6, 0]], 3: [[-7, 5], [7, 5], [0, -6]], 4: [[-6, -6], [6, -6], [-6, 6], [6, 6]], 5: [[-7, -7], [7, -7], [-7, 7], [7, 7], [0, 0]], 6: [[-6, -9], [6, -9], [-6, 0], [6, 0], [-6, 9], [6, 9]] };
  inner.st.forEach((s, i) => { const [cx, cy] = at(s.c); if (!i) o.push(`<circle cx="${cx}" cy="${cy}" r="${s.n ? 20.5 : 17}" fill="none" stroke="#9a3b24" stroke-width="2.5"/>`); if (s.n) for (let j = 0; j < s.n; j++) o.push(`<rect x="${(cx + (j - s.n / 2) * 6.6 + 0.6).toFixed(1)}" y="${cy - 3.6}" width="5.4" height="7.2" fill="${j === s.k - 1 ? '#2b1d12' : '#fffaf0'}" stroke="#2b1d12" stroke-width="1.1"/>`); else PIP[s.k].forEach(([x, y]) => o.push(`<circle cx="${cx + x}" cy="${cy + y}" r="${s.b ? 3.7 : 4.4}" fill="${s.b ? '#fffaf0' : '#2b1d12'}" stroke="#2b1d12" stroke-width="${s.b ? 1.7 : 0}"/>`)); });
  return `<svg class="cs-svg inner${bw > bh ? ' wide' : bh > bw * 2 ? ' tall' : ''}" viewBox="${bx} ${by} ${bw} ${bh}" width="${bw}" height="${bh}" role="img" aria-label="四角のならびの上に、矢印の道と、${inner.kind === 'slot' ? '小さなマスの列' : inner.kind === 'ring' ? '黒い点と白い点' : '点'}が彫ってある${q ? '。門の印がひとつ' : ''}">${o.join('')}</svg>`;
}
