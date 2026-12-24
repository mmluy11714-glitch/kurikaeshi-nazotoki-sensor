// 前の答えを材料にする謎（中・大）。段の名前は画面に出さない
import { readMarks } from '../core/verifier.js';
import { bigFwd, bigRule } from '../core/bigvar.js';
export function gridHtml(rows, marks, sym, diamonds, noNum, h, skin) {
  return `<div class="grid${skin && skin !== 'grid' ? ' skin-' + skin : ''}">${rows.map((r, i) => `<div class="grow"><span class="gl">${h.esc(r.label)}</span>${[...Array(r.len).keys()].map(q => {
    const mk = marks.find(x => x.i === i && x.q === q), dm = diamonds.some(x => x[0] === i && x[1] === q), ch = r.shown ? [...r.word][q] : '';
    return `<span class="cell${mk ? ' m' : ''}">${h.esc(ch)}${mk ? `<span class="sym">${sym}${noNum ? '' : mk.o}</span>` : ''}${dm ? '<span class="dia">◇</span>' : ''}</span>`;
  }).join('')}</div>`).join('')}</div>`;
}
export const extract = {
  id: 'extract', name: '印拾い', tier: 'mid',
  solve: (d, words) => [readMarks(words, d.marks, d.dir)],
  view(d, h, rows) {
    const L = d.marks.length;
    // 文の指示：盤は出さず、「○○の答えの何字目」を順に並べる（答えは手帳で見返す）
    if (d.style === 'cite') {
      const ord = d.marks.slice().sort((a, b) => (d.dir === 'desc' ? b.o - a.o : a.o - b.o));
      const pos = m => { const len = rows[m.i].len; return m.q === len - 1 ? '最後の字' : (m.i + m.q) % 2 === 1 ? `後ろから${len - m.q}字目` : `${m.q + 1}字目`; };
      return `<ol class="cite">${ord.map(m => `<li><b>${h.esc(rows[m.i].label)}</b>の答えの<b>${pos(m)}</b></li>`).join('')}</ol><p class="small">上から順に拾い、ひらがなの言葉にする。字数は${L}。</p>`;
    }
    return `${gridHtml(rows, d.marks, d.sym, d.diamonds, false, h, d.skin)}<p class="small">${d.sym}の付いた字を拾い、ひらがなの言葉にする。字数は${d.sym}の数と同じ。</p><p class="rule">${d.sym}${d.dir === 'asc' ? 1 : L} → ${d.sym}${d.dir === 'asc' ? L : 1}</p>`;
  }
};
// 魚の骨：横の骨（前の答え）が背骨と交わるマスを、頭から尾へ読む
export const fishbone = {
  id: 'fishbone', name: '魚の骨', tier: 'mid',
  solve: (d, words) => [d.marks.slice().sort((a, b) => a.o - b.o).map(m => [...(words[m.i] || '')][m.q] || '?').join('')],
  view(d, h, rows) {
    const ribs = d.marks.slice().sort((a, b) => a.o - b.o);
    const u = 30, rowH = 46, n = ribs.length, W = 330, H = 40 + n * rowH, sx = 165;
    // 見た目の着せかえ：魚（頭＝三角、尾＝逆三角）／草（頭＝花、根もと＝根）／彗星（頭＝星、尾＝流れる線）。読み方は同じ
    const sk = d.skin || 'fish', head = sk === 'leaf' ? `<circle cx="${sx}" cy="12" r="11" fill="#e8a020"/><circle cx="${sx}" cy="12" r="4" fill="#8a4b10"/>` : sk === 'comet' ? `<path d="M${sx} 0l4 9 10 1-8 6 3 10-9-6-9 6 3-10-8-6 10-1z" fill="#f0c040"/>` : `<path d="M${sx - 18} 18l18-14 18 14z" fill="currentColor"/>`;
    const tail = sk === 'leaf' ? `<path d="M${sx} ${H - 10}l-14 12M${sx} ${H - 10}v14M${sx} ${H - 10}l14 12" stroke="#7a5a2a" stroke-width="2.5" fill="none"/>` : sk === 'comet' ? `<path d="M${sx} ${H - 10}l-12 16M${sx} ${H - 10}v18M${sx} ${H - 10}l12 16" stroke="#8fb4ff" stroke-width="2.5" stroke-linecap="round" fill="none"/>` : `<path d="M${sx} ${H - 10}l-16 14h32z" fill="none" stroke="currentColor" stroke-width="2.5"/>`;
    const parts = [`<path d="M${sx} ${sk === 'fish' ? 24 : 20}V${H - 10}" stroke="${sk === 'leaf' ? '#4f8a3a' : sk === 'comet' ? '#8fb4ff' : 'currentColor'}" stroke-width="3"/>`, head, tail];
    ribs.forEach((m, j) => {
      const r = rows[m.i], len = r.len, y = 36 + j * rowH, x0 = sx - m.q * u - u / 2;
      parts.push(`<text x="${Math.max(2, x0 - 4)}" y="${y - 4}" font-size="11" opacity=".75">${h.esc(r.label)}</text>`);
      for (let q = 0; q < len; q++) {
        const x = x0 + q * u, ch = r.shown ? [...r.word][q] : '', spine = q === m.q;
        parts.push(`<rect x="${x}" y="${y}" width="${u - 2}" height="${u - 2}" rx="4" fill="var(--box)" stroke="${spine ? 'var(--acc)' : 'currentColor'}" stroke-width="${spine ? 2.5 : 1.2}"/>`);
        if (ch) parts.push(`<text x="${x + u / 2 - 1}" y="${y + u / 2 + 6}" text-anchor="middle" font-size="17">${h.esc(ch)}</text>`);
      }
    });
    return `<svg class="fish fish-${d.skin || 'fish'}" viewBox="0 0 ${W} ${H + 8}" role="img" aria-label="魚の骨の図">${parts.join('')}</svg><p class="small">背骨（強調の枠）の字を、頭（上）から尾（下）へ拾い、ひらがなの言葉にする。字数は骨の数と同じ。</p>`;
  }
};
// 言葉の変換：前の答えを、指示どおり1か所変えると、この謎の答えになる
const cvApply = (cs, d, words) => {
  const c = d.op === 'repFrom' ? [...(words[d.i2] || '')][d.r] : d.c;
  return d.op === 'rep' || d.op === 'repFrom' ? cs.map((x, i) => (i === d.q ? c : x)).join('') : d.op === 'swap' ? cs.map((x, i) => (i === d.q ? cs[d.r] : i === d.r ? cs[d.q] : x)).join('')
    : d.op === 'dropF' ? cs.slice(1).join('') : d.op === 'dropL' ? cs.slice(0, -1).join('') : d.op === 'addL' ? cs.join('') + d.c : cs.slice().reverse().join('');
};
export const convert = {
  id: 'convert', name: '言葉をかえる', tier: 'mid',
  solve: (d, words) => [cvApply([...(words[d.i] || '')], d, words)],
  view(d, h, rows) {
    const lb = i => String(rows[i].label).replace(/の謎$/, ''), nm = `<b>${h.esc(lb(d.i))}</b>の答え`;
    const nth = (len, k) => (k === len - 1 ? '最後の字' : `${k + 1}字目`);
    const t = d.op === 'rep' ? `${nm}の${d.q + 1}字目を、「${h.esc(d.c)}」に替える。`
      : d.op === 'repFrom' ? `${nm}の${d.q + 1}字目を、<b>${h.esc(lb(d.i2))}</b>の答えの${nth(rows[d.i2].len, d.r)}に替える。`
      : d.op === 'swap' ? `${nm}の${d.q + 1}字目と${d.r + 1}字目を、入れかえる。`
      : d.op === 'dropF' ? `${nm}から、最初の字をとる。` : d.op === 'dropL' ? `${nm}から、最後の字をとる。` : d.op === 'addL' ? `${nm}の最後に、「${h.esc(d.c)}」をつける。` : `${nm}を、うしろから読む。`;
    return `<p class="cvt${d.skin && d.skin !== 'plain' ? ' cvt-' + d.skin : ''}">${t}</p><p class="small">できた言葉が、この謎の答え。</p>`;
  }
};
export const big = {
  id: 'big', name: '拾って変える', tier: 'big',
  solve(d, words, { K, dict }) {
    if (d.variant !== 'anagram') { const r = bigFwd(d.variant, readMarks(words, d.marks, 'asc'), d.k, K, d); return r ? [r] : []; }
    const got = K.sortKey(d.marks.map(m => [...words[m.i]][m.q]).join(''));
    return dict.full.filter(e => e.tags[0] === d.tag && K.sortKey(e.kana) === got).map(e => e.kana);
  },
  view(d, h, rows) {
    // ずらす数は、物語のはじめに出てきた数（最初の設定を活かす。物語が無い画面では数をそのまま出す）
    const short = d.variant === 'nuki' || d.variant === 'cancel';
    return `${gridHtml(rows, d.marks, '▲', [], d.variant === 'anagram', h, d.skin)}<p class="small">▲の字を拾い、ひらがなの言葉にする。字数は${short ? '▲の数より少ない' : '▲の数と同じ'}。</p><p class="rule">${bigRule(d.variant, d, h)}</p>`;
  }
};
