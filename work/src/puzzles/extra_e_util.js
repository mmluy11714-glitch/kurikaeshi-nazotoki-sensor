// 担当eの型の共通部品：舞台が変わっても使える「物の絵＋1字」の道具
export const okLen = (a, b) => (w, { K }) => K.chars(w).length >= a && K.chars(w).length <= b;
export const FONT = 'font-family:"Zen Old Mincho",serif;';
export const wrap = inner => `<div style="max-width:330px;margin:0 auto;box-sizing:border-box">${inner}</div>`;
export const note = (s, extra = '') => `<div style="font-size:12px;line-height:1.5;color:var(--sub,#666);margin:3px 0;${extra}">${s}</div>`;
export const rule = s => `<div style="font-size:13px;line-height:1.5;margin:3px 0;padding:3px 8px;border-left:3px solid var(--line,#999);background:var(--soft)">${s}</div>`;
export const badge = (c, size = 18) => `<span style="display:inline-flex;align-items:center;justify-content:center;width:${size}px;height:${size}px;border-radius:50%;background:var(--box,#fff);border:1px solid var(--line,#999);font-size:${size - 6}px;line-height:1;box-sizing:border-box;${FONT}">${c}</span>`;
export const chip = (s, extra = '') => `<span style="display:inline-flex;align-items:center;gap:3px;min-height:26px;padding:0 8px;border:1px solid var(--line,#999);border-radius:13px;background:var(--box,#fff);font-size:14px;box-sizing:border-box;${extra}">${s}</span>`;
export const NUM = '①②③④⑤⑥⑦⑧';
export const len = s => [...s].length;

// 物の絵（絵文字）と名前の一覧。名前は、誰でも同じに呼べる身近な物だけ。ひらがなの清音だけで2〜5字
const NAMES = ('りんご ばなな すいか ぶどう いちご もも とまと にんじん ぱん おにぎり みかん れもん たまご すし だんご あめ なす きゅうり きうい なし たまねぎ とうもろこし ごはん はちみつ ぷりん くり わいん ' +
  'いぬ ねこ うさぎ くま ぱんだ とら ぶた かえる さる にわとり ぺんぎん ふくろう かめ へび たこ かに いるか ぞう きりん うま はち ねずみ きつね うし いのしし おおかみ らいおん わし あり くも さそり ふぐ さかな くじら さめ わに しまうま さい らくだ ひつじ やぎ しか かたつむり ' +
  'さぼてん さくら ひまわり ばら もみじ やし いね ' +
  'めがね ぼうし くつした ゆびわ おうかん てぶくろ きもの ずぼん ねくたい さんだる うでどけい ' +
  'かぎ はさみ えんぴつ かさ はぶらし ほうき ばけつ おの じしゃく いす かがみ どあ ふうせん てがみ かめら てれび らじお でんきゅう べる ろうそく でんち こいん ほうせき まど ぽすと はこ しんぶん がびょう まと さいころ ぱずる いと ばいおりん ぴあの りぼん くすり ' +
  'くるま ばす ふね ひこうき いえ しろ かざん やま いかり にじ なみ ほし').split(' ');
export const KINDS = {
  'たべもの': 'りんご ばなな すいか ぶどう いちご もも とまと にんじん ぱん おにぎり みかん れもん たまご すし だんご あめ なす きゅうり きうい なし たまねぎ とうもろこし ごはん ぷりん'.split(' '),
  'どうぶつ': 'いぬ ねこ うさぎ くま ぱんだ とら ぶた かえる さる にわとり ぺんぎん ふくろう かめ へび たこ かに いるか ぞう きりん うま はち ねずみ きつね うし いのしし おおかみ らいおん わし あり さそり ふぐ さかな くじら さめ わに しまうま さい らくだ ひつじ やぎ しか かたつむり'.split(' '),
  'しょくぶつ': 'さぼてん さくら ひまわり ばら もみじ やし いね'.split(' '),
  'みにつけるもの': 'めがね ぼうし くつした ゆびわ おうかん てぶくろ きもの ずぼん ねくたい さんだる うでどけい'.split(' '),
  'どうぐ': 'かぎ はさみ えんぴつ かさ はぶらし ほうき ばけつ おの じしゃく いす かがみ ふうせん てがみ ろうそく でんち はこ さいころ いと'.split(' ')
};
const cache = new WeakMap();
export function pool(ctx) {
  let p = cache.get(ctx.dict); if (p) return p;
  const list = ctx.dict.emojiList || [], seen = new Set(); p = [];
  for (const n of NAMES) {
    if (seen.has(n)) continue; seen.add(n);
    const e = list.find(x => x.yomi && x.yomi[0] === n); if (!e) continue;
    if (len(n) < 2 || len(n) > 5 || !ctx.K.ok(n)) continue;
    const kind = Object.keys(KINDS).find(k => KINDS[k].includes(n)) || '';
    p.push({ e: e.emoji, n, k: kind });
  }
  cache.set(ctx.dict, p); return p;
}
export const poolChars = ctx => { const s = new Set(); pool(ctx).forEach(p => [...p.n].forEach(c => s.add(c))); return s; };

// 絵を 行×列 の枠にばらまく（読む順は「上の段→左から右」）
export function place(R, items, rows, cols) {
  const slots = R.shuffle([...Array(rows * cols).keys()]).slice(0, items.length);
  return items.map((it, i) => ({ ...it, row: Math.floor(slots[i] / cols), col: slots[i] % cols, dx: R.int(-2, 2), dy: R.int(-2, 2) }));
}
export const ro = (a, b) => a.row - b.row || a.col - b.col;
export function scene(items, h, o = {}) {
  const { rows = 3, cols = 6, cw = 52, ch = 50 } = o;
  const body = items.map(i => `<div style="position:absolute;left:${i.col * cw + i.dx}px;top:${i.row * ch + i.dy}px;width:${cw}px;height:${ch}px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px"><span style="font-size:27px;line-height:29px">${h.esc(i.e)}</span>${i.c ? badge(h.esc(i.c)) : '<span style="height:18px"></span>'}</div>`).join('');
  return `<div style="position:relative;width:${cols * cw}px;height:${rows * ch}px;margin:4px auto;border:1px solid var(--line,#999);border-radius:8px;background:var(--soft)">${body}</div>`;
}
export const decoy = (R, K) => R.pick(K.G);
