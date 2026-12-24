// コマ送り：字が次々に入れかわる。一瞬だけ赤く出る字を、出た順に読む（「止める」で止められる）
import { okLen } from './_util.js';
import { TOYS } from '../ui/toy.js';
export default {
  id: 'koma', name: 'コマ送り', tier: 'small', ok: okLen(3, 5),
  gen(ans, R, { K }) {
    for (let t = 0; t < 40; t++) {
      const s = K.chars(ans).map(c => ({ c, red: true })); for (let k = 0; k < R.int(5, 8); k++) s.splice(R.int(0, s.length), 0, { c: R.pick(K.G), red: false });
      if (!s.map(x => x.c).join('').includes(ans)) return { s };
    }
    return null;
  },
  solve: d => [d.s.filter(x => x.red).map(x => x.c).join('')],
  hints: () => ['字が1つずつ入れかわって出てくる。「止める」で止めて、1コマずつ見られる。', '赤い字だけを使う。', '赤い字を、出てきた順に読む。'],
  view: (d, h) => `<p class="small" style="font-size:13px;margin:2px 0 4px">赤く出た字を、出てきた順に読む。「次のコマ」で1コマずつ送って見られる。</p><label class="chk koma-ctl"><input type="checkbox" class="koma-stop"> 止めて全部のコマを見る</label><div class="koma" style="--n:${d.s.length}">${d.s.map((x, i) => `<span class="${x.red ? 'red' : ''}" style="--i:${i}">${h.esc(x.c)}</span>`).join('')}</div>`
    + `<div data-toybox data-cur="-1" style="margin:6px 0"><div class="ks-view" aria-live="polite" style="min-height:56px;line-height:56px;text-align:center;font-size:36px;font-weight:700;border:1.5px dashed var(--line,#888);border-radius:8px">　</div>`
    + `<div style="display:flex;gap:8px;justify-content:center;margin-top:6px"><button type="button" data-toy="koma_step" data-d="-1" style="min-width:110px;min-height:44px;border:1.5px solid var(--ink);border-radius:8px;background:var(--box);font:inherit;cursor:pointer;color:inherit">◀ 前のコマ</button><button type="button" data-toy="koma_step" data-d="1" style="min-width:110px;min-height:44px;border:1.5px solid var(--ink);border-radius:8px;background:var(--box);font:inherit;cursor:pointer;color:inherit">次のコマ ▶</button></div>`
    + d.s.map((x, i) => `<span data-f="${i}" data-c="${h.esc(x.c)}" data-r="${x.red ? 1 : 0}" hidden></span>`).join('') + `</div>`
};
// コマを1つ前後に送る。表示するのは、そのコマの字（赤いコマは赤で出す）。判定には使わない
TOYS.koma_step = el => {
  const box = el.closest('[data-toybox]'); if (!box) return;
  const fr = [...box.querySelectorAll('[data-f]')], out = box.querySelector('.ks-view');
  const cur = Math.max(-1, Math.min(fr.length - 1, +box.dataset.cur + +el.dataset.d));
  box.dataset.cur = cur;
  if (cur < 0) { out.textContent = '　'; out.style.color = ''; return; }
  out.textContent = fr[cur].dataset.c; out.style.color = fr[cur].dataset.r === '1' ? '#c33' : '';
};
