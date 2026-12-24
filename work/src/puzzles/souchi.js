// 装置と説明書：装置には色と形のボタン。説明書には「色＋形＝字」の表。協力のときは装置と説明書が別の画面に出る
import { okLen } from './_util.js';
const COLS = [['赤', '#d0453a'], ['青', '#3a6fd0'], ['緑', '#3a9a5b']], SHP = ['●', '▲', '■', '★'];
import { TOYS } from '../ui/toy.js';
// 装置のボタンを押すと、説明書の表で、その色の行と、その形の列が色づく（字は示さない。どの字かは自分で読む）
TOYS.souchi_press = el => {
  const tbl = el.closest('.sc') && el.closest('.sc').querySelector('table.keytab'); if (!tbl) return;
  const k = +el.dataset.k, r = Math.floor(k / 4), c = k % 4, rows = [...tbl.querySelectorAll('tr')];
  tbl.querySelectorAll('td.xr,td.xc').forEach(td => td.classList.remove('xr', 'xc'));
  rows[r + 1].querySelectorAll('td').forEach(td => td.classList.add('xr'));
  rows.slice(1).forEach(tr => { const td = tr.querySelectorAll('td')[c]; if (td) td.classList.add('xc'); });
};
// 説明書の字を押すと、下の並びに入る（読んだ字を並べて確かめるだけ。正しいかどうかは見せない）
TOYS.souchi_cell = el => {
  const tape = el.closest('.sc') && el.closest('.sc').querySelector('.tape'); if (!tape) return;
  const sp = document.createElement('span'); sp.textContent = el.textContent; tape.appendChild(sp);
};
TOYS.souchi_clear = el => { const tape = el.closest('.sc') && el.closest('.sc').querySelector('.tape'); if (tape) tape.innerHTML = ''; };
export default {
  id: 'souchi', name: '装置と説明書', tier: 'small', ok: okLen(3, 5),
  gen(ans, R, { K }) { const tab = Array(12).fill(null).map(() => R.pick(K.G)); const q = []; const used = new Set(); for (const c of K.chars(ans)) { let k = tab.findIndex((x, i) => x === c && !used.has(i)); if (k < 0) { do { k = R.int(0, 11); } while (used.has(k)); tab[k] = c; } used.add(k); q.push(k); } const d = { tab, q }; return this.solve(d)[0] === ans ? d : null; },
  solve: d => [d.q.map(k => d.tab[k]).join('')],
  hints: () => ['装置のボタンは、色と形の組み合わせ。', '説明書の表で、表の左にある色と、上にある形が交わるマスの字を探す（協力のときは読み上げてもらう）。', '装置のボタンの順に読む。'],
  view: (d, h) => `<style>.sc .dv{min-width:44px;min-height:44px;border:1.5px solid var(--ink);border-radius:10px;background:var(--box);font-size:30px;line-height:1;cursor:pointer;padding:0 4px}.sc .keytab button{min-width:44px;min-height:44px;border:1px solid var(--line);border-radius:6px;background:var(--box);color:var(--ink);font-family:"Zen Old Mincho",serif;font-size:18px;cursor:pointer}.sc td.xr,.sc td.xc{background:var(--soft)}.sc .tape{display:flex;flex-wrap:wrap;gap:4px;min-height:44px;margin:6px 0;font-family:"Zen Old Mincho",serif;font-size:20px;align-items:center}.sc .tape span{border-bottom:2px solid var(--acc);padding:0 2px}.sc .tapebtn{min-height:44px;padding:0 12px;border:1px solid var(--line);border-radius:8px;background:var(--box);color:var(--ink);cursor:pointer}</style><div class="sc"><p class="rule">装置のボタンの順に、説明書の表で字を探して読む。装置のボタンを押すと、その色の行と形の列が色づく。表の字を押すと、下の並びに入る（読んだ字の確かめ用）。</p>${h.share(0) || h.n === 1 ? `<div class="dev">${d.q.map(k => `<button type="button" class="dv" data-toy="souchi_press" data-k="${k}" style="color:${COLS[Math.floor(k / 4)][1]}">${SHP[k % 4]}</button>`).join('')}</div>` : '<p class="small">（装置は、ほかの人の画面）</p>'}
    ${h.share(1) || h.n === 1 ? `<table class="keytab"><tr><th></th>${SHP.map(s => `<th>${s}</th>`).join('')}</tr>${COLS.map(([n], r) => `<tr><th>${n}</th>${SHP.map((s, c) => `<td><button type="button" data-toy="souchi_cell">${h.esc(d.tab[r * 4 + c])}</button></td>`).join('')}</tr>`).join('')}</table><div class="tape"></div><button type="button" class="tapebtn" data-toy="souchi_clear">並びを消す</button>` : '<p class="small">（説明書は、ほかの人の画面）</p>'}</div>`
};
