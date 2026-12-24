// 入口：データを読み込んで画面を起動する
import { watchText } from './ui/phrase.js';
import { startEj } from './ui/ej.js';
import { loadData } from './core/data.js';
import { startApp } from './ui/app.js';
const root = document.getElementById('app');
const boot = () => loadData('./').then(d => { window.__NAZO_READY__ = true; startApp(d, root); watchText(document.body); startEj(document.body); }).catch(e => {
  root.innerHTML = `<div class="wrap"><p class="story">読み込めなかった（${String(e.message || e).replace(/[<>&]/g, '')}）。ファイルを直接開いたときは、同じフォルダーの play_bundle.html を開いてほしい。</p></div>`;
});
window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot();
