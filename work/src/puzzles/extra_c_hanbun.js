// 半分だけ見える字（No171）：上半分（または下半分）だけ見える字を、「○行」の手がかりと合わせて読む
import { wrap, GYOU } from './extra_c_lib.js';
const gyou = c => { const r = GYOU.find(g => [...g].includes(c)); return r ? ([...r][0] === 'や' ? 'や' : [...r][0]) + '行' : '？'; };
export default {
  id: 'hanbun', name: '半分の字', tier: 'small',
  ok: (w, { K }) => K.chars(w).length >= 2 && K.chars(w).length <= 5,
  gen(ans, R, { K }) { return { chars: K.chars(ans), part: K.chars(ans).map(() => (R() < 0.5 ? 't' : 'b')) }; },
  solve: d => [d.chars.join('')],
  hints: () => ['字の半分しか見えない。下に「○行」と書いてある。', 'その行の5つ（か行ならか・き・く・け・こ）のうち、見えている半分に合う字を選ぶ。', '残った半分を頭の中で補う。'],
  view: (d, h) => wrap('hanbun', `<div class="cap">見えている半分と、下の行の表示から字を補い、左から読む</div><div class="row" style="gap:6px;margin:4px 0">${d.chars.map((c, i) => `<div style="text-align:center"><div style="width:44px;height:27px;overflow:hidden;position:relative;border:1.5px solid var(--ink);border-radius:5px;background:var(--box)"><span style="position:absolute;left:0;width:44px;text-align:center;font-size:44px;line-height:52px;font-family:'Zen Old Mincho',serif;top:${d.part[i] === 't' ? '-1px' : '-26px'}">${h.esc(c)}</span></div><div class="cap">${d.part[i] === 't' ? '上半分' : '下半分'}<br><b>${gyou(c)}</b></div></div>`).join('')}</div>`)
};
