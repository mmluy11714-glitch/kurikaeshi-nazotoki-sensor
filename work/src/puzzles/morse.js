// モールス（和文）：表と照らして読む。表には答えにない文字もまぜる
export default {
  id: 'morse', name: 'モールス', tier: 'small',
  ok: (w, { K }) => K.chars(w).length >= 2 && K.chars(w).length <= 4,
  gen(ans, R, { K, tables }) {
    const letters = [...new Set(K.chars(ans))];
    const decoys = R.shuffle(K.G.filter(c => !letters.includes(c))).slice(0, R.int(3, 5));
    const key = R.shuffle(letters.concat(decoys)).map(c => [c, tables.morse[c]]);
    return { codes: K.chars(ans).map(c => tables.morse[c]), key };
  },
  solve(d) {
    const m = new Map(); for (const [c, code] of d.key) { if (m.has(code)) return []; m.set(code, c); }
    const s = d.codes.map(c => m.get(c)); return s.every(Boolean) ? [s.join('')] : [];
  },
  hints: (d, ans) => ['・と－の並びが1文字ずつに分かれている。', '下の表と一つずつ照らし合わせる。', `最初の文字は「${[...ans][0]}」。`],
  view: (d, h) => `<p class="small" style="font-size:13px;margin:2px 0 4px">モールスの符号を、下の表で字にして、左から順に読む。</p><div class="morse">${d.codes.map(c => `<span class="code">${h.esc(c)}</span>`).join('<span class="sep">／</span>')}</div>
    <div class="keytab">${d.key.map(([c, code], i) => h.share(i) ? `<span><b>${h.esc(c)}</b> ${h.esc(code)}</span>` : '').join('')}${h.n > 1 ? '<span class="small">ほかの文字は、ほかの人の画面</span>' : ''}</div>`
};
