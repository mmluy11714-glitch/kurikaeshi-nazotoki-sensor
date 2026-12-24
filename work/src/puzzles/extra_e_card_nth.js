// 絵札の○字め：札の絵の名前を考え、指定の位置の字を拾う（頭・末尾・うしろから）
import { pool, poolChars, wrap, rule, len } from './extra_e_util.js';
export default {
  id: 'e_card_nth', name: '絵札の○字め', tier: 'small', lv: 1,
  ok: (w, ctx) => { const A = ctx.K.chars(w); if (A.length < 2 || A.length > 4) return false; const s = poolChars(ctx); return A.every(c => s.has(c)); },
  gen(ans, R, ctx) {
    const A = ctx.K.chars(ans), P = pool(ctx), used = new Set(), cards = [];
    for (const c of A) {
      const cand = R.shuffle(P.filter(p => !used.has(p.e) && [...p.n].includes(c))); if (!cand.length) return null;
      const p = cand[0]; used.add(p.e);
      const cs = [...p.n], js = cs.map((x, j) => x === c ? j : -1).filter(j => j >= 0), j = R.pick(js);
      const back = R.int(0, 1) === 1;
      cards.push({ e: p.e, n: p.n, k: back ? 'b' : 'f', i: back ? cs.length - j : j + 1 });
    }
    return { cards };
  },
  solve(d) {
    const out = d.cards.map(x => { const cs = [...x.n]; return x.k === 'b' ? cs[cs.length - x.i] : cs[x.i - 1]; });
    return out.every(Boolean) ? [out.join('')] : [];
  },
  hints: (d, ans) => ['札の絵の名前をひらがなで考える。札の下の指定が、拾う位置。', '「うしろから1字め」は最後の字、「うしろから2字め」は最後から2つめ。', `最初の札の字は「${[...ans][0]}」。`],
  view: (d, h) => wrap(`<div style="display:flex;gap:6px;justify-content:center;margin:6px 0">${d.cards.map(x => `<div style="width:74px;height:100px;border:2px solid var(--line,#999);border-radius:10px;background:var(--box,#fff);display:flex;flex-direction:column;align-items:center;justify-content:space-around;padding:6px 0;box-sizing:border-box"><span style="font-size:36px;line-height:42px">${h.esc(x.e)}</span><span style="font-size:13px;text-align:center;line-height:1.3">${x.k === 'b' ? `うしろから<br><b>${x.i}字め</b>` : `<b>${x.i}字め</b>`}</span></div>`).join('')}</div>` + rule('絵の名前を考えて、札の指定の字を、左の札から順につなぐ'))
};
