// 回文の穴：前から読んでも後ろから読んでも同じ（回文）になるように□を埋め、前半分を読む
export default {
  id: 'kaibun', name: '回文の穴', tier: 'small',
  ok: (w, { K }) => K.chars(w).length >= 3 && K.chars(w).length <= 5,
  gen(ans, R, { K }) {
    const a = K.chars(ans), mid = R() < 0.5 ? [R.pick(K.G)] : [];
    const full = a.concat(mid, a.slice().reverse()), N = full.length, L = a.length;
    const shown = full.slice(); let blanksLeft = 0;
    for (let i = 0; i < L; i++) { if (R() < 0.6) { shown[i] = '□'; blanksLeft++; } else shown[N - 1 - i] = '□'; }
    if (!blanksLeft) shown[0] = '□', shown[N - 1] = full[N - 1];
    return { shown, L };
  },
  solve: d => { const N = d.shown.length, f = d.shown.slice(); for (let i = 0; i < N; i++) if (f[i] === '□') f[i] = f[N - 1 - i]; return f.includes('□') ? [] : [f.slice(0, d.L).join('')]; },
  hints: () => ['この並びは、前から読んでも後ろから読んでも同じ言葉（回文）になる。', '□には、反対側の同じ位置の字が入る。', `埋めたら、左から${'□'.length ? '' : ''}答えの文字数だけ読む。`],
  view: (d, h) => `<div class="tiles">${d.shown.map(c => `<span class="tile${c === '□' ? ' blank' : ''}">${h.esc(c)}</span>`).join('')}</div><p class="rule">前から${d.L}文字</p>`
};
