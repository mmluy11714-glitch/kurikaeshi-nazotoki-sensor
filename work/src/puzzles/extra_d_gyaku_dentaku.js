// No195 電卓の数字を逆さにして英字に読む（手作り・1問）。7セグの数字を、ボタンで画面ごと逆さにして読む
import { wrap } from './extra_d_util.js';
const W = { おいる: { n: '710', en: 'OIL' }, ひる: { n: '7714', en: 'hILL' }, そいる: { n: '7105', en: 'SOIL' } };
const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abdeg', 3: 'abcdg', 4: 'bcfg', 5: 'acdfg', 6: 'acdefg', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' };
const PATH = { a: 'M6 4h18', b: 'M26 6v16', c: 'M26 28v16', d: 'M6 46h18', e: 'M4 28v16', f: 'M4 6v16', g: 'M6 25h18' };
const digit = n => `<svg viewBox="0 0 30 50" width="34" height="56" aria-hidden="true">${Object.keys(PATH).map(s => `<path d="${PATH[s]}" stroke="currentColor" stroke-width="4" stroke-linecap="round" opacity="${SEG[n].includes(s) ? 1 : 0.1}"/>`).join('')}</svg>`;
export default {
  id: 'gyaku_dentaku', name: '逆さの電卓', tier: 'small',
  ok: w => !!W[w],
  gen: ans => (W[ans] ? { n: W[ans].n } : null),
  solve: d => { const k = Object.keys(W).find(x => W[x].n === d.n); return k ? [k] : []; },
  hints: () => ['電卓の数字は、形が英字に似ている。見え方を変えてみる。', '画面を上下逆さにして読む（下のボタンで逆さにできる）。0=O 1=I 3=E 4=h 5=S 7=L。', '読めた英単語を、カタカナの読みのとおりひらがなで答える。'],
  view: (d, h) => wrap(`<div style="display:flex;justify-content:center;gap:4px;background:#2b3a2f;color:#cfe8c8;padding:8px;border-radius:8px;width:fit-content;margin:0 auto;transition:transform .4s">${[...d.n].map(x => digit(+x)).join('')}</div>
    <div class="row" style="justify-content:center"><button class="btn" onclick="var e=this.parentNode.previousElementSibling;e.style.transform=e.style.transform?'':'rotate(180deg)'">🔄 電卓をひっくり返す</button></div>
    <p class="lbl">電卓に数字が出ている。その読みを答えよ（ひらがな）。</p>`)
};
