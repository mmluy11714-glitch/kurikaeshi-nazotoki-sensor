// 言葉の中の言葉：どの並びにも、ふだん使う言葉が1つだけ隠れている。見つけた言葉の最初の字を読む
import { okLen } from './_util.js';
const found = (s, K, dict) => { const a = K.chars(s), out = new Set(); for (let i = 0; i < a.length; i++) for (let L = 3; L <= 5 && i + L <= a.length; L++) { const w = a.slice(i, i + L).join(''); if (dict.has(w)) out.add(w); } return [...out]; };
export default {
  id: 'naihou', name: '言葉の中の言葉', tier: 'small', ok: okLen(3, 5),
  gen(ans, R, { K, dict }) {
    const rows = [];
    for (const c of K.chars(ans)) {
      let ok = null;
      for (let t = 0; t < 40 && !ok; t++) { const w = R.pick(dict.list.filter(e => K.chars(e.kana)[0] === c && e.len >= 3 && e.len <= 4)); if (!w) return null; const a = K.chars(w.kana); const pre = Array(R.int(1, 3)).fill(0).map(() => R.pick(K.G)), post = Array(R.int(1, 3)).fill(0).map(() => R.pick(K.G)); const s = pre.concat(a, post).join(''); const f = found(s, K, dict); if (f.length === 1 && f[0] === w.kana) ok = s; }
      if (!ok) return null; rows.push(ok);
    }
    return { rows };
  },
  solve(d, { K, dict }) { const out = []; for (const s of d.rows) { const f = found(s, K, dict); if (f.length !== 1) return []; out.push([...f[0]][0]); } return [out.join('')]; },
  hints: () => ['どの並びにも、3〜4文字の知っている言葉が1つだけまぎれている。', '並びの中の続いた字を読んで、言葉を探そう。', '見つけた言葉の最初の字を、上から順に読む。'],
  view: (d, h) => `<p class="small" style="font-size:13px;margin:2px 0 4px">どの並びにも、知っている言葉が1つだけ隠れている。その言葉の最初の字を、上から順に読む。</p><div class="chips col">${d.rows.map((s, i) => h.share(i) ? `<span class="chip">${h.esc(s)}</span>` : '<span class="small">（ほかの人の画面）</span>').join('')}</div>`
};
