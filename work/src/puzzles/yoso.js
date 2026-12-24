// 数の仲間（知識を使う謎）：数を見て、決まった集まりを思い出す。集まりの何番目かの字を読む
const SETS = [{ n: 7, name: '曜日', list: ['にち', 'げつ', 'か', 'すい', 'もく', 'きん', 'ど'] }, { n: 12, name: '十二支', list: ['ね', 'うし', 'とら', 'う', 'たつ', 'み', 'うま', 'ひつじ', 'さる', 'とり', 'いぬ', 'い'] }, { n: 4, name: '季節', list: ['はる', 'なつ', 'あき', 'ふゆ'] }];
export default {
  id: 'yoso', name: '数の仲間', tier: 'small', knowledge: true,
  ok: (w, { K }) => K.chars(w).every(c => SETS.some(s => s.list.some(x => x[0] === c))) && K.chars(w).length <= 5,
  gen(ans, R, { K }) { return { rows: K.chars(ans).map(c => { const s = R.pick(SETS.filter(s => s.list.some(x => x[0] === c))); const i = s.list.findIndex(x => x[0] === c); return [s.n, i + 1]; }) }; },
  solve: (d, { K }) => { const out = []; for (const [n, i] of d.rows) { const s = SETS.find(x => x.n === n); const w = s.list[i - 1]; if (!w || !K.ok(w[0])) return []; out.push(w[0]); } return [out.join('')]; },
  hints: () => ['左の数は、ある決まった集まりの数。7なら1週間。', '7＝曜日（日曜から）、12＝十二支（ねから）、4＝季節（春から）。', '右の数番目の名前の、最初の字を読む。'],
  view: (d, h) => `<p class="rule">各行の「番目」の名前の最初の字を、上から順に読む。<br><span class="small">${[...new Set(d.rows.map(r => r[0]))].map(n => ({ 7: '7＝曜日（日曜から）', 12: '12＝十二支（ねから）', 4: '4＝季節（春から）' })[n]).join('　')}</span></p><div class="pairs">${d.rows.map(([n, i]) => `<div>${n} の ${i}番目</div>`).join('')}</div>`
};
