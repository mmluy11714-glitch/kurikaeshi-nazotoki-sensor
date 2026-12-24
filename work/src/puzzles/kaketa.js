// 欠けた札：五十音の一行がばらばらに並ぶ。足りない1枚の字を、上の段から読む
import { TOYS } from '../ui/toy.js';
// 五十音（data/tables_kana.json の gojuon と同じ並び）。札を五十音順に並べ直す表示に使う
const GJ = [...'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん'];
export default {
  id: 'kaketa', name: '欠けた札', tier: 'small',
  ok: (w, { K }) => K.chars(w).every(c => K.gi(c) < 35 || (K.gi(c) >= 38 && K.gi(c) < 43)),
  gen: (ans, R, { K }) => ({ rows: K.chars(ans).map(c => { const st = Math.floor(K.gi(c) / 5) * 5; return R.shuffle(K.G.slice(st, st + 5).filter(x => x !== c)); }) }),
  solve(d, { K }) { return [d.rows.map(r => { const st = Math.floor(K.gi(r[0]) / 5) * 5; return K.G.slice(st, st + 5).find(x => !r.includes(x)); }).join('')]; },
  hints: () => ['1段ずつ、札の字が五十音表のどのあたりにあるか見てみる。', '五十音表の同じ行の字が5枚そろうはず。', '足りない1枚の字を、上の段から順に読む。'],
  view: (d, h) => `<div>${d.rows.map((r, i) => h.share(i) ? `<div data-toybox style="margin:4px 0"><div class="chips">${r.map((c, j) => `<span class="chip" data-i="${j}">${h.esc(c)}</span>`).join('')}<span class="chip" data-i="99">？</span></div><button type="button" data-toy="kaketa_sort" data-sorted="" style="min-width:132px;min-height:44px;margin-top:2px;padding:0 8px;border:1.5px solid var(--ink);border-radius:8px;background:var(--box);font:inherit;font-size:14px;cursor:pointer;color:inherit">五十音順に並べる</button></div>` : '<div class="small">（ほかの人の画面）</div>').join('')}</div><p class="rule">どの段も同じ仲間の字が集まっている。足りない1枚の字を、上の段から読む。札の下のボタンで、五十音順に並べ直せる（もどすで元の並びに戻る）</p>`
};
// 段の札を、五十音順（？は最後）か、最初の並びに戻す。判定には使わない
const kkKey = el => { const c = el.textContent; if (c === '？') return 999; const i = GJ.indexOf(c); return i < 0 ? 998 : i; };
TOYS.kaketa_sort = el => {
  const box = el.closest('[data-toybox]'), chips = box && box.querySelector('.chips'); if (!chips) return;
  const on = box.dataset.sorted !== '1'; box.dataset.sorted = on ? '1' : '';
  [...chips.children].sort((a, b) => (on ? kkKey(a) - kkKey(b) : +a.dataset.i - +b.dataset.i)).forEach(x => chips.appendChild(x));
  el.textContent = on ? 'もどす' : '五十音順に並べる';
};
