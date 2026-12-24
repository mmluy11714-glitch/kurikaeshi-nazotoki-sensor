// 謎の画面で「実際に触れる」部品のための共通の仕組み。
// 使い方：view が返す HTML の中で、押せる要素に data-toy="名前" を付ける（button が望ましい）。
//   puzzle のファイルの先頭（import の下）で  TOYS.名前 = (el, ev) => { ... }  と登録する。
// 押されると、その要素（el）と、押された位置の click イベント（ev）が渡る。状態は DOM の data-* や class に持たせる（保存しない）。
// 答えの判定には使わない。触って確かめるための紙の代わり。答えは、これまでどおり答え欄に入れる。
// 注意：このファイルは node の検査からも読まれる。import した時点で document に触らないこと。
export const TOYS = {};
export function installToys(root) {
  if (!root || root.__toys) return; root.__toys = true;
  root.addEventListener('click', e => {
    const el = e.target.closest && e.target.closest('[data-toy]'); if (!el || !root.contains(el)) return;
    const f = TOYS[el.dataset.toy]; if (f) { e.preventDefault(); f(el, e); }
  });
}
// 便利な関数（どの型からも使える）
// 同じ data-grp を持つ仲間の中で、1つだけ選ばれた状態（class "on"）にする。選んだ要素を返す
export function pickOne(el) { const g = el.dataset.grp, box = el.closest('[data-toybox]') || el.parentElement; box.querySelectorAll(`[data-grp="${g}"]`).forEach(x => { x.classList.toggle('on', x === el); x.setAttribute('aria-pressed', x === el ? 'true' : 'false'); }); return el; }
// 押すたびに、決まった数だけ回す（0,1,2,3…）。値を data-r に持ち、見た目は style の transform で回す
export function rotate(el, step = 90, mod = 4) { const r = ((+el.dataset.r || 0) + 1) % mod; el.dataset.r = r; el.style.transform = `rotate(${r * step}deg)`; return r; }
