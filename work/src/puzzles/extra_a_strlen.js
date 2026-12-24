// 文の長さ暗号（No137）：文のペアの文字数を、五十音表の見出しの数字に当てて字を拾う
import { okLen, kanaTable } from './extra_a_util.js';
const sentence = (L, words, R) => {
  for (let t = 0; t < 60; t++) {
    const parts = []; let left = L;
    while (left > 0) { const c = words.filter(w => w.n <= left && left - w.n !== 1); if (!c.length) break; const w = R.pick(c); parts.push(w.w); left -= w.n; }
    if (left === 0) return parts;
  }
  return null;
};
export default {
  id: 'strlen', name: '文の長さ暗号', tier: 'small', ok: okLen(2, 4),
  gen(ans, R, { K, dict, tables }) {
    const words = dict.list.map(e => e.kana).filter(w => K.ok(w)).map(w => ({ w, n: K.chars(w).length })).filter(x => x.n >= 2 && x.n <= 7);
    const rows = tables.coordRows, pairs = [];
    for (const c of K.chars(ans)) {
      const t = K.toCoord(c); if (!t) return null; // [行番号, 段番号]（どちらも1から）
      const a = sentence(t[0] + 1, words, R), b = sentence(t[1] + 1, words, R); if (!a || !b) return null;
      pairs.push([a, b]);
    }
    return { rows, pairs };
  },
  solve(d) {
    const g = d.rows.map(r => [...r]), out = [];
    for (const [a, b] of d.pairs) { const na = a.join('').length - 2, nb = b.join('').length - 2; const c = g[na] && g[na][nb]; if (!c || c === '・') return []; out.push(c); }
    return [out.join('')];
  },
  hints: () => ['文が2つずつ組になっている。それぞれの文字数（空白は数えない）を数える。', '表の見出しは文字数。1つめの文の文字数をよこの見出しに、2つめの文の文字数をたての見出しに当てて、交わるマスの字を読む。', '1組めを数えて、表の交わるマスを見る。'],
  view: (d, h) => `<div style="margin:2px 0">${d.pairs.map(([a, b], i) => h.share(i) ? `<div style="display:flex;gap:6px;align-items:center;font-size:14px;line-height:26px;font-family:'Zen Old Mincho',serif"><span class="small">${'①②③④'[i]}</span><span>${a.map(h.esc).join(' ')}</span><span class="small">／</span><span>${b.map(h.esc).join(' ')}</span></div>` : `<div class="small">${'①②③④'[i]}（ほかの人の画面）</div>`).join('')}</div>
  ${kanaTable(d.rows, h, { cell: 24, hdrCols: d.rows.map((_, i) => i + 2), hdrRows: [2, 3, 4, 5, 6] })}
  <p class="rule" style="margin:0;font-size:12px">左の文の文字数＝横の見出し、右の文の文字数＝縦の見出し</p><p class="rule" style="margin:0;font-size:12px">①②の交わるマスの字を、①から順に読む。</p><p class="rule" style="margin:0;font-size:12px">①②の交わるマスの字を、①から順に読む。</p>`
};
