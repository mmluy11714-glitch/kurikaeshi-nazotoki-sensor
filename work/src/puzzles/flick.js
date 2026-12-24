// フリック：キーと指を払う向きで字を選ぶ（見本で向きの決まりを示す）
const DIR = ['・', '←', '↑', '→', '↓'];
export default {
  id: 'flick', name: 'フリック', tier: 'small',
  ok: (w, { K }) => K.chars(w).every(c => K.gi(c) < 35 || (K.gi(c) >= 38 && K.gi(c) < 43)),
  gen: (ans, R, { K }) => ({ seq: K.chars(ans).map(c => { const i = K.gi(c); return [K.G[Math.floor(i / 5) * 5], DIR[i % 5]]; }) }),
  solve(d, { K }) { return [d.seq.map(([k, dir]) => K.G[K.gi(k) + DIR.indexOf(dir)]).join('')]; },
  hints: () => ['スマホの文字入力の、指で払う入れ方を思い出そう。', '見本：「あ」のキーで ←＝い、↑＝う、→＝え、↓＝お、押すだけ（・）＝あ。', 'ほかのキーも同じ決まり。か のキーで↑なら「く」。'],
  view: (d, h) => `<p class="rule">フリックで入力した字を、左から順に読む。</p><div class="tiles">${d.seq.map(([k, dir]) => `<span class="tile wide">${h.esc(k)}${dir}</span>`).join('')}</div>${h.share(0) ? '<div class="memo">あ・＝あ　あ←＝い</div>' : h.other()}`
};
