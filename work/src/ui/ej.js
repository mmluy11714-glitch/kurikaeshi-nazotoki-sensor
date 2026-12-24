// 絵文字を、舞台の絵と同じ水彩の小物（assets/art/ej.webp：横12列、1つ96px）に差し替える。
// 字はそのまま残すので、絵が読めない環境では絵文字のまま遊べる。並びは下の NAMES のとおり。
const NAMES = [...'🍎🐱🐶🐟🌸🍓🦁🐰🚗🐢🐙🦀🍉🍌🐸🐵🐮🐔🦒👓🌙⭐⛄✂👟✈🍄🍙🍅🥕🍆🦉🐝🍋👂🧦☀🌻🍊🍑🪑🪜🦌🐺🐴🐑🐯🐭🦊🐗🌰🦐🦑🐳🐬👑🚢🚀🤖✉⛰🐜📕🧼🛷🐍👀⛵✏🍰🦋🫘🌊🧊🧤❤🐤🐨🐊🕯🐻☂💍🌵🎈☎🌽🚁🍈🍇🐪🎹🧀🐿🐧🦴🌿🧸🦖🔑🐌🐛🦜👻🎎🎡🚩🤡♨☕💡🏮📚🚲⏰🥬🍬🧂🌶🍫🥛🚃✨🎒🔒👆📱🎤🤳📳📷🧭👏💨🔄🤫📶⏳📣📋📥📄📖🌡🔌🎫📦🤚✋👁🧍🐘🏠🌲🐷🚪🎸⚓🌑👦👧🧑🚶🦅🏝👣🗼🤠🐼🐈🗂🕰🪧🕐🕑🕒🕓🕔🕕🕖🕗🕘🕙🕚🕛'], COLS = 12, SRC = 'assets/art/ej.webp', AT = new Map(NAMES.map((e, i) => [e, i])), ROWS = Math.ceil(NAMES.length / COLS), NS = 'http://www.w3.org/2000/svg';
const RE = new RegExp('(?<!\\u200D)(?:' + NAMES.join('|') + ')(?![\\u{1F3FB}-\\u{1F3FF}])\\uFE0F?(?!\\u200D)', 'u'), REG = new RegExp(RE.source, 'gu'), bare = s => s.replace(/\uFE0F/g, '').trim();
let on = false;
function html(n) {
  const f = document.createDocumentFragment(), t = n.data; let p = 0;
  for (const m of t.matchAll(REG)) {
    const i = AT.get(bare(m[0])); if (i == null) continue; if (m.index > p) f.append(t.slice(p, m.index));
    const s = document.createElement('x-ej'); s.className = 'ej'; s.style.backgroundPosition = `${(i % COLS) / (COLS - 1) * 100}% ${Math.floor(i / COLS) / (ROWS - 1) * 100}%`; s.textContent = m[0]; f.append(s); p = m.index + m[0].length;
  }
  if (p < t.length) f.append(t.slice(p)); n.replaceWith(f);
}
function svg(el) {
  const i = AT.get(bare(el.textContent)); if (i == null || el.dataset.ej === String(i)) return; let b; try { b = el.getBBox(); } catch (e) { return; } if (!b.width) return;
  if (el.dataset.ej) el.nextSibling && el.nextSibling.classList && el.nextSibling.classList.contains('ejs') && el.nextSibling.remove();
  const S = (parseFloat(getComputedStyle(el).fontSize) || 16) * 1.18, g = document.createElementNS(NS, 'g'), s = document.createElementNS(NS, 'svg'), im = document.createElementNS(NS, 'image'); g.setAttribute('class', 'ejs'); g.setAttribute('pointer-events', 'none');
  ['transform', 'opacity', 'style'].forEach(a => { const v = el.getAttribute(a); if (v && !(a === 'style' && /font|fill/.test(v))) g.setAttribute(a, v); });
  Object.entries({ x: b.x + b.width / 2 - S / 2, y: b.y + b.height / 2 - S / 2, width: S, height: S, viewBox: `${i % COLS * 96} ${Math.floor(i / COLS) * 96} 96 96` }).forEach(([k, v]) => s.setAttribute(k, v));
  im.setAttribute('href', SRC); im.setAttribute('width', COLS * 96); im.setAttribute('height', ROWS * 96); s.append(im); g.append(s); el.dataset.ej = i; el.classList.add('ejt'); el.after(g);
}
export function drawEj(root) {
  if (!on || !root || !root.isConnected || (root.closest && root.closest('.ej,.ejs,input,textarea,pre'))) return;
  const H = [], V = new Set(), w = document.createTreeWalker(root, 4);
  while (w.nextNode()) { const n = w.currentNode, e = n.parentElement; if (!e || !RE.test(n.data) || e.closest('.ej,pre,textarea,script,style,option')) continue; if (e.namespaceURI === NS) { const t = e.closest('text'); if (t) V.add(t); } else H.push(n); }
  H.forEach(html); V.forEach(svg);
}
export function startEj(root) {
  if (typeof Image === 'undefined' || typeof MutationObserver === 'undefined') return;
  const im = new Image(); im.onload = () => { on = true; drawEj(root); }; im.src = SRC;
  new MutationObserver(ms => { if (!on) return; const S = new Set(); ms.forEach(m => m.addedNodes.forEach(n => { const e = n.nodeType === 1 ? n : n.parentElement; if (e && e.isConnected && !(e.classList && (e.classList.contains('ej') || e.classList.contains('ejs')))) S.add(e); })); S.forEach(drawEj); }).observe(root, { childList: true, subtree: true });
}
