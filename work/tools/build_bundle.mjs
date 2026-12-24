// 1ファイル版（play_bundle.html）を作る：ファイルを直接開いて遊ぶ用・確認用
// 使い方：npm i -D esbuild（どこかに入れる）→ node tools/build_bundle.mjs [esbuildの場所]
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const root = new URL('..', import.meta.url);
const esbuildPath = process.argv[2] || 'esbuild';
const { build } = await import(esbuildPath);
const r = await build({ entryPoints: [fileURLToPath(new URL('src/main.js', root))], bundle: true, format: 'iife', write: false, charset: 'utf8', target: 'es2020' });
const js = r.outputFiles[0].text;
const J = f => readFileSync(new URL('data/' + f, root), 'utf8');
const EXTRA = ['emoji_words', 'homophones', 'associations', 'categories', 'goro', 'opposites', 'onomatopoeia_scales', 'symbol_names'];
const extra = '{' + EXTRA.map(n => `${JSON.stringify(n)}:${J('dicts/dict_' + n + '.json')}`).join(',') + '}';
const data = `window.__NAZO_DATA__={dict:${J('dict_words.json')},tables:${J('tables_kana.json')},story:${J('story_parts.json')},stages:${J('stages.json')},extra:${extra}};`;
let html = readFileSync(new URL('index.html', root), 'utf8');
const css = readFileSync(new URL('styles/main.css', root), 'utf8').replace(/url\(\.\.\/assets\//g, 'url(assets/'); // 開発時は styles/ 基準なので ../assets/、1ファイル版は index.html 基準なので assets/
html = html.replace('<link rel="stylesheet" href="styles/main.css">', `<style>\n${css}</style>`)
  .replace('<link rel="manifest" href="manifest.webmanifest">\n', '').replace(/<link rel="icon"[^>]*>\n/, '')
  .replace('<script type="module" src="src/main.js"></script>', () => `<script>\n${data}\n</script>\n<script>\n${js.replace(/<\/script/gi, '<\\/script')}\n</script>`);
writeFileSync(new URL('play_bundle.html', root), html);
console.log('play_bundle.html', Buffer.byteLength(html), 'bytes');
