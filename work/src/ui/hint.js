// ヒント（3段階。設定で、出す数を0〜3にできる＝A.hintMax()）。見出しの行に置くボタンと、札の中に出す一覧に分ける
export function hintBtn(A, id, readonly, related) {
  const S = A.S, mx = A.hintMax();
  const hn = id === 'final' ? S.finalHint : (S.hint[id] || 0);
  const solved = id !== 'final' && S.solved[id];
  // 1回でも見たあとは、押せばいつでも読み返せる（読み返しは、ヒントの数に入らない）
  return !solved && !readonly && (mx || hn) ? `<button class="hbtn" data-hint="${id}" aria-expanded="false">ヒント<span class="cnt">${hn < mx ? 'あと' + (mx - hn) : '読む'}</span></button>` : '';
}
// ヒントの窓：下の会話の窓と命令の並び（.dock）の場所に、入れかわりで出す。盤と答えの欄には重ねない（ヒントを読みながら絵を見られるように）
// 一度に出すのは1段だけ。前の段は、番号の札で読み返す
export function hintPop(A, id, hints, related) {
  const S = A.S, mx = A.hintMax(), hn = id === 'final' ? S.finalHint : (S.hint[id] || 0);
  const guide = (related && related.length) || (A.G.case && Object.keys(S.solved).length) ? `<button type="button" class="hbtn quiet" data-guide="${id}">手帳で見返す</button>` : '';
  const tabs = hn > 1 ? [...Array(hn).keys()].map(i => `<button type="button" class="hbtn htab" data-hintn="${i}" aria-pressed="${i === hn - 1}" aria-label="ヒント${i + 1}">${i + 1}</button>`).join('') : '';
  return `<div class="hpop" role="dialog" aria-label="ヒント"><div class="hpopf"><span class="htabs">${tabs}</span>${hn < mx ? `<button type="button" class="hbtn" data-hintnext="${id}">つぎのヒント<span class="cnt">あと${mx - hn}</span></button>` : ''}${guide}<button type="button" class="hbtn quiet" data-hintclose>閉じる</button></div><div class="hpopb">${hintList(A, id, hints)}</div></div>`;
}
export function hintList(A, id, hints) {
  const S = A.S, esc = A.esc;
  const hn = id === 'final' ? S.finalHint : (S.hint[id] || 0);
  return hn ? `<ol class="hint">${hints.slice(0, hn).map((t, i) => `<li><b>ヒント${i + 1}</b>${esc(t)}</li>`).join('')}</ol>` : '';
}
// 解いた謎：開けなかった段もふくめて、全部読める（ヒントの数には入らない）。ふだんは、たたんでおく
export const hintAll = (A, hints) => (hints && hints.length ? `<details class="hintall"><summary>ヒント</summary><ol class="hint">${hints.map((t, i) => `<li><b>ヒント${i + 1}</b>${A.esc(t)}</li>`).join('')}</ol></details>` : '');
// 以前の呼び方（見出しの外にまとめて出す）
export function hintHtml(A, id, hints, readonly, related) {
  return `<div class="hint">${hintList(A, id, hints)}${hintBtn(A, id, readonly, related)}</div>`;
}
// 長押しでも出せる（pointer と Space・Enter）。長押しは必須ではなく、ふつうは「2回押す」で決める（bindConfirm）
export function bindLongPress(btn, ms, done) {
  let t = 0;
  const start = e => { if (t) return; if (e.type === 'keydown' && e.key !== ' ' && e.key !== 'Enter') return; if (e.type === 'keydown') return; btn.classList.add('holding'); t = setTimeout(() => { t = 0; btn.classList.remove('holding'); btn.dataset.held = String(Date.now()); done(); }, ms); };
  const stop = () => { if (t) { clearTimeout(t); t = 0; btn.classList.remove('holding'); } };
  btn.addEventListener('pointerdown', start);
  ['pointerup', 'pointerleave', 'pointercancel', 'blur'].forEach(ev => btn.addEventListener(ev, stop));
  btn.addEventListener('contextmenu', e => e.preventDefault());
}
// 1回目で「もう一度押すと決まる」と知らせ、2回目（10秒以内）で決める。時間が過ぎたら、ボタンの字も元に戻す。Enter でも同じ
export function bindConfirm(btn, inp, fb, done, msg) {
  let armed = 0, timer = 0;
  const label = btn.querySelector('span') || btn, base = label.textContent;
  const disarm = () => { clearTimeout(timer); armed = 0; btn.classList.remove('armed'); label.textContent = base; };
  const press = () => {
    if (btn.dataset.held && Date.now() - +btn.dataset.held < 600) return; // 長押しで決めた直後の click は無視
    if (!inp.value.trim()) { inp.focus(); return; }
    if (armed) { disarm(); done(); return; }
    armed = Date.now(); clearTimeout(timer); timer = setTimeout(() => { if (!armed) return; disarm(); if (fb) fb.textContent = 'もう一度、「' + base + '」から。'; }, 10000); btn.classList.add('armed'); label.textContent = 'これで決める'; if (fb) fb.textContent = msg || 'この答えで、いい？';
  };
  btn.addEventListener('click', press);
  inp.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) { e.preventDefault(); press(); } });
  inp.addEventListener('input', () => { if (armed) { disarm(); if (fb) fb.textContent = ''; } });
}
