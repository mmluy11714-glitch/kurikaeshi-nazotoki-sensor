// No207 アドレス欄の # 以降に手がかり。PC向け（本物のアドレス欄は使わず、画面の中に模したアドレス欄を出す）
import { wrap } from './extra_d_util.js';
const parse = url => { const f = (url.split('#')[1] || '').split('&').map(x => x.split('=')).filter(([k]) => /^\d+$/.test(k)); return f.sort((a, b) => +a[0] - +b[0]).map(x => x[1]).join(''); };
export default {
  id: 'address_bar', name: 'アドレス欄', tier: 'small', needs: ['pc'],
  ok: (w, { K }) => K.chars(w).length >= 2 && K.chars(w).length <= 5,
  gen(ans, R, { K }) {
    const A = K.chars(ans), pairs = A.map((c, i) => `${i + 1}=${c}`);
    const dec = ['ref=top', 'v=2'].concat(R() < 0.5 ? ['x=' + R.pick(K.G)] : []);
    const frag = R.shuffle(pairs.concat(dec)).join('&');
    return { url: `https://kuri.example/fuda/${R.int(2, 9)}?id=${R.int(10, 99)}&lang=ja#${frag}` };
  },
  solve: d => [parse(d.url)],
  hints: () => ['白紙の札には何も書いていない。ページの外側にも、住所のような文字がある。', '上のアドレス欄の「#」より後ろに、番号つきの文字がある。', '番号（1=、2=…）の順に、文字を読む。番号のないものは関係ない。'],
  view: (d, h) => wrap(`<div style="border:1px solid var(--line,#ccc);border-radius:10px;overflow:hidden">
      <div style="display:flex;gap:6px;align-items:center;padding:6px;background:#e8eaed;color:#222"><span>🔒</span><div style="flex:1;background:#fff;border-radius:14px;padding:6px 10px;font-family:monospace;font-size:12px;word-break:break-all;line-height:1.3;min-height:30px">${h.esc(d.url)}</div></div>
      <div style="height:90px;display:grid;place-items:center;background:#fffdf5;color:#999;font-size:14px">（白紙の札）</div></div>
    <p class="lbl">白紙の札の言葉は、このアドレス欄の中に隠れている。答えは、ひらがなで入れる。</p>`)
};
