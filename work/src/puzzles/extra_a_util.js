// 追加の型（担当a）の共通の道具
export const okLen = (a, b) => (w, { K }) => K.chars(w).length >= a && K.chars(w).length <= b;
// 小さな盤の見た目（幅330px・高さ260px以内に収める。色だけに頼らない）
export const FONT = 'font-family:"Zen Old Mincho",serif;';
export const box = (w, h, extra = '') => `display:inline-flex;align-items:center;justify-content:center;width:${w}px;height:${h}px;box-sizing:border-box;${extra}`;
export const WRAP = 'display:flex;flex-wrap:wrap;gap:4px 6px;align-items:center;';
export const SOFT = 'background:var(--soft);border:1px solid var(--line);border-radius:8px;';
// 五十音表（縦＝段、横＝行）。rows は tables.coordRows。hdrCols/hdrRows は見出しの数字（省略可）
export function kanaTable(rows, h, { cell = 26, hdrCols = null, hdrRows = null } = {}) {
  const g = rows.map(r => [...r]);
  const td = `display:table-cell;text-align:center;vertical-align:middle;width:${cell}px;height:${cell - 3}px;border:1px solid var(--line);background:var(--box);`;
  let s = `<table style="border-collapse:collapse;margin:4px auto;font-size:14px;${FONT}">`;
  if (hdrCols) s += '<tr>' + (hdrRows ? '<td></td>' : '') + g.map((_, i) => `<td style="text-align:center;color:var(--sub);font-size:11px">${hdrCols[i]}</td>`).join('') + '</tr>';
  for (let k = 0; k < 5; k++) {
    s += '<tr>' + (hdrRows ? `<td style="color:var(--sub);font-size:11px;padding-right:3px">${hdrRows[k]}</td>` : '');
    for (let c = 0; c < g.length; c++) { const ch = g[c][k]; s += `<td style="${td}">${ch && ch !== '・' ? h.esc(ch) : ''}</td>`; }
    s += '</tr>';
  }
  return s + '</table>';
}
// 正方形マスの盤を SVG で描くときの共通部品
export const svgOpen = (w, h) => `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" style="max-width:100%;height:auto;display:block;margin:4px auto" role="img" aria-label="盤面">`;
export const txt = (x, y, s, size, fill = 'currentColor', extra = '') => `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" dominant-baseline="central" fill="${fill}" style="font-family:'Zen Old Mincho',serif" ${extra}>${s}</text>`;
