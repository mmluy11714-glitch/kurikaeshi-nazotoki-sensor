import { TOYS } from '../ui/toy.js';
import { okLen } from './_util.js';
// 回路（担当h）：スイッチは「→（先へ進む）」と「↓（脇道へ曲がる＝行き止まり）」の2つの向き。
// 電池から電球まで電気を通す道は1本だけ。電気が通るために必要なスイッチの字を、番号の小さい順に読む。脇道のスイッチは答えに関係ない。
const POOL = c => c.slice(0, 45);
const first = (ans, n) => `答えは「${[...ans][0]}」で始まる${n}文字。`;

// 本線（順番どおり）と脇道の電気の届き方。本線の全部が「→」のとき、電球がつく
function powerOf(items, chain) {
  const pw = items.map(() => 0); let feed = true;
  chain.forEach(i => { pw[i] = feed ? 1 : 0; feed = feed && items[i].pos === 1; });
  items.forEach((x, i) => { if (!x.path) pw[i] = pw[x.parent] === 1 && items[x.parent].pos === 0 ? 1 : 0; });
  return { pw, lit: feed };
}
// 数え上げで、電球がつく「→」の組み合わせが1つだけか確かめる
function litCount(L) {
  let cnt = 0;
  for (let s = 0; s < 1 << L; s++) {
    let feed = true;
    for (let k = 0; k < L; k++) { if (!feed) break; feed = (s >> k & 1) === 1; }
    if (feed) cnt++;
  }
  return cnt;
}

const circuit = {
  id: 'circuit', name: '回路', tier: 'small', lv: 2, ok: okLen(2, 4),
  // 逆に作る：本線（答えの字の数）と、番号を決める。本線の並びと番号の順が同じになるものは作り直す
  gen(ans, R, { K }) {
    const a = K.chars(ans), L = a.length, D = R.int(1, 2);
    const dec = R.shuffle(POOL(K.G).filter(c => !a.includes(c)));
    for (let t = 0; t < 50; t++) {
      const nums = R.shuffle([...Array(L + D)].map((_, i) => i + 1));
      const pn = nums.slice(0, L);
      if (pn.every((v, i) => i === 0 || pn[i - 1] < v)) continue;
      const rank = [...pn.keys()].sort((x, y) => pn[x] - pn[y]); // 番号の小さい順の本線の番号
      const items = [];
      for (let i = 0; i < L; i++) items.push({ path: true, no: pn[i], ch: a[rank.indexOf(i)], parent: null, pos: R() < 0.5 ? 1 : 0 });
      for (let j = 0; j < D; j++) items.push({ path: false, no: nums[L + j], ch: dec[j], parent: R.int(0, L - 1), pos: R() < 0.5 ? 1 : 0 });
      const order = R.shuffle(items.map((_, i) => i));
      return { items, order, chain: [...Array(L).keys()] };
    }
    return null;
  },
  solve(d) {
    const L = d.chain.length;
    if (litCount(L) !== 1) return [];
    const sorted = d.chain.map(i => d.items[i]).sort((x, y) => x.no - y.no);
    return [sorted.map(x => x.ch).join('')];
  },
  hints: (d, ans) => ['→のスイッチだけが、電気を先へ送る。↓は脇道で、その先には電球がない。', '黄色く光るスイッチを手がかりに、電池から電球まで1本の道をたどる。', first(ans, [...ans].length)],
  view: (d, h) => {
    const pw = powerOf(d.items, d.chain);
    return `<style>.cc-s{display:flex;flex-direction:column;align-items:center;justify-content:center;min-width:64px;min-height:64px;padding:4px;border:1.5px solid var(--ink);border-radius:8px;background:var(--box);cursor:pointer;color:inherit;font:inherit}.cc-s[data-pw="1"]{background:#fff0a6;box-shadow:0 0 6px #f5c400}.cc-s strong{font-size:20px;line-height:1.2}.cc-s small{font-size:11px}.cc-arrow{font-size:16px;font-weight:700}</style>`
      + `<div data-circuit data-chain="${d.chain.join(',')}" style="margin:6px auto;max-width:360px">`
      + `<div style="display:flex;justify-content:space-between;align-items:center;margin:4px 0"><span>電池 ●</span><span data-bulb data-lit="${pw.lit ? 1 : 0}">電球 ${pw.lit ? '●' : '○'}</span></div>`
      + `<div style="display:flex;flex-wrap:wrap;justify-content:center;gap:8px">`
      + d.order.map(i => {
        const x = d.items[i];
        return `<button type="button" class="cc-s" data-toy="circuit_flip" data-sid="${i}" data-pos="${x.pos}"${x.path ? '' : ` data-parent="${x.parent}"`} data-pw="${pw.pw[i]}" aria-label="スイッチを切りかえる"><small>No.${x.no}</small><strong>${h.esc(x.ch)}</strong><span class="cc-arrow">${x.pos ? '→' : '↓'}</span></button>`;
      }).join('')
      + `</div></div>`
      + `<p class="rule">電池から電球まで、電気を通す。スイッチを押すと、→と↓が切りかわる（→は先へ進む、↓は脇道で行き止まり）。黄色のスイッチは、電気が届いているもの。答えに読むのは、電池から電球までの道すじ（本線）にあるスイッチの字だけ。本線のスイッチを↓にすると、そこから出る脇道のスイッチだけが黄色くなる。そういう脇道のスイッチの字は答えに入れない。本線のスイッチの字を、番号（No.）の小さい順に読む</p>`;
  }
};

// スイッチを押す：→と↓を切りかえ、電気の届き方（黄色）と電球を、今の向きから描き直す
TOYS.circuit_flip = el => {
  const box = el.closest('[data-circuit]'); if (!box) return;
  el.dataset.pos = el.dataset.pos === '1' ? '0' : '1';
  el.querySelector('.cc-arrow').textContent = el.dataset.pos === '1' ? '→' : '↓';
  const sw = id => box.querySelector(`[data-sid="${id}"]`);
  const chain = box.dataset.chain.split(',');
  let feed = true;
  chain.forEach(id => { const s = sw(id); s.dataset.pw = feed ? '1' : '0'; feed = feed && s.dataset.pos === '1'; });
  box.querySelectorAll('[data-parent]').forEach(s => { const p = sw(s.dataset.parent); s.dataset.pw = p.dataset.pw === '1' && p.dataset.pos === '0' ? '1' : '0'; });
  const bulb = box.querySelector('[data-bulb]');
  bulb.dataset.lit = feed ? '1' : '0';
  bulb.textContent = `電球 ${feed ? '●' : '○'}`;
};

export default circuit;
