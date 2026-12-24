// 時刻：書いてある時刻から時間を進め、着いた「時」の字を読む（12の字の並びは画面に出す）
import { TOYS } from '../ui/toy.js';
const pad = x => String(x).padStart(2, '0');
// 12時間の中の分（0〜719）を「時:分」の表示にする。0時は12時と書く
const jkText = t => `${Math.floor(t / 60) || 12}:${pad(t % 60)}`;
export default {
  id: 'jikoku', name: '時刻', tier: 'small',
  ok: (w, { K }) => new Set(K.chars(w)).size <= 12 && K.chars(w).length <= 5,
  gen(ans, R, { K }) {
    const a = K.chars(ans), set = [...new Set(a)];
    const ring = R.shuffle(set.concat(R.shuffle(K.G.filter(c => !set.includes(c))).slice(0, 12 - set.length)));
    const rows = a.map(c => { const target = ring.indexOf(c) + 1; const addH = R.int(1, 5), addM = R.pick([0, 15, 30, 45]); let m0 = R.pick([0, 10, 20, 40, 50]); let tot = target * 60 + R.int(0, 3) * 10 - addH * 60 - addM; tot = ((tot % 720) + 720) % 720; const h0 = Math.floor(tot / 60) || 12, mm = tot % 60; return { from: `${h0}:${pad(mm)}`, h: addH, m: addM }; });
    const d = { ring, rows };
    const s = this.solve(d); return s[0] === ans ? d : null;
  },
  solve(d) { return [d.rows.map(r => { const [h, m] = r.from.split(':').map(Number); let t = (h % 12) * 60 + m + r.h * 60 + r.m; t %= 720; const H = Math.floor(t / 60) || 12; return d.ring[H - 1]; }).join('')]; },
  hints: () => ['どの段も「この時刻から、これだけたったら？」という計算。', '着いた時刻の「時」だけを見る。分は使わない。', '時を、下の並び（1時〜12時）の字にあてはめ、上の段から読む。'],
  view: (d, h) => `<div>${d.rows.map(r => { const [hh, mm] = r.from.split(':').map(Number), t0 = (hh % 12) * 60 + mm; const b = (dd, label, lb) => `<button type="button" data-toy="${dd}" data-d="${label}" aria-label="${lb}" style="min-width:64px;min-height:44px;padding:0 6px;border:1.5px solid var(--ink);border-radius:8px;background:var(--box);font:inherit;font-size:14px;cursor:pointer;color:inherit">${lb}</button>`;
      return `<div data-toybox data-t="${t0}" data-t0="${t0}" style="margin:4px 0"><div>${r.from} から ${r.h}時間${r.m ? r.m + '分' : ''}後</div><div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:2px 0"><span class="small">時計：<b class="jk-now">${r.from}</b></span>${b('jikoku_add', 60, '+1時間')}${b('jikoku_add', 15, '+15分')}${b('jikoku_reset', 0, 'もどす')}</div></div>`; }).join('')}</div><p class="small" style="margin:2px 0">時計の欄は、時間を足して進められる（押すと表示が変わる。答えの判定には使わない）</p><p class="rule">各段の時刻の「時」を、下の並びの字にあてはめ、上の段から読む</p>${h.share(0) ? `<div class="chips">${d.ring.map((c, i) => `<span class="chip sm">${i + 1}時 ${h.esc(c)}</span>`).join('')}</div>` : h.other()}`
};
// 時計の欄：押すと、時間（+1時間・+15分）を足した時刻を表示する。もどすで最初の時刻に戻る
TOYS.jikoku_add = el => {
  const box = el.closest('[data-toybox]'); if (!box) return;
  const t = (((+box.dataset.t + +el.dataset.d) % 720) + 720) % 720;
  box.dataset.t = t; box.querySelector('.jk-now').textContent = jkText(t);
};
TOYS.jikoku_reset = el => {
  const box = el.closest('[data-toybox]'); if (!box) return;
  box.dataset.t = box.dataset.t0; box.querySelector('.jk-now').textContent = jkText(+box.dataset.t0);
};
