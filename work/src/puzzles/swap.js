// 行・段ずらし：五十音表の上で「行だけ」または「段だけ」動かした暗号。例の1組から動きを読む
const ROWS = ['あいうえお', 'かきくけこ', 'さしすせそ', 'たちつてと', 'なにぬねの', 'はひふへほ', 'まみむめも', 'らりるれろ'];
const pos = c => { for (let r = 0; r < 8; r++) { const k = ROWS[r].indexOf(c); if (k >= 0) return [r, k]; } return null; };
const mv = (w, t) => [...w].map(c => { const [r, k] = pos(c); return ROWS[(r + t.r + 80) % 8][(k + t.c + 50) % 5]; }).join('');
const ALL = [...Array(4).keys()].map(i => ({ r: 0, c: i + 1 })).concat([...Array(7).keys()].map(i => ({ r: i + 1, c: 0 })));
export default {
  id: 'swap', name: '行・段ずらし', tier: 'small', knowledge: false,
  ok: (w, { K }) => K.chars(w).length >= 2 && K.chars(w).length <= 5 && K.chars(w).every(pos),
  gen(ans, R, { K, dict }) {
    for (let t = 0; t < 60; t++) {
      const tr = R.pick(ALL);
      const ex = R.pick(dict.list.filter(e => e.len >= 3 && e.len <= 4 && e.kana !== ans && [...e.kana].every(pos))).kana;
      const d = { cipher: [...mv(ans, tr)], ex, exC: mv(ex, tr), tr };
      const s = this.solve(d);
      if (s.length === 1 && s[0] === ans) return d;
    }
    return null;
  },
  solve(d) {
    const out = new Set();
    for (const t of ALL) if (mv(d.ex, t) === d.exC) { const inv = { r: -t.r, c: -t.c }; out.add(mv(d.cipher.join(''), inv)); }
    return [...out];
  },
  hints: d => ['例の2つを、五十音表の縦（段）と横（行）で見比べよう。', d.tr.c ? `同じ行の中で、段だけが${d.tr.c}つ下へずれている（お段の次はあ段）。逆にたどる。` : `段はそのままで、行だけが${d.tr.r}つ先へずれている（あ・か・さ・た・な・は・ま・ら の8行、らの次はあ）。逆にたどる。`, '1文字目から順に戻してみよう。'],
  view: (d, h) => `<p class="small" style="font-size:13px;margin:2px 0 4px">例の言葉がどう変わったかを五十音表で読み、同じ動きを逆にたどって、暗号を元の言葉に戻す。</p><div class="tiles">${d.cipher.map(c => `<span class="tile">${h.esc(c)}</span>`).join('')}</div>${h.share(0) ? `<div class="memo">「${h.esc(d.ex)}」→「${h.esc(d.exC)}」</div>` : h.other()}`
};
