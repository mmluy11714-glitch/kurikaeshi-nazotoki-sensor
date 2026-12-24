// 鍵の言葉ずらし（No133）：鍵の文字の番号ぶん、1字ごとにずらして書いてある。もとにもどす
import { okLen } from './extra_a_util.js';
import { TOYS } from '../ui/toy.js';
// 暗号の字を押すと、五十音で1つずつ先へずれる（紙の代わり。鍵の見当をつける用）
TOYS.vig_cell = el => { const G = [...el.closest('.vg-wrap').dataset.g]; const n = ((+el.dataset.n || 0) + 1) % G.length; el.dataset.n = n; const i = G.indexOf(el.dataset.c); if (i >= 0) el.textContent = G[(i + n) % G.length]; };
const KEYS = ['いぬ', 'うみ', 'かさ', 'そら', 'ひる', 'あめ', 'つき', 'はな', 'ゆき', 'くも', 'かぜ', 'やま'];
export default {
  id: 'vigenere', name: '鍵の言葉ずらし', tier: 'small', ok: okLen(3, 5),
  gen(ans, R, { K, dict }) {
    const pool = dict && dict.list ? dict.list.map(e => e.kana).filter(w => K.chars(w).length === 2 && K.ok(w)) : [];
    const key = R.pick(pool.length > 20 ? pool : KEYS.filter(k => K.ok(k)));
    const kc = K.chars(key), A = K.chars(ans);
    return { key, G: K.G.join(''), cipher: A.map((c, i) => K.G[(K.gi(c) + K.gi(kc[i % 2]) + 1) % K.G.length]).join('') };
  },
  solve(d) { const G = [...d.G], kc = [...d.key]; return [[...d.cipher].map((c, i) => G[((G.indexOf(c) - (G.indexOf(kc[i % kc.length]) + 1)) % G.length + G.length) % G.length]).join('')]; },
  hints: (d, ans) => ['鍵の言葉を、暗号文の下に くりかえして並べる。', '鍵の文字が「い」(2番目)なら、暗号の字を五十音で2つ前にもどす。字ごとに鍵が変わる。', `1字めは「${[...ans][0]}」。`],
  view(d, h) {
    const k = [...d.key], c = [...d.cipher], G = [...d.G];
    const cell = (s, st = '') => `<span style="display:inline-flex;align-items:center;justify-content:center;width:44px;height:36px;font-size:22px;font-family:'Zen Old Mincho',serif;${st}">${h.esc(s)}</span>`;
    return `<p class="q" style="margin:2px 0">鍵の言葉：<b style="font-size:18px">${h.esc(d.key)}</b>（あ=1 い=2 … ん=46）</p>
    <div class="vg-wrap" data-g="${h.esc(d.G)}" style="display:flex;flex-wrap:wrap;gap:0;margin:2px 0">${c.map((x, i) => `<button type="button" data-toy="vig_cell" data-c="${h.esc(x)}" data-n="0" aria-label="暗号の${i + 1}字めを1字ずつ先へずらす" style="display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;min-width:44px;margin:0;padding:0;font-size:22px;font-family:'Zen Old Mincho',serif;border:1px solid var(--ink);background:var(--box);color:inherit;cursor:pointer">${h.esc(x)}</button>`).join('')}</div>
    <div style="display:flex;flex-wrap:wrap;gap:0;margin:0 0 4px;color:var(--sub)">${c.map((x, i) => cell(k[i % k.length], 'height:28px;font-size:17px')).join('')}</div>
    <p class="rule" style="margin:4px 0 0;line-height:1.5;font-size:13px">上が暗号、下がその字の鍵。下の鍵を使って、暗号を元の言葉にもどす。「ん」の次は「あ」にもどる。<br>${G.slice(0, 23).join('')}<br>${G.slice(23).join('')}</p>`;
  }
};
