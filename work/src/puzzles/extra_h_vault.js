import { TOYS } from '../ui/toy.js';
import { okLen } from './_util.js';
// 仕掛け箱（担当h）：4つの札の並びを、3つのボタンで変える。ボタンには字がついていて、押す規則はボタンの下の説明に書いてある。
// 目標の並びにするための、いちばん少ない押し方（ボタンの字の並び）は1通りだけ。押した順に字を読む。
const POOL = c => c.slice(0, 45);
const first = (ans, n) => `答えは「${[...ans][0]}」で始まる${n}文字。`;
// 規則：新しい並び[i] ＝ 今の並び[p[i]]
const OPS = [
  { p: [1, 0, 2, 3], txt: '左から1・2番めを入れかえる' },
  { p: [0, 1, 3, 2], txt: '右から1・2番めを入れかえる' },
  { p: [0, 2, 1, 3], txt: 'まん中の2つを入れかえる' },
  { p: [3, 0, 1, 2], txt: '全部を右へ1つずらす（右はしが左はしへ）' },
  { p: [1, 2, 3, 0], txt: '全部を左へ1つずらす（左はしが右はしへ）' },
  { p: [2, 3, 0, 1], txt: '左半分と右半分を入れかえる' },
];
const applyP = (s, p) => p.map(i => s[i]);

// 幅優先探索：最も少ない押し方の数（n＝その押し方の組み合わせの数）と、そのボタンの字の並び（1通りのとき）
function shortest(start, goal, ops) {
  const sk = a => a.join('');
  const sKey = sk(start), gKey = sk(goal);
  if (sKey === gKey) return { n: 1, labels: '' };
  const seen = new Set([sKey]), parent = new Map();
  let layer = new Map([[sKey, { s: start, n: 1 }]]);
  for (let d = 1; d <= 8 && layer.size; d++) {
    const next = new Map();
    for (const [k0, { s, n }] of layer) {
      for (const op of ops) {
        const t = applyP(s, op.p), k = sk(t);
        if (seen.has(k)) continue;
        const e = next.get(k);
        if (e) e.n += n; else { next.set(k, { s: t, n }); parent.set(k, { pk: k0, label: op.label }); }
      }
    }
    if (next.has(gKey)) {
      let labels = '', k = gKey;
      while (k !== sKey) { const p = parent.get(k); labels = p.label + labels; k = p.pk; }
      return { n: next.get(gKey).n, labels };
    }
    for (const k of next.keys()) seen.add(k);
    layer = next;
  }
  return null;
}

const vault = {
  id: 'vault', name: '仕掛け箱', tier: 'small', lv: 2,
  ok: (w, { K }) => { const c = K.chars(w); return c.length >= 2 && c.length <= 4 && new Set(c).size <= 3; },
  // 逆に作る：答えの字をボタンの字にして、その順に押した結果を目標の並びにする。最短の押し方が答えと一致するものだけ使う
  gen(ans, R, { K }) {
    const a = K.chars(ans), distinct = [...new Set(a)];
    if (distinct.length > 3) return null;
    for (let t = 0; t < 40; t++) {
      const opsPick = R.shuffle(OPS).slice(0, 3);
      const labels = R.shuffle([...distinct, ...R.shuffle(POOL(K.G).filter(c => !a.includes(c))).slice(0, 3 - distinct.length)]);
      const ops = opsPick.map((o, i) => ({ label: labels[i], p: o.p, txt: o.txt }));
      if (ops.some(o => o.txt.includes(a.join('')))) continue; // 説明の文の中に答えの字がそのまま出るものは避ける（例：入れかえる→かえる）
      const byLabel = Object.fromEntries(ops.map(o => [o.label, o]));
      const start = R.shuffle(POOL(K.G).filter(c => !labels.includes(c))).slice(0, 4);
      let cur = start.slice();
      for (const c of a) cur = applyP(cur, byLabel[c].p);
      if (cur.join('') === start.join('')) continue;
      const r = shortest(start, cur, ops);
      if (!r || r.n !== 1 || r.labels !== a.join('')) continue;
      return { start, goal: cur, ops };
    }
    return null;
  },
  solve(d) {
    const r = shortest(d.start, d.goal, d.ops);
    if (!r || r.n !== 1) return [];
    return [r.labels];
  },
  hints: (d, ans) => ['ボタンを押すと、札の並びが規則どおりに変わる。規則は、ボタンの下の説明を読む。', '目標の並びに近づく押し方を、いろいろ試す。いちばん少ない押し方は1通りだけ。', first(ans, [...ans].length)],
  view: (d, h) => `<style>.vt-t{display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;margin:0 3px;border:1.5px solid var(--ink);border-radius:6px;background:var(--box);font-size:18px}.vt-b{display:flex;flex-direction:column;align-items:center;justify-content:center;min-width:96px;min-height:64px;padding:4px;border:1.5px solid var(--ink);border-radius:8px;background:var(--box);cursor:pointer;color:inherit;font:inherit}.vt-b strong{font-size:22px;line-height:1.2}.vt-b small{font-size:11px;line-height:1.3}</style>`
    + `<div data-vault style="text-align:center;margin:6px auto">`
    + `<p style="margin:2px 0;font-size:13px">目標の並び</p><div style="margin-bottom:6px">${d.goal.map(c => `<span class="vt-t">${h.esc(c)}</span>`).join('')}</div>`
    + `<p style="margin:2px 0;font-size:13px">いまの並び</p><div class="vt-row" data-orig="${d.start.map(c => h.esc(c)).join('')}" style="margin-bottom:8px">${d.start.map(c => `<span class="vt-t" data-ch="${h.esc(c)}">${h.esc(c)}</span>`).join('')}</div>`
    + `<div style="display:flex;flex-wrap:wrap;justify-content:center;gap:8px">${d.ops.map(o => `<button type="button" class="vt-b" data-toy="vault_press" data-p="${o.p.join(',')}" aria-label="「${h.esc(o.label)}」のボタン"><strong>${h.esc(o.label)}</strong><small>${h.esc(o.txt)}</small></button>`).join('')}</div>`
    + `<p style="margin:6px 0"><button type="button" data-toy="vault_reset" style="min-width:88px;min-height:44px;border:1.5px solid var(--ink);border-radius:8px;background:var(--box);cursor:pointer;color:inherit;font:inherit">もどす</button></p>`
    + `</div><p class="rule">ボタンを押すと、札の並びが、ボタンの下の規則どおりに変わる。目標の並びにする、いちばん少ない押し方で押すボタンの字を、押した順に読む</p>`
};

// ボタンを押す：札の並びを規則どおりに入れかえる（札は、もとの要素をそのまま並べかえる）
TOYS.vault_press = el => {
  const box = el.closest('[data-vault]'); if (!box) return;
  const row = box.querySelector('.vt-row'); if (!row) return;
  const ts = [...row.children];
  const p = el.dataset.p.split(',').map(Number);
  row.append(...p.map(i => ts[i]));
};
// もどす：最初の並びにもどす
TOYS.vault_reset = el => {
  const box = el.closest('[data-vault]'); if (!box) return;
  const row = box.querySelector('.vt-row'); if (!row) return;
  const ts = [...row.children];
  row.append(...row.dataset.orig.split('').map(c => ts.find(t => t.dataset.ch === c)).filter(Boolean));
};

export default vault;
