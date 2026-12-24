// 水差しの手順：容器2つで、ちょうどの量を作る。手順（満たす・空にする・うつす）の最少回数を答える
import { okLen, build, solveBy, legend, note, wrap, NUMS } from './extra_f_util.js';
import { TOYS } from '../ui/toy.js';
// 1回の操作：どちらかをいっぱいにする／どちらかを空にする／一方から他方へ、移し先がいっぱいか移す側が空になるまで移す
const steps = f => {
  const { a, b, t } = f, seen = new Map([[a * 100 + b * 0, 0]]); seen.clear();
  const key = (x, y) => x * 100 + y; let cur = [[0, 0]]; seen.set(key(0, 0), 0);
  for (let n = 1; n <= 40 && cur.length; n++) {
    const nx = [];
    for (const [x, y] of cur) {
      const mv = [[a, y], [x, b], [0, y], [x, 0]];
      const p1 = Math.min(x, b - y); mv.push([x - p1, y + p1]);
      const p2 = Math.min(y, a - x); mv.push([x + p2, y - p2]);
      for (const [u, v] of mv) { const k = key(u, v); if (seen.has(k)) continue; seen.set(k, n); if (u === t || v === t) return n; nx.push([u, v]); }
    }
    cur = nx;
  }
  return null;
};
export default {
  id: 'f_jug', name: '水差しの手順', tier: 'small', lv: 3, ok: okLen(2, 3),
  gen(ans, R, { K }) {
    return build(K.chars(ans), R, K, R2 => {
      const a = R2.int(2, 5), b = R2.int(a + 1, 8), t = R2.int(1, b - 1);
      if (t === a || b === a * 2 && false) return null;
      const f = { a, b, t }, n = steps(f);
      return n && n >= 2 && n <= 9 ? { fig: f, n } : null;
    }, [2, 3, 4, 5, 6, 7, 8, 9], 7);
  },
  solve: solveBy(steps),
  hints: (d, ans) => ['1回の操作は「いっぱいにする」「空にする」「もう一方へうつす」のどれか。', '大きいほうをいっぱいにして小さいほうへうつす、を軸に、残りの量の変化を順に書き出す。', `最初の図の答えは「${[...ans][0]}」。`],
  view: (d, h) => {
    // 容器は押して動かせる。ボタンで満たす・空にする・うつす。水の量と操作の回数が見える（目盛りはない。最少回数の判定はしない）
    const jar = (k, cap) => `<div style="text-align:center;font-size:12px;line-height:1.3"><div data-jar="${k}" style="position:relative;width:60px;height:${cap * 12}px;border:2px solid var(--ink,#333);border-top:none;border-radius:0 0 10px 10px;overflow:hidden;box-sizing:border-box"><div class="jg-w" style="position:absolute;left:0;right:0;bottom:0;height:0%;background:#4f8fc0;opacity:.55"></div></div>${k.toUpperCase()}（${cap}L）</div>`;
    const OPS = [['fa', 'Aを満たす'], ['ea', 'Aを空に'], ['fb', 'Bを満たす'], ['eb', 'Bを空に'], ['ab', 'AからBへうつす'], ['ba', 'BからAへうつす'], ['rs', '全部空に']];
    const btn = ([op, lb]) => `<button type="button" data-toy="f_jug_op" data-op="${op}" style="min-height:44px;min-width:96px;padding:0 6px;border:1.5px solid var(--ink,#333);border-radius:8px;background:var(--box,#fff);font:inherit;font-size:13px;cursor:pointer;color:inherit">${lb}</button>`;
    const fig = (f, i) => `<div data-toybox data-a="${f.a}" data-b="${f.b}" data-x="0" data-y="0" data-n="0" style="box-sizing:border-box;width:100%;border:1px solid var(--line,#999);border-radius:8px;background:var(--box,#fff);padding:2px 6px 6px;margin:4px 0">`
      + `<div style="font-size:12px;text-align:center;color:var(--sub,#666)">${NUMS[i]}　どちらかが<b>${f.t}L</b>になるまで</div>`
      + `<div style="display:flex;justify-content:center;align-items:flex-end;gap:28px;margin:4px 0">${jar('a', f.a)}${jar('b', f.b)}</div>`
      + `<div class="jg-t" style="text-align:center;font-size:12px">A 0L・B 0L（操作 0 回）</div>`
      + `<div style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin-top:4px">${OPS.map(btn).join('')}</div></div>`;
    return wrap(note('容器に目盛りはない。1回＝満たす／空にする／うつす（移し先が満杯か、移す側が空まで）。最初は両方空。最少の回数を表で字にして①から順に読む。容器の下のボタンで動かせる') +
      d.figs.map(fig).join('') + legend(d.key, h, '回'));
  }
};
// 容器のボタンで水を動かす。量と操作の回数を表示する。判定には使わない
TOYS.f_jug_op = el => {
  const box = el.closest('[data-toybox]'); if (!box) return;
  const a = +box.dataset.a, b = +box.dataset.b, op = el.dataset.op;
  let x = +box.dataset.x, y = +box.dataset.y, n = +box.dataset.n || 0;
  if (op === 'rs') { x = 0; y = 0; }
  else {
    if (op === 'fa') x = a; else if (op === 'ea') x = 0; else if (op === 'fb') y = b; else if (op === 'eb') y = 0;
    else if (op === 'ab') { const p = Math.min(x, b - y); x -= p; y += p; }
    else if (op === 'ba') { const p = Math.min(y, a - x); y -= p; x += p; }
    else return;
    n++;
  }
  box.dataset.x = x; box.dataset.y = y; box.dataset.n = n;
  box.querySelector('[data-jar="a"] .jg-w').style.height = (x / a * 100) + '%';
  box.querySelector('[data-jar="b"] .jg-w').style.height = (y / b * 100) + '%';
  box.querySelector('.jg-t').textContent = `A ${x}L・B ${y}L（操作 ${n} 回）`;
};
