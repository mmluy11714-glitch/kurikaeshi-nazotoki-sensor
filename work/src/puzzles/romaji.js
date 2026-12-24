// ローマ字：表を見ながら、ローマ字をかなに戻す（表は画面に出す）
const C = { あ: '', か: 'k', さ: 's', た: 't', な: 'n', は: 'h', ま: 'm', や: 'y', ら: 'r', わ: 'w' };
const SP = { し: 'shi', ち: 'chi', つ: 'tsu', ふ: 'fu', を: 'wo', ん: 'n' };
const VW = ['a', 'i', 'u', 'e', 'o'];
const RW = [['あいうえお', ''], ['かきくけこ', 'k'], ['さしすせそ', 's'], ['たちつてと', 't'], ['なにぬねの', 'n'], ['はひふへほ', 'h'], ['まみむめも', 'm'], ['らりるれろ', 'r']];
const ro = c => { if (SP[c]) return SP[c]; if ('やゆよ'.includes(c)) return 'y' + { や: 'a', ゆ: 'u', よ: 'o' }[c]; if (c === 'わ') return 'wa'; const r = RW.find(([cs]) => cs.includes(c)); return r ? r[1] + VW[r[0].indexOf(c)] : '?'; };
export default {
  id: 'romaji', name: 'ローマ字', tier: 'small',
  ok: () => true,
  gen(ans, R, { K }) { return { ro: K.chars(ans).map(c => ro(c, K)) }; },
  solve(d, { K }) { const m = {}; K.G.forEach(c => { m[ro(c, K)] = m[ro(c, K)] || c; }); return [d.ro.map(x => m[x] || '?').join('')]; },
  hints: () => ['点で区切られた1つずつが、かな1文字。', '下の表で、子音（行）と母音（段）を組み合わせる。', 'しはshi、ちはchi、つはtsu、ふはfu、んはn。'],
  view: (d, h) => `<div class="tiles">${d.ro.map(x => `<span class="tile wide">${h.esc(x)}</span>`).join('')}</div>
    <div class="cap">ローマ字を表でかなに直し、ひらがなで答える。</div>
    ${h.share(0) ? `<table class="keytab"><tr><th></th>${VW.map(v => `<th>${v}</th>`).join('')}</tr>${Object.entries(C).map(([r, c]) => `<tr><th>${c || '−'}</th>${VW.map(v => `<td>${r === 'あ' ? 'あいうえお'['aiueo'.indexOf(v)] : ''}</td>`).join('')}</tr>`).join('')}</table><p class="small">行の頭：k＝か行、s＝さ行、t＝た行、n＝な行、h＝は行、m＝ま行、y＝や行、r＝ら行、w＝わ行</p>` : h.other()}`
};
