// 音の高さ：鳴る音の高さを、鍵盤の字にあてはめる（「鳴らす」で何度でも聞ける。楽譜でも読める）
// 音と楽譜は同じ表から作る：番号 0〜7 ＝ ド(C4)・レ・ミ・ファ・ソ・ラ・シ・高いド(C5)。鳴らす音は app の playTones（MIDI 60,62,64,65,67,69,71,72）
// 楽譜はト音記号の五線：下の線＝ミ(E4)、ドは下の短い線（加線）の上、高いドは上から2つめのすき間。音符を押すとその音が鳴る
import { okLen } from './_util.js';
export const NOTE = ['ド', 'レ', 'ミ', 'ファ', 'ソ', 'ラ', 'シ', '高いド'];
const LINE_Y = [20, 30, 40, 50, 60]; // 上から ファ(F5)・レ(D5)・シ(B4)・ソ(G4)・ミ(E4) の線
export const noteY = s => 60 - (s - 2) * 5; // ミ(E4)=60 から、1音上がるごとに半間（5）上へ
export function staffSvg(seq, labels) {
  const W = 24 + seq.length * 34;
  const parts = LINE_Y.map(y => `<line x1="4" x2="${W - 4}" y1="${y}" y2="${y}" stroke="currentColor" stroke-width="1"/>`);
  seq.forEach((s, j) => {
    const x = 26 + j * 34, y = noteY(s);
    const ledger = s === 0 ? `<line x1="${x - 11}" x2="${x + 11}" y1="70" y2="70" stroke="currentColor" stroke-width="1.2"/>` : '';
    const up = s < 6; // 真ん中の線より下は棒を上に
    const stem = up ? `<line x1="${x + 6}" x2="${x + 6}" y1="${y}" y2="${y - 28}" stroke="currentColor" stroke-width="1.4"/>` : `<line x1="${x - 6}" x2="${x - 6}" y1="${y}" y2="${y + 28}" stroke="currentColor" stroke-width="1.4"/>`;
    const lab = labels ? `<text x="${x}" y="98" font-size="10" text-anchor="middle" fill="currentColor">${NOTE[s]}</text>` : '';
    parts.push(`<g class="snote" data-tones="${s}" data-s="${s}" role="button" aria-label="${NOTE[s]}">${ledger}<ellipse cx="${x}" cy="${y}" rx="6.5" ry="4.6" transform="rotate(-20 ${x} ${y})" fill="currentColor"/>${stem}${lab}<rect x="${x - 14}" y="8" width="28" height="80" fill="transparent"/></g>`);
  });
  return `<svg class="staffsvg" viewBox="0 0 ${W} ${labels ? 104 : 90}" width="${W}" role="img" aria-label="楽譜">${parts.join('')}</svg>`;
}
export default {
  id: 'oto', name: '音の高さ', tier: 'small', ok: (w, ctx) => okLen(3, 5)(w, ctx) && new Set(ctx.K.chars(w)).size <= 8,
  gen(ans, R, { K }) { const A = K.chars(ans), set = [...new Set(A)]; const keys = R.shuffle(set.concat(R.shuffle(K.G.filter(c => !set.includes(c))).slice(0, 8 - set.length))); return { keys, seq: A.map(c => keys.indexOf(c)) }; },
  solve: d => [d.seq.map(i => d.keys[i]).join('')],
  hints: () => ['「鳴らす」を押すと、音が順番に鳴る。鍵盤や音符を押すと、その音だけ鳴る。', '鳴った音の高さを、下の鍵盤（ドからドまで）に当てはめる。楽譜を見ても同じ。', '鍵盤の字を、鳴った順に読む。'],
  view: (d, h) => `<p class="small center" style="font-size:13px">「鳴らす」で鳴る音の高さを、鍵盤の字に当てはめ、鳴った順に字を読む。</p><button data-tones="${d.seq.join(',')}">♪ 鳴らす</button>${h.share(0) ? `<div class="kbd">${d.keys.map((c, i) => `<span data-tones="${i}" role="button"><small>${NOTE[i]}</small>${h.esc(c)}</span>`).join('')}</div>` : h.other()}<details class="folded"><summary>楽譜を見る</summary>${staffSvg(d.seq, false)}<p class="small center soft">ド〜高いドの位置</p>${staffSvg([0, 1, 2, 3, 4, 5, 6, 7], true)}</details>`
};
