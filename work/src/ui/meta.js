// 周回の謎：真の結末にたどり着くたびに文字を1つもらい、集まった文字を並べ替えて解く（この端末の中だけに保存。消してもゲームは遊べる）
import { createRng } from '../core/prng.js';
import { normalize } from '../core/kana.js';
const KEY = 'nazo.v5.meta';
export function makeMeta(store, ctx) {
  const { K, dict } = ctx;
  const cands = dict.list.filter(e => e.len === 5 && dict.anaCount(e.kana) === 1 && new Set(K.chars(e.kana)).size >= 4 && dict.tag.get(e.kana));
  function fresh(round) {
    const R = createRng('meta:' + round);
    const w = R.pick(cands).kana;
    return { round, word: w, order: R.shuffle([...K.chars(w).keys()]), got: 0, seeds: [], solved: 0 };
  }
  const get = () => { const m = store.get(KEY, null); return m && m.word ? m : fresh(1); };
  const put = m => store.set(KEY, m);
  return {
    state: get,
    letters(m = get()) { const a = K.chars(m.word); return m.order.slice(0, m.got).map(i => a[i]); },
    // 同じ種で何度クリアしても1文字まで
    award(seed) { const m = get(); if (m.seeds.includes(seed) || m.got >= K.chars(m.word).length) return null; m.got++; m.seeds.push(seed); put(m); return this.letters(m)[m.got - 1]; },
    tag(m = get()) { return dict.tag.get(m.word); },
    len(m = get()) { return K.chars(m.word).length; },
    canTry(m = get()) { return m.got >= K.chars(m.word).length - 1; },
    tryAnswer(v) { const m = get(); if (normalize(v) !== m.word) return false; const n = fresh(m.round + 1); n.solved = (m.solved || 0) + 1; put(n); return true; }
  };
}
