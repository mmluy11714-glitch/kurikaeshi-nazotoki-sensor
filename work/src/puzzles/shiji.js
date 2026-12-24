// 指示文：最初の謎を解くと「○○を見ろ」のような指示が出る。指示に従って、下の表から答えを読む
import { okLen } from './_util.js';
import { TOYS } from '../ui/toy.js';
// 五十音の順（data/tables_kana.json の gojuon と同じ。ずらしの計算に使う）
const GOJ = 'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん';
const shiftKana = (w, n) => [...w].map(c => { const i = GOJ.indexOf(c); return i < 0 ? c : GOJ[((i + n) % 46 + 46) % 46]; }).join('');
// ＋1／−1 で、暗号と見本の右の字を、五十音で1つずつずらす（紙の代わり）。見本の右の字があの字に戻る分だけずらすと、暗号も読める
TOYS.shiji_shift = el => {
  const box = el.closest('[data-shiji]'); if (!box) return;
  const off = (+box.dataset.off || 0) + (+el.dataset.k);
  box.dataset.off = off;
  box.querySelector('[data-cipher]').textContent = shiftKana(box.dataset.c0, off);
  box.querySelector('[data-exr]').textContent = shiftKana(box.dataset.e0, off);
  box.querySelector('[data-offtxt]').textContent = (off > 0 ? '+' : '') + off;
};
const DIRS = { たて: 'いちばん左のたてを、上から下へ', よこ: 'いちばん下のよこを、左から右へ', ななめ: '左上から右下へ' };
export default {
  id: 'shiji', name: '指示文', tier: 'small', ok: okLen(3, 4),
  gen(ans, R, { K }) {
    const A = K.chars(ans), N = A.length, kind = R.pick(Object.keys(DIRS));
    const g = Array(N * N).fill(null).map(() => R.pick(K.G));
    A.forEach((c, i) => { const p = kind === 'たて' ? i * N : kind === 'よこ' ? (N - 1) * N + i : i * N + i; g[p] = c; });
    const k = R.int(1, 5); return { g, N, cipher: K.shift(kind, k), ex: ['あ', K.shift('あ', k)], kind };
  },
  solve: (d, { K }) => { const out = new Set(); for (let k = 1; k < 46; k++) { if (K.shift('あ', k) !== d.ex[1]) continue; const kind = K.shift(d.cipher, -k); if (!DIRS[kind]) continue; out.add([...Array(d.N).keys()].map(i => d.g[kind === 'たて' ? i * d.N : kind === 'よこ' ? (d.N - 1) * d.N + i : i * d.N + i]).join('')); } return [...out]; },
  hints: () => ['暗号の1字目と見本の1字目を見比べて、何字ずれているか数える。', '指示は「たて」「よこ」「ななめ」のどれか。たて＝いちばん左のたてを上から下へ、よこ＝いちばん下のよこを左から右へ、ななめ＝左上から右下へ。', '指示どおりに表を読む。'],
  view: (d, h) => `<p class="small" style="font-size:13px;margin:2px 0 4px">暗号を、見本と同じだけ五十音でずらして戻すと、表の読み方の指示になる。指示どおりに表を読む。</p><div class="memo" data-shiji data-off="0" data-c0="${h.esc(d.cipher)}" data-e0="${h.esc(d.ex[1])}">見本：${h.esc(d.ex[0])}→<span data-exr>${h.esc(d.ex[1])}</span>　暗号：<b data-cipher>${h.esc(d.cipher)}</b>
      <div class="row" style="gap:6px;margin-top:4px"><button type="button" data-toy="shiji_shift" data-k="-1" style="min-width:44px;min-height:44px">−1</button><button type="button" data-toy="shiji_shift" data-k="1" style="min-width:44px;min-height:44px">＋1</button><span class="small" style="font-size:13px">ずらし量 <b data-offtxt>0</b>（押すと、見本と暗号が一緒にずれる）</span></div></div><div class="kgrid" style="--w:${d.N}">${d.g.map(c => `<span>${h.esc(c)}</span>`).join('')}</div>`
};
