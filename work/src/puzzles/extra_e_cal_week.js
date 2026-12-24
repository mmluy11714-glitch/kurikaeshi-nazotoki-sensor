// カレンダーの曜日読み：字の付いた日付のうち、指定の曜日だけを、日付の早い順に読む
import { okLen, wrap, rule, decoy } from './extra_e_util.js';
import { TOYS } from '../ui/toy.js';
const WD = ['日', '月', '火', '水', '木', '金', '土'];
export default {
  id: 'e_cal_week', name: '曜日で拾う', tier: 'small', lv: 1, ok: okLen(2, 4),
  gen(ans, R, { K }) {
    const A = K.chars(ans), days = R.pick([28, 29, 30, 31]), start = R.int(0, 6), wd = R.int(0, 6);
    const mine = [], other = [];
    for (let d = 1; d <= days; d++) ((start + d - 1) % 7 === wd ? mine : other).push(d);
    if (mine.length < A.length) return null;
    const pick = R.shuffle(mine).slice(0, A.length).sort((a, b) => a - b);
    const marks = pick.map((dd, k) => [dd, A[k]]);
    R.shuffle(other).slice(0, R.int(6, 9)).forEach(dd => marks.push([dd, decoy(R, K)]));
    return { month: R.int(1, 12), days, start, wd, marks };
  },
  solve(d) {
    const t = d.marks.filter(([dd]) => (d.start + dd - 1) % 7 === d.wd).sort((a, b) => a[0] - b[0]);
    return t.length ? [t.map(x => x[1]).join('')] : [];
  },
  hints: (d, ans) => ['カレンダーの日付のいくつかに字が付いている。指定の曜日の日だけを使う。', `「${WD[d.wd]}曜日」の日（カレンダーのたての並び）にある字を探す。`, `日付の早い順に読む。最初の字は「${[...ans][0]}」。`],
  view: (d, h) => {
    const m = new Map(d.marks), cells = [];
    for (let i = 0; i < d.start; i++) cells.push('');
    for (let k = 1; k <= d.days; k++) cells.push(k);
    while (cells.length % 7) cells.push('');
    const td = 'width:46px;height:44px;border:1px solid var(--line,#999);box-sizing:border-box;text-align:center;vertical-align:middle;position:relative;padding:0;';
    const wdOf = v => (d.start + v - 1) % 7;
    // 曜日の見出しは押せる。押すとその曜日の列の日が色づく。日付のマスを押すと印（紙の代わり）
    let s = `<style>.cw-on{background:#fde9a8!important}</style><table data-toybox style="border-collapse:collapse;margin:2px auto;table-layout:fixed;font-family:'Zen Old Mincho',serif"><tr>${WD.map((w, i) => `<td style="${td}height:44px;font-size:12px;background:var(--soft);padding:0;${i === 0 ? 'color:#c33;' : i === 6 ? 'color:#36c;' : ''}"><button type="button" data-toy="cal_col" data-w="${i}" aria-label="${w}曜日の列を色づける" style="width:100%;height:100%;border:0;background:transparent;font:inherit;font-size:12px;color:inherit;cursor:pointer">${w}</button></td>`).join('')}</tr>`;
    for (let r = 0; r < cells.length / 7; r++) s += '<tr>' + cells.slice(r * 7, r * 7 + 7).map(v => `<td style="${td}">${v ? `<button type="button" data-toy="cal_mark" data-d="${v}" data-wd="${wdOf(v)}" aria-label="${v}日に印" style="position:absolute;inset:0;width:100%;height:100%;border:0;background:transparent;padding:0;font:inherit;color:inherit;cursor:pointer"><span style="position:absolute;left:2px;top:0;font-size:9px;color:var(--sub,#666);line-height:11px;pointer-events:none">${v}</span><span style="font-size:17px;line-height:44px;pointer-events:none">${m.has(v) ? h.esc(m.get(v)) : ''}</span></button>` : ''}</td>`).join('') + '</tr>';
    return wrap(rule(`<b>${d.month}月</b>のカレンダー。<b>${WD[d.wd]}曜日</b>の日の字だけを、日付の早い順に読む。見出しの曜日を押すと、その列が色づく（もう一度で戻る）。日付を押すと印がつく`) + s + '</table>');
  }
};
// 曜日の見出しを押すと、その曜日の列を色づける（もう一度で戻る）
TOYS.cal_col = el => {
  const tb = el.closest('table'); if (!tb) return; const w = el.dataset.w;
  const cells = [...tb.querySelectorAll(`[data-wd="${w}"]`)].map(b => b.closest('td')).filter(Boolean);
  const on = !cells.some(td => td.classList.contains('cw-on'));
  cells.forEach(td => td.classList.toggle('cw-on', on));
};
// 日付のマスを押すと、印（枠）がつく。もう一度で消える。判定には使わない
TOYS.cal_mark = el => { const td = el.closest('td'); if (!td) return; const on = td.style.boxShadow === ''; td.style.boxShadow = on ? 'inset 0 0 0 3px #c90' : ''; };
