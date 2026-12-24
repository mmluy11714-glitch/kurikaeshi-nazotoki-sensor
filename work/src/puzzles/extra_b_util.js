// 追加の型（担当b）の共通の道具。画面は幅330px・高さ約260px以内に収める（スタイルは直書き）
export const cs = (S, extra = '') => `width:${S}px;height:${S}px;box-sizing:border-box;display:flex;align-items:center;justify-content:center;border:1px solid var(--line,#888);background:var(--box,transparent);font-size:${Math.round(S * 0.45)}px;position:relative;${extra}`;
export const UL = 'text-decoration:underline;text-underline-offset:3px;font-weight:700;';
export const gridHtml = (C, S, cells, gap = 0) => `<div style="display:grid;grid-template-columns:repeat(${C},${S}px);gap:${gap}px;justify-content:center;margin:4px auto">${cells.join('')}</div>`;
export const note = t => `<div style="font-size:12px;opacity:.8;text-align:center;margin:2px 0">${t}</div>`;
// 答えの字を solCells（読む順）のうち len 個に置き、decoy のマスにもおとりの字（下線つき）を置く。ほかは乱数の字
export function placeStars(R, K, ans, total, solCells, decoyCells) {
  const A = K.chars(ans);
  if (solCells.length < A.length) return null;
  const letters = Array(total).fill(null).map(() => R.pick(K.G));
  const star = Array(total).fill(false);
  const pick = R.shuffle(solCells).slice(0, A.length).sort((a, b) => solCells.indexOf(a) - solCells.indexOf(b));
  pick.forEach((p, i) => { letters[p] = A[i]; star[p] = true; });
  decoyCells.forEach(p => { star[p] = true; });
  return { letters, star };
}
export const readStars = (d, order) => order.filter(i => d.star[i]).map(i => d.letters[i]).join('');
export const nb4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
export const nb8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
