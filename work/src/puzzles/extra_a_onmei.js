// 音名の読みかえ（No138）：ドレミ・CDE・ハニホの対応表を見て、2音で1文字（行と段）として読む
import { okLen } from './extra_a_util.js';
const DO = ['ド', 'レ', 'ミ', 'ファ', 'ソ', 'ラ', 'シ'], EN = ['C', 'D', 'E', 'F', 'G', 'A', 'B'], JP = ['ハ', 'ニ', 'ホ', 'ヘ', 'ト', 'イ', 'ロ'];
const ROW = ['あ', 'か', 'さ', 'た', 'な', 'は', 'ま'], VOW = 'あいうえお';
const nidx = n => { for (const a of [DO, EN, JP]) { const i = a.indexOf(n); if (i >= 0) return i; } return 0; }; // 押すと鳴る音（ド=0…シ=6）
const cellS = 'display:table-cell;text-align:center;vertical-align:middle;border:1px solid var(--line);height:26px;';
export default {
  id: 'onmei', name: '音名の読みかえ', tier: 'small',
  ok: (w, { K }) => { const A = K.chars(w); return A.length >= 2 && A.length <= 4 && A.every(c => { const t = K.toCoord(c); return t && t[0] <= 7; }); },
  gen(ans, R, { K }) {
    const sys = [DO, EN, JP], notes = [];
    for (const c of K.chars(ans)) { const [g, k] = K.toCoord(c); notes.push(R.pick(sys)[g - 1], R.pick(sys)[k - 1]); }
    return { notes };
  },
  solve(d) {
    const idx = n => { for (const a of [DO, EN, JP]) { const i = a.indexOf(n); if (i >= 0) return i; } return -1; };
    const out = []; for (let i = 0; i < d.notes.length; i += 2) { const g = idx(d.notes[i]), k = idx(d.notes[i + 1]); if (g < 0 || k < 0 || k > 4) return []; out.push(g * 5 + k); }
    return [out.map(n => ['あいうえお', 'かきくけこ', 'さしすせそ', 'たちつてと', 'なにぬねの', 'はひふへほ', 'まみむめも'][Math.floor(n / 5)][n % 5]).join('')];
  },
  hints: () => ['音の名前が2つずつ組になっている。1組が1文字。', '表を見る。1つめの音は「行」、2つめの音は「段」を表す。ドレミ・CDE・ハニホは同じ音の別の呼び名。', '1組めの1つめの音で行を決め、2つめの音で段（あいうえお）を決める。'],
  view: (d, h) => `<p class="small" style="margin:2px 0 4px;font-size:13px">音の名前は2つずつ組。1組の2つで1字を表し、その字を順に読む（答えはひらがな）。</p><div style="display:flex;flex-wrap:wrap;gap:6px 10px;justify-content:center;margin:4px 0">${d.notes.map((n, i) => i % 2 ? '' : `<span${h.share(i / 2) ? ` data-tones="${nidx(n)},${nidx(d.notes[i + 1])}" role="button" title="押すと音が鳴る"` : ''} style="${h.share(i / 2) ? '' : 'opacity:.5;'}border:1px solid var(--ink);border-radius:8px;background:var(--box);padding:2px 10px;font-size:22px;white-space:nowrap">${h.share(i / 2) ? h.esc(n) + '・' + h.esc(d.notes[i + 1]) : '？'}</span>`).join('')}</div>
  <table style="border-collapse:collapse;margin:4px auto;font-size:14px;table-layout:fixed;width:312px">
  <tr><td style="${cellS}background:var(--soft);font-size:12px">音</td>${DO.map(x => `<td style="${cellS}">${x}</td>`).join('')}</tr>
  <tr><td style="${cellS}background:var(--soft);font-size:12px">英</td>${EN.map(x => `<td style="${cellS}">${x}</td>`).join('')}</tr>
  <tr><td style="${cellS}background:var(--soft);font-size:12px">日</td>${JP.map(x => `<td style="${cellS}">${x}</td>`).join('')}</tr>
  <tr><td style="${cellS}background:var(--soft);font-size:12px">1つめ</td>${ROW.map(x => `<td style="${cellS}">${x}行</td>`).join('')}</tr>
  <tr><td style="${cellS}background:var(--soft);font-size:12px">2つめ</td>${[...VOW].map(x => `<td style="${cellS}">${x}</td>`).join('')}<td style="${cellS}"></td><td style="${cellS}"></td></tr></table>`
};
