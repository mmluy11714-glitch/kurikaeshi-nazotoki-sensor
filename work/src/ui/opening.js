// 開幕の語り：ゲームを開いた最初の1回、背景の上に題と序章の文がひとつずつ浮かび、自動で流れる。
// タップ＝次の文へ。全部出たら「はじめる」。「スキップ」でいつでも閉じる。
import { backHtml } from './scene.js';
import { tinted } from './scenes.js';
import { openingLines } from './board.js';

const wait = t => 2400 + Math.min(2600, [...t].length * 70); // 文の長さで間を変える（ms）

export function showOpening(A, onClose) {
  const { ST, esc } = A, doc = document;
  const L = openingLines(A).filter(x => x.who !== '案内' && x.t);
  if (!L.length) { onClose && onClose(); return; }
  const el = doc.createElement('div');
  el.className = 'opening'; el.id = 'opening'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', '序章');
  el.innerHTML = `<div class="opbg" aria-hidden="true">${tinted(ST, !!(A.S && A.S.night), backHtml(ST, null, !!(A.S && A.S.night)))}</div><div class="opdim" aria-hidden="true"></div>
    <button class="opskip" id="opSkip" type="button">スキップ</button>
    <div class="opbody"><h1 class="optitle">${esc(ST.title)}</h1><div class="oplines" id="opLines" aria-live="polite"></div>
    <button class="opgo" id="opGo" type="button" hidden>はじめる</button></div>`;
  doc.body.appendChild(el);
  const box = el.querySelector('#opLines'), go = el.querySelector('#opGo');
  let i = 0, timer = 0, done = false;
  const reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion:reduce)').matches;
  function close() {
    if (done) return; done = true; clearTimeout(timer); el.classList.add('out');
    const fin = () => { el.remove(); onClose && onClose(); };
    reduce ? fin() : setTimeout(fin, 700);
  }
  function next() {
    clearTimeout(timer);
    if (i >= L.length) { go.hidden = false; go.focus && go.focus(); return; }
    const p = doc.createElement('p'); p.className = 'opl' + (L[i].who ? ' who' : '');
    p.textContent = (L[i].who && L[i].who !== '手帳' ? L[i].who + '「' + L[i].t + '」' : L[i].t);
    box.appendChild(p); (typeof requestAnimationFrame === 'function' ? requestAnimationFrame : setTimeout)(() => p.classList.add('on'));
    while (box.children.length > 1 && box.scrollHeight > box.clientHeight + 8) box.firstChild.remove(); // 8＝浮き上がる動き（6px）の分。入りきらなくなったら、読み終えた古い文から消す（半分だけ見える行を作らない）
    const t = wait(L[i].t); i++;
    timer = setTimeout(next, i >= L.length ? 600 : t);
  }
  el.addEventListener('click', e => { if (e.target.closest('#opSkip') || e.target.closest('#opGo')) return; if (i < L.length) next(); });
  el.querySelector('#opSkip').onclick = close; go.onclick = close;
  next();
}
