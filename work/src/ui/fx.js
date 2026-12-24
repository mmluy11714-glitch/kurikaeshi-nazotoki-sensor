// 節目の演出（2026-12-24）：小箱・宝箱・日誌の番号・錠・鍵の受け取り・正面の扉
// 決まり：進行は止めない（画面は先に描き直してあり、演出は上に重ねるだけ）。押せばすぐ消える。1回2.6秒まで。
//        端末で「視差効果を減らす」を選んでいる人には出さない。画面の外（node の検査）では何もしない
const calm = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let now = null;
function show(cls, html, ms) {
  if (now) now(); if (typeof document === 'undefined' || calm()) return;
  const el = document.createElement('div'); el.className = 'fxov ' + cls; el.setAttribute('aria-hidden', 'true'); el.innerHTML = html; document.body.appendChild(el);
  const off = () => { clearTimeout(t); el.remove(); if (now === off) now = null; }, t = setTimeout(off, ms); now = off;
  el.addEventListener('click', e => { e.stopPropagation(); off(); });
}
const word = (w, at, gap = 0.09) => `<div class="fxw">${[...w].map((c, i) => `<b style="animation-delay:${(at + i * gap).toFixed(2)}s">${esc(c)}</b>`).join('')}</div>`;
const rays = '<i class="rays"></i>', dust = n => `<span class="dust">${Array.from({ length: n }, (_, i) => { const a = -Math.PI * (0.12 + 0.76 * i / (n - 1)), r = 90 + (i * 37) % 70; return `<i style="--x:${(Math.cos(a) * r).toFixed(0)}px;--y:${(Math.sin(a) * r).toFixed(0)}px;--d:${((i * 7) % 5 * 0.05).toFixed(2)}s"></i>`; }).join('')}</span>`;
// 手がかりの光：札の印や跡の絵が光る。光る順は画面に並んでいる順（番号の順）で、読む順は教えない。どこかを押せば止まる
function glow(sel, wait, gap) {
  if (typeof document === 'undefined' || calm()) return;
  setTimeout(() => { const an = [...document.querySelectorAll(sel)].filter(e => e.animate && e.getBoundingClientRect().width).map((e, i) => e.animate([{ filter: 'none', transform: 'none' }, { filter: 'brightness(1.25) drop-shadow(0 0 7px #ffc93a)', transform: 'scale(1.16)', offset: 0.4 }, { filter: 'none', transform: 'none' }], { duration: 800, delay: i * gap, easing: 'ease-in-out' }));
    if (an.length) addEventListener('pointerdown', () => an.forEach(a => a.cancel()), { once: true, capture: true }); }, wait);
}
// 結末の扉：舞台の扉の絵（furniture_lockdoor.webp）の、開く部分の位置（横・縦・幅・高さ：絵に対する%）と開き方。L/R＝左右の片開き、D＝両開き、S＝引き戸、U＝シャッター。最後は角の丸み
const DOOR = { aquarium: ['L', 28, 7, 43, 85, '18%/9%'], atelier: ['L', 25, 12, 46, 82, ''], cafe: ['R', 29.5, 9.5, 42.5, 85, ''], library: ['D', 29, 13, 42, 81, '50% 50% 0 0/26% 26% 0 0'], lighthouse: ['L', 29.5, 15, 41.5, 76, '50% 50% 0 0/27% 27% 0 0'], mansion: ['D', 19.5, 11, 60.5, 84, ''], museum: ['D', 24.5, 24.5, 51, 69.5, ''], onsen: ['S', 19.5, 14.5, 61.5, 80, ''], park: ['D', 20.5, 11.5, 60, 83, ''], school: ['S', 18, 7.5, 65, 87, ''], ship: ['L', 28.5, 10, 43.5, 83, ''], shotengai: ['U', 22.5, 22.5, 56, 67, ''], space: ['L', 24.5, 13.5, 53, 77, '14%/10%'], station: ['L', 31.5, 18, 39.5, 68, '50% 50% 0 0/28% 28% 0 0'], study: ['L', 30, 11.5, 40.5, 81.5, ''] };
const doorPic = st => {
  const k = DOOR[st] ? st : 'mansion', [ty, x, y, w, h, r] = DOOR[k], u = `url(assets/art/${k}/furniture_lockdoor.webp)`;
  const leaf = (c, lx, lw) => `<i class="lf ${c}" style="left:${(lx - x) / w * 100}%;width:${lw / w * 100}%;background-image:${u};background-size:${1e4 / lw}% ${1e4 / h}%;background-position:${lx / (100 - lw) * 100}% ${y / (100 - h) * 100}%"></i>`;
  const lv = ty === 'D' || ty === 'S' ? leaf(ty === 'D' ? 'tl' : 'sl', x, w / 2) + leaf(ty === 'D' ? 'tr' : 'sr', x + w / 2, w / 2) : leaf({ L: 'tl', R: 'tr', U: 'tu' }[ty], x, w);
  return `<i class="wal" style="background-image:url(assets/art/${k}/bg.webp)"></i><div class="dpic" style="background-image:${u};transform-origin:${x + w / 2}% ${y + h * 0.55}%"><div class="ho" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%;border-radius:${r || 0}"><i class="in"></i>${lv}</div></div>`;
};
export const FX = {
  solve(A, p, snd) {
    if (p.tier === 'mid') { glow('.pane.on .cs-night svg', 1500, 0); return show('fx-no', word(p.answer, 0.1, 0.16), 1500); }
    if (p.tier === 'big') { glow('.pane.on .cs-tag .st', 2600, 220); setTimeout(() => snd.play('chest'), 650); return show('fx-chest', `${rays}<div class="fxch"><svg class="in" viewBox="0 0 260 96" preserveAspectRatio="none"><defs><linearGradient id="ci" x2="0" y2="1"><stop offset="0" stop-color="#8a5630"/><stop offset=".45" stop-color="#5b3419"/><stop offset="1" stop-color="#2a150a"/></linearGradient><linearGradient id="cg" x2="0" y2="1"><stop offset="0" stop-color="#f0d27a"/><stop offset="1" stop-color="#8a6420"/></linearGradient></defs><path d="M5 2H255L247 96H13Z" fill="url(#cg)" stroke="#4a3210" stroke-width="1.5"/><path d="M14 11H246L239 96H21Z" fill="url(#ci)" stroke="#3a2410"/><path d="M15 31H245M17 52H243M19 74H241" stroke="#1d0e06" stroke-width="1.4" opacity=".7"/><path d="M50 11H66L69 96H54ZM194 11H210L206 96H191Z" fill="url(#cg)" stroke="#4a3210" opacity=".85"/><path d="M112 0H148V13Q130 22 112 13Z" fill="url(#cg)" stroke="#4a3210" stroke-width="1.5"/></svg><i class="lid"></i><i class="glow"></i><i class="body"></i>${dust(14)}</div>${word(p.answer, 1.05, 0.12)}`, 2700); }
    if (A.G.flow !== 'explore') return undefined;
    setTimeout(() => snd.play('key'), 480);
    return show('fx-safe', `<div class="sf"><img class="a" src="assets/art/_common/furniture_safe.png" alt=""><img class="b" src="assets/art/_common/furniture_safeopen.png" alt=""><img class="k" src="assets/art/puzzle/key.webp" alt="">${dust(8)}</div>${word(p.answer, 0.1, 0.06)}`, 1700);
  },
  unlock() { show('fx-lock', '<div class="fxlk"><img class="k" src="assets/art/puzzle/key.webp" alt=""><img class="p" src="assets/art/puzzle/padlock.webp" alt=""></div>', 1000); },
  // 鍵が「どうぐ」へ飛ぶ（描き直しのあとで、行き先の位置を見る）
  take(from, to) {
    if (typeof document === 'undefined' || calm() || !from.getBoundingClientRect || !from.animate) return; const a = from.getBoundingClientRect();
    setTimeout(() => { const t = to(), b = t && t.getBoundingClientRect(); if (!b || !b.width) return; const el = document.createElement('img'); el.src = 'assets/art/puzzle/key.webp'; el.className = 'fx-fly'; el.alt = ''; document.body.appendChild(el);
      const x0 = a.left + a.width / 2 - 14, y0 = a.top - 60, x1 = b.left + b.width / 2 - 14, y1 = b.top - 10, m = `translate(${(x0 + x1) / 2}px,${Math.min(y0, y1) - 60}px) rotate(200deg) scale(1)`;
      el.animate([{ transform: `translate(${x0}px,${y0}px) scale(1.4)` }, { transform: m }, { transform: `translate(${x1}px,${y1}px) rotate(360deg) scale(.45)` }], { duration: 620, easing: 'ease-in-out' }).finished.then(() => { el.remove(); t.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration: 220 }); }, () => el.remove()); }, 30);
  },
  // 正面の扉：結末の画面を先に描き、その上に閉じた扉を重ねて、開く。真の結末は、扉の向こうで夜が明ける（quick：2回目からは短く）。偽りの結末は、暗い中に、まだ使っていない札の言葉が光る
  gate(good, w, snd, ending, { quick = false, tags = [], st = '' } = {}) {
    ending(); if (good) { setTimeout(() => snd.play('gate'), 60); setTimeout(() => snd.play('dawn'), calm() ? 60 : quick ? 350 : 800); } else snd.play('bad');
    const back = good ? '<i class="sky"></i><i class="sun"></i>' : `<i class="gloom"></i><span class="lit">${tags.map((t, i) => `<b style="animation-delay:${(1.6 + i * 0.1).toFixed(2)}s">${esc(t)}</b>`).join('')}</span>`;
    show('fx-gate' + (good ? (quick ? ' quick' : '') : ' dim'), `${doorPic(st)}${back}${word(w || '', 0.1, quick ? 0.03 : 0.07)}`, quick && good ? 1500 : 2600);
  }
};
