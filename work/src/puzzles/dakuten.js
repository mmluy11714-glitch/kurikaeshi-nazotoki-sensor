// 濁点：見本と同じように、点や丸を取る
const V = { か: 'が', き: 'ぎ', く: 'ぐ', け: 'げ', こ: 'ご', さ: 'ざ', し: 'じ', す: 'ず', せ: 'ぜ', そ: 'ぞ', た: 'だ', ち: 'ぢ', つ: 'づ', て: 'で', と: 'ど', は: 'ば', ひ: 'び', ふ: 'ぶ', へ: 'べ', ほ: 'ぼ' };
const P = { は: 'ぱ', ひ: 'ぴ', ふ: 'ぷ', へ: 'ぺ', ほ: 'ぽ' };
const UN = Object.fromEntries(Object.entries(V).map(([a, b]) => [b, a]).concat(Object.entries(P).map(([a, b]) => [b, a])));
const voice = (a, R) => a.map(c => (V[c] ? (P[c] && R() < 0.4 ? P[c] : V[c]) : c));
import { TOYS } from '../ui/toy.js';
// 点（゛）や丸（゜）のある字を押すと、それを取る（もう一度押すと戻る。紙の代わり）
TOYS.dakuten_pick = el => { const o = el.dataset.o, base = UN[o]; if (!base) return; const on = el.dataset.s !== '1'; el.dataset.s = on ? '1' : ''; el.textContent = on ? base : o; el.setAttribute('aria-pressed', on ? 'true' : 'false'); };
export default {
  id: 'dakuten', name: '点と丸', tier: 'small',
  ok: (w, { K }) => K.chars(w).filter(c => V[c]).length >= 2,
  gen(ans, R, { K, dict }) {
    const ex = R.shuffle(dict.list.filter(e => e.kana !== ans && K.chars(e.kana).filter(c => V[c]).length >= 1)).slice(0, 1)[0];
    if (!ex) return null;
    return { shown: voice(K.chars(ans), R).join(''), ex: [voice(K.chars(ex.kana), R).join(''), ex.kana] };
  },
  solve: d => [[...d.shown].map(c => UN[c] || c).join('')],
  hints: () => ['見本の左と右を見比べよう。', '点（゛）や丸（゜）を取る。', '同じように、下の言葉から点と丸を取る。'],
  view: (d, h) => `<p class="small" style="font-size:13px;margin:2px 0 4px">見本と同じように、下の字の点（゛）や丸（゜）を取って、元の言葉を答える。</p>${h.share(0) ? `<div class="memo">${h.esc(d.ex[0])} → ${h.esc(d.ex[1])}</div>` : h.other()}<div class="cap" style="font-size:13px">点や丸のある字を押すと、それを取れる（もう一度押すと戻る）。</div><div class="tiles">${[...d.shown].map(c => `<button type="button" class="tile" data-toy="dakuten_pick" data-o="${h.esc(c)}" data-s="" aria-pressed="false" style="min-width:44px;min-height:44px;color:inherit;cursor:pointer">${h.esc(c)}</button>`).join('')}</div>`
};
