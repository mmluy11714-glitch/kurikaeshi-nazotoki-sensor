// 五十音ずらし
const GOJUON = 'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん';
import { TOYS } from '../ui/toy.js';
// 「全部 −1／+1」で暗号の字を五十音の上で一度に動かす（もとにもどす＝0）。字は押した数だけずれる
TOYS.shift_off = el => { const w = el.closest('.sf-wrap'), dd = +el.dataset.d; const G = [...w.dataset.g]; const off = dd === 0 ? 0 : (((+w.dataset.off || 0) + dd) % G.length + G.length) % G.length; w.dataset.off = off; w.querySelectorAll('[data-c]').forEach(t => { const i = G.indexOf(t.dataset.c); if (i >= 0) t.textContent = G[(i + off) % G.length]; }); };
export default {
  id: 'shift', name: '五十音ずらし', tier: 'small',
  ok: () => true,
  gen(ans, R, { K, dict }) {
    const k = R.int(2, 9);
    let sample;
    do { sample = R.pick(dict.list).kana; } while (sample === ans || K.chars(sample).length > 4);
    return { cipher: K.shift(ans, k), sample, sampleC: K.shift(sample, k), k };
  },
  solve(d, { K }) {
    const out = new Set();
    for (let k = 1; k < K.G.length; k++) if (K.shift(d.sample, k) === d.sampleC) out.add(K.shift(d.cipher, -k));
    return [...out];
  },
  hints: (d, ans) => [
    '下の2つの言葉を一文字ずつ見比べてみよう。五十音表で何文字ずれているか。',
    '暗号を、五十音表で同じ数だけ前へ戻す。「ん」の次は「あ」。',
    `ずれは${d.k}文字。答えは「${[...ans][0]}」で始まる。`
  ],
  view: (d, h) => `<p class="rule">例と同じずれ方で、下の字を元の言葉にもどすと？</p><div class="sf-wrap" data-g="${h.esc(GOJUON)}" data-off="0"><div class="row"><button type="button" data-toy="shift_off" data-d="-1" style="min-width:64px;min-height:44px;cursor:pointer;color:inherit;border:1px solid var(--line,#888);border-radius:8px;background:var(--box,#fff)">全部 −1</button><button type="button" data-toy="shift_off" data-d="1" style="min-width:64px;min-height:44px;cursor:pointer;color:inherit;border:1px solid var(--line,#888);border-radius:8px;background:var(--box,#fff)">全部 +1</button><button type="button" data-toy="shift_off" data-d="0" style="min-width:64px;min-height:44px;cursor:pointer;color:inherit;border:1px solid var(--line,#888);border-radius:8px;background:var(--box,#fff)">もどす</button></div><div class="tiles">${[...d.cipher].map(c => `<span class="tile" data-c="${h.esc(c)}">${h.esc(c)}</span>`).join('')}</div></div>
    ${h.share(0) ? `<div class="memo">「${h.esc(d.sample)}」→「${h.esc(d.sampleC)}」</div>` : h.other()}`
};
