// レイトン風の型（担当F）の共通部品：
// 1つの謎に小さな図が答えの字数ぶん並び、それぞれの図から数が1つ決まる。数→字の凡例を必ず画面に出し、図の順に字を読む
export const okLen = (a, b) => (w, { K }) => K.chars(w).length >= a && K.chars(w).length <= b;
export const FONT = 'font-family:"Zen Old Mincho",serif;';
export const NUMS = '①②③④';
export const CW = { s: 78, m: 104, l: 156 };

// 図ごとに mk(R)→{fig, n} で作る。数 n は図の中で重ならないようにし、凡例（数→字）に、ほかの字のおとりを足す
export function build(A, R, K, mk, pool, size = 7) {
  for (let t = 0; t < 80; t++) {
    const figs = [], ns = []; let bad = false;
    for (let i = 0; i < A.length && !bad; i++) {
      let f = null;
      for (let u = 0; u < 60 && !f; u++) { const x = mk(R); if (x && !ns.includes(x.n)) f = x; }
      if (!f) bad = true; else { figs.push(f.fig); ns.push(f.n); }
    }
    if (bad) continue;
    const dc = R.shuffle(K.G.filter(c => !A.includes(c)));
    const key = A.map((c, i) => [ns[i], c]);
    const extra = R.shuffle([...new Set(pool)].filter(v => !ns.includes(v)));
    for (let i = 0; key.length < Math.max(size, A.length + 2) && i < extra.length; i++) key.push([extra[i], dc[i]]);
    key.sort((x, y) => x[0] - y[0]);
    if (key.map(k => k[1]).join('').includes(A.join(''))) continue; // 凡例の並びに答えがそのまま出ない
    return { figs, key };
  }
  return null;
}
// 図から数を計算して凡例で字にする。凡例の数が重なる・表にない数になる場合は答えなし
export function solveBy(calc) {
  return d => {
    const m = new Map();
    for (const [n, c] of d.key) { if (m.has(n)) return []; m.set(n, c); }
    const out = [];
    for (const f of d.figs) { const n = calc(f, d); if (n == null || !Number.isFinite(n)) return []; const c = m.get(Math.round(n * 1e6) / 1e6); if (c === undefined) return []; out.push(c); }
    return [out.join('')];
  };
}
export const svg = (w, h, inner) => `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg" style="display:block;margin:0 auto;max-width:100%;color:inherit" font-family="'Zen Kaku Gothic New',sans-serif" aria-hidden="true">${inner}</svg>`;
export const tx = (x, y, s, size = 10, extra = '') => `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" ${/fill="/.test(extra) ? '' : 'fill="currentColor"'} ${extra}>${s}</text>`;
export const line = (x1, y1, x2, y2, w = 1, extra = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${/stroke="/.test(extra) ? '' : 'stroke="currentColor"'} stroke-width="${w}" ${extra}/>`;
export const f1 = v => Math.round(v * 10) / 10;

export const note = s => `<div style="font-size:12px;line-height:1.5;color:var(--sub,#666);margin:3px 0;text-align:center">${s}</div>`;
export const cap = s => `<div style="font-size:11px;line-height:1.35;color:var(--sub,#666);padding:0 2px 2px">${s}</div>`;
// 図の箱を並べる。cw は箱の幅（78なら4つ、104なら3つが1段に並ぶ）
export function board(boxes, cw) {
  return `<div style="display:flex;flex-wrap:wrap;gap:4px;justify-content:center;margin:4px 0">${boxes.map((b, i) => `<div style="width:${cw}px;box-sizing:border-box;border:1px solid var(--line,#999);border-radius:8px;background:var(--box,#fff);padding:1px 0 2px;text-align:center"><div style="font-size:11px;color:var(--sub,#666);line-height:14px">${NUMS[i]}</div>${b}</div>`).join('')}</div>`;
}
// 数→字の凡例（必ず画面に出す）
export function legend(key, h, unit = '') {
  return `<div style="display:flex;flex-wrap:wrap;gap:3px;justify-content:center;margin:4px 0 2px">${key.map(([n, c]) => `<span style="display:inline-flex;align-items:center;gap:2px;padding:1px 7px;border:1px solid var(--line,#999);border-radius:12px;background:var(--soft,#f1eee8);font-size:12px;white-space:nowrap;font-variant-numeric:tabular-nums">${n}${unit}<span style="color:var(--sub,#666)">→</span><b style="font-size:16px;${FONT}">${h.esc(c)}</b></span>`).join('')}</div>`;
}
export const wrap = inner => `<div style="max-width:330px;margin:0 auto;box-sizing:border-box">${inner}</div>`;
export const hint3 = (a, b) => (d, ans) => [a, b, `最初の図の答えは「${[...ans][0]}」。`];
// 整数の最大公約数
export const gcd = (a, b) => (b ? gcd(b, a % b) : a);
