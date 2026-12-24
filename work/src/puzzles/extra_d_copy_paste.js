// No209 問題文をコピーして貼ると、隠れた1行が付いてくる。PC向け（ボタンでコピー、画面内の欄に貼る）
import { wrap } from './extra_d_util.js';
const sep = '\n※ひみつの一行：あいことばは「';
export default {
  id: 'copy_paste', name: 'コピーして貼る', tier: 'small', needs: ['pc'],
  ok: (w, { K }) => K.chars(w).length >= 2 && K.chars(w).length <= 5,
  gen: ans => ({ body: 'この文をコピーして、下の欄に貼りつけてみよう。', hid: ans }),
  solve: d => [d.hid],
  hints: () => ['この文には、画面に出ていない部分がありそうだ。', '文をコピーして、下の欄に貼りつける（ボタンでも、文を選んでコピーでもよい）。', '貼りつけた文の最後の1行を読む。'],
  view: (d, h) => { const full = d.body + sep + d.hid + '」'; return wrap(`<div style="padding:12px;border:1px solid var(--line,#ccc);border-radius:8px;background:var(--box,#fff);font-size:16px" data-t="${h.esc(full)}" oncopy="event.clipboardData.setData('text/plain',this.dataset.t);event.preventDefault()">${h.esc(d.body)}</div>
    <div class="row"><button class="btn" onclick="var t=this.parentNode.previousElementSibling.dataset.t;if(navigator.clipboard)navigator.clipboard.writeText(t);var a=this.parentNode.nextElementSibling;a.value=t">📋 この文をコピーして貼る</button></div>
    <p class="lbl">貼りつけた文にある「あいことば」を、ひらがなで答える。</p>
    <textarea rows="3" placeholder="ここに貼りつける（Ctrl+V）" style="width:100%;box-sizing:border-box;min-height:64px;font-size:14px;border-radius:8px;border:1px solid var(--line,#ccc);padding:6px"></textarea>`); }
};
