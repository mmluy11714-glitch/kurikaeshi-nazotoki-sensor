// 隠し物探し：部屋の絵の中で、輪のついた物の名前の頭文字を、左上から順に読む（知識を使う）
import { cs } from './extra_b_util.js';
import { TOYS } from '../ui/toy.js';
// 絵を押すと薄くなる（候補から外す印。紙の代わり）。もう一度押すと戻る
TOYS.hidden_dim = el => { const on = el.dataset.dim !== '1'; el.dataset.dim = on ? '1' : ''; el.style.opacity = on ? '.3' : ''; el.setAttribute('aria-pressed', on ? 'true' : 'false'); };
const heads = e => new Set((e.yomi || []).map(y => [...y][0]));
const pool = (dict, K) => (dict.emojiList || []).filter(e => (e.yomi || []).length && heads(e).size === 1 && K.ok([...heads(e)][0]));
export default {
  id: 'hidden', name: '隠し物探し', tier: 'small', knowledge: true,
  ok: (w, { K, dict }) => { const c = K.chars(w); if (c.length < 3 || c.length > 5) return false; const P = pool(dict, K); return c.every(ch => P.some(e => [...heads(e)][0] === ch)); },
  gen(ans, R, { K, dict }) {
    const A = K.chars(ans), P = pool(dict, K); const used = new Set(); const items = [];
    for (const c of A) { const e = R.pick(P.filter(x => [...heads(x)][0] === c && !used.has(x.emoji))); if (!e) return null; used.add(e.emoji); items.push({ e: e.emoji, ring: true }); }
    const nd = R.int(7, 9); for (let i = 0; i < nd; i++) { const e = R.pick(P); if (used.has(e.emoji)) { i--; continue; } used.add(e.emoji); items.push({ e: e.emoji, ring: false }); }
    const slots = R.shuffle([...Array(18).keys()]).slice(0, items.length);
    const placed = R.shuffle(items).map((it, i) => ({ ...it, row: Math.floor(slots[i] / 6), col: slots[i] % 6, dx: R.int(-3, 3), dy: R.int(-3, 3) }));
    // 輪つきの順は、位置から決まる（上の段から、左から右）。答えと合わなければ並べ直す
    const ring = placed.filter(p => p.ring).sort((a, b) => a.row - b.row || a.col - b.col);
    const want = A.join(''); const got = ring.map(p => [...heads(P.find(x => x.emoji === p.e))][0]).join('');
    if (want !== got) { const tgt = P; // 絵文字を入れ替えて、読む順に答えを合わせる
      const emo = A.map((c, i) => items[i].e); ring.forEach((p, i) => { p.e = emo[i]; }); }
    const d = { items: placed }; const s = this.solve(d, { K, dict }); return s.length === 1 && s[0] === ans ? d : null;
  },
  solve(d, { K, dict }) {
    const P = pool(dict, K); const ring = d.items.filter(p => p.ring).sort((a, b) => a.row - b.row || a.col - b.col);
    const o = ring.map(p => { const e = P.find(x => x.emoji === p.e); return e ? [...heads(e)][0] : '?'; }); return [o.join('')];
  },
  hints: () => ['絵の中の物には、名前のある絵文字が並んでいる。輪がついた物が探す物。', '輪のついた物の名前を、ひらがなで考える。', '名前の最初の1字を、上の段から、左から右の順に並べる。'],
  view: (d, h) => `<div style="font-size:12px;text-align:center;margin:4px 0">輪のついた物の名前の最初の字を、上から下・左から右の順に読む。絵を押すと薄くなる（印）。</div><div style="position:relative;width:318px;height:158px;margin:0 auto;border:1px solid var(--line,#888);border-radius:8px">${d.items.map(i => `<button type="button" data-toy="hidden_dim" aria-pressed="false" style="position:absolute;left:${i.col * 52 + 3 + i.dx}px;top:${i.row * 50 + 3 + i.dy}px;width:44px;height:44px;min-width:44px;min-height:44px;padding:0;background:none;color:inherit;font:inherit;cursor:pointer;text-align:center;font-size:26px;line-height:40px;${i.ring ? 'border:2px solid #d33;border-radius:50%;box-sizing:border-box;' : 'border:1px dashed #bbb;border-radius:8px;box-sizing:border-box;'}">${h.esc(i.e)}</button>`).join('')}</div>`
};
