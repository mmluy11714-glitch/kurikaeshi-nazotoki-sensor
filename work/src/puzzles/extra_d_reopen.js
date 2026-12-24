// No210 閉じたお知らせ枠を開き直すと、1字だけ変わっている
import { wrap } from './extra_d_util.js';
export default {
  id: 'reopen', name: '開き直すお知らせ', tier: 'small',
  ok: (w, { K }) => K.chars(w).length >= 2 && K.chars(w).length <= 5,
  gen: (ans, R, { K }) => ({ chars: K.chars(ans) }),
  solve: d => [d.chars.join('')],
  hints: () => ['お知らせ枠をよく見る。何回か開いたり閉じたりしてみる。', '開き直すたびに、「」の中の字が1字ずつ変わる。', '出てきた順に、字をつなげて読む。（「◯回目」を見ながら書き留める）'],
  view: (d, h) => wrap(`<details style="border:1px solid var(--line,#ccc);border-radius:10px;background:var(--box,#fff);padding:0 12px" data-c="${h.esc(d.chars.join(','))}" data-n="0" ontoggle="if(this.open){var c=this.dataset.c.split(','),n=+this.dataset.n;this.querySelector('b').textContent=c[n%c.length];this.querySelector('i').textContent=(n+1);this.dataset.n=n+1}">
      <summary style="min-height:44px;line-height:44px;cursor:pointer;font-size:15px">📢 お知らせ（タップで開く）</summary>
      <p style="margin:0 0 12px;font-size:16px">ただいまの合図：「<b style="font-size:24px;font-family:'Zen Old Mincho',serif">？</b>」<br><span class="lbl">（<i>0</i>回目に開いた）</span></p></details>
    <p class="lbl">開き直すたびに「？」の字が変わる。出てきた字を、順に並べて答える。</p><p class="lbl">開き直すたびに「？」の字が変わる。出てきた字を、順に並べて答える。</p><div class="row">${d.chars.map(() => '<span class="t"></span>').join('')}</div>`)
};
