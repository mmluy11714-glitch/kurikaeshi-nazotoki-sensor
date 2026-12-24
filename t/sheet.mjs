// node sheet.mjs 出力.png 画像…  並べて1枚にする
import P from 'puppeteer-core'; import { readFileSync } from 'node:fs';
const [, , out, ...f] = process.argv, H = +process.env.H || 760; const b = await P.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--disable-sync'] }), g = await b.newPage();
await g.setViewport({ width: +process.env.W || 1600, height: 600 }); await g.setContent(`<body style="margin:0;background:#888;display:flex;flex-wrap:wrap;gap:8px;width:max-content;max-width:${+process.env.W || 1600}px">` + f.map(x => `<img style="height:${H}px" src="data:image/png;base64,${readFileSync(x).toString('base64')}">`).join('')); await g.screenshot({ path: out, fullPage: true }); await b.close();
