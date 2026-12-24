// お試しページの動き（build_trial.mjs が1ファイルにまとめる）
import { installToys } from '../src/ui/toy.js';
import { installDrag } from '../src/cases/mech6.js';
import { installSense } from '../src/cases/mech7.js';
import '../src/cases/index.js'; // 足した謎（mech8〜）の動きも、全部読みこむ
import { FX } from '../src/ui/fx.js';
import { startEj } from '../src/ui/ej.js';
import { makeSound } from '../src/ui/audio.js';
const Q = window.TRIAL, $ = s => document.querySelector(s), store = { get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* 保存できない所では、覚えないだけ */ } } };
const S = makeSound(store), ok = {}; let at = 0, hn = 0;
const kata = s => s.normalize('NFKC').replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60)).replace(/\s/g, '');
const draw = () => { const q = Q[at]; hn = 0; $('#tabs').innerHTML = [...new Set(Q.map(x => x.n))].map(n => `<button data-n="${n}" aria-pressed="${n === q.n}">${n}<i>${Q.map((x, i) => (x.n === n ? (ok[i] ? '●' : '○') : '')).join('')}</i></button>`).join(''); $('#bd').innerHTML = `<div class="cs">${q.v}</div>`; $('#in').value = ''; $('#fb').textContent = ''; $('#hs').innerHTML = ''; $('#pg').textContent = `${Q.slice(0, at + 1).filter(x => x.n === q.n).length} / ${Q.filter(x => x.n === q.n).length}`; };
window.__fx = [FX, S]; installToys($('#bd')); installDrag($('#bd')); installSense($('#bd'));
$('#tabs').onclick = e => { const b = e.target.closest('button'); if (b) { at = Q.findIndex(x => x.n === b.dataset.n); draw(); } };
const go = k => { at = (at + k + Q.length) % Q.length; draw(); }; $('#pv').onclick = () => go(-1); $('#nx').onclick = () => go(1);
$('#hb').onclick = () => { const h = Q[at].h; if (hn < h.length) $('#hs').insertAdjacentHTML('beforeend', `<li>${h[hn++]}</li>`); };
$('#se').onchange = e => S.set({ se: e.target.checked }); $('#se').checked = S.cfg().se;
$('#f').onsubmit = e => { e.preventDefault(); const q = Q[at], v = kata($('#in').value); if (!v) return; if (v !== q.a) { S.play('ng'); $('#fb').textContent = 'ちがうようだ。'; return; }
  ok[at] = true; S.play('ok'); const same = Q.map((x, i) => i).filter(i => Q[i].n === q.n), all = same.every(i => ok[i]), t = at; FX.solve({ G: { flow: 'explore' } }, { tier: all ? 'big' : 'small', answer: q.a }, S); $('#fb').textContent = '正解'; draw(); $('#fb').textContent = '正解'; if (!all) setTimeout(() => { if (at === t) { at = same.find(i => !ok[i]); draw(); } }, 1750); };
draw();
startEj(document.body);
