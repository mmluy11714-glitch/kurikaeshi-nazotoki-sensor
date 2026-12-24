// 影：絵の影を見て、何の影かを当てる。名前の最初の字を、順に読む
import { okLen } from './_util.js';
const names = dict => { const by = {}; (dict.emojiList || []).forEach(e => (e.yomi || []).forEach(y => { (by[e.emoji] = by[e.emoji] || new Set()).add(y); })); return by; };
export default {
  id: 'kage', name: '影', tier: 'small',
  ok: (w, ctx) => okLen(3, 5)(w, ctx),
  gen(ans, R, { K, dict }) {
    const list = (dict.emojiList || []).filter(e => e.emoji && (e.yomi || []).length && e.yomi.every(y => [...y][0] === [...e.yomi[0]][0]) && K.G.includes([...e.yomi[0]][0]));
    const seen = new Set(), pick = [];
    for (const c of K.chars(ans)) { const e = R.shuffle(list.filter(e => K.chars(e.yomi[0])[0] === c && !seen.has(e.emoji)))[0]; if (!e) return null; seen.add(e.emoji); pick.push(e); }
    const d = { em: pick.map(e => e.emoji), y: pick.map(e => e.yomi[0]) };
    return d;
  },
  solve: d => [d.y.map(y => [...y][0]).join('')],
  hints: d => ['黒い影は、よく見る物の形。', '影が何かが分かったら、その名前の最初の字を使う。', `1つめは「${d.y[0]}」。`],
  view: (d, h) => `<p class="small" style="font-size:13px;margin:2px 0 4px">黒い影が何かを当て、その名前の最初の字を、左から順に読む。</p><div class="emorow kage">${d.em.map((e, i) => h.share(i) ? `<span class="big-emoji sil">${e}</span>` : '<span class="small">（ほかの人）</span>').join('')}</div>`
};
