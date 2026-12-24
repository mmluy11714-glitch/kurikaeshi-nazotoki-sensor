// 上書き：字の盤に、指示の形で色を塗っていく。最後まで塗られずに残った字を左上から読む
import { okLen } from './_util.js';
const S = 4;
const SH = { row: (k) => [...Array(S).keys()].map(c => k * S + c), col: (k) => [...Array(S).keys()].map(r => r * S + k) };
export default {
  id: 'uwagaki', name: '上書き', tier: 'small', ok: okLen(3, 5),
  gen(ans, R, { K }) {
    for (let t = 0; t < 60; t++) {
      const ops = [...Array(R.int(3, 5))].map(() => [R.pick(['row', 'col']), R.int(0, S - 1)]);
      const painted = new Set(ops.flatMap(([k, i]) => SH[k](i))); const free = [...Array(S * S).keys()].filter(p => !painted.has(p));
      if (free.length !== K.chars(ans).length) continue;
      if (new Set(free.map(p => Math.floor(p / S))).size === 1) continue; // 1行にまとまると見たままになる
      const g = Array(S * S).fill(null).map(() => R.pick(K.G)); free.forEach((p, i) => { g[p] = K.chars(ans)[i]; });
      return { g, ops };
    }
    return null;
  },
  solve: d => { const painted = new Set(d.ops.flatMap(([k, i]) => SH[k](i))); return [d.g.filter((c, p) => !painted.has(p)).join('')]; },
  hints: () => ['「上から2段目」は上から2番目のよこ1本を全部塗る、「左から3つ目のたて」は左から3番目のたて1本を全部塗る。', '全部の指示で塗ったあと、塗られずに残ったマスを見る。', '残ったマスの字を、上の段から、左から右へ読む。'],
  view: (d, h) => `<div class="kgrid" style="--w:${S}">${d.g.map(c => `<span>${h.esc(c)}</span>`).join('')}</div><div class="chips">${d.ops.map(([k, i], j) => h.share(j) ? `<span class="chip sm">${k === 'row' ? `上から${i + 1}段目` : `左から${i + 1}つ目のたて`}を塗る</span>` : '').join('')}</div><div class="cap">指示どおりに塗ったあと、塗られずに残った字を、上の段から順に読む。</div>`
};
