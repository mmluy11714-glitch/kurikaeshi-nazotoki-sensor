// キーボード：謎の画面にキー配列（英字と、かな入力の刻印）を描く。2通り
//  kana＝並んだキーを「かな入力」で打ったときの字（キーの大きな字）を読む／shift＝英字が1つ右のキーで打たれている。1つ左に戻してローマ字として読む
import { okLen } from './_util.js';
import { KANA_KEYS, KANA_OF, keyboardHtml } from '../ui/ref.js';
const ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
const R1 = c => { for (const r of ROWS) { const i = r.indexOf(c); if (i >= 0) return r[i + 1] || null; } return null; };
const L1 = c => { for (const r of ROWS) { const i = r.indexOf(c); if (i > 0) return r[i - 1]; } return '?'; };
const C = { あ: '', か: 'k', さ: 's', た: 't', な: 'n', は: 'h', ま: 'm', や: 'y', ら: 'r', わ: 'w' }, SP = { し: 'shi', ち: 'chi', つ: 'tsu', ふ: 'fu', を: 'wo', ん: 'nn' }, VW = 'aiueo';
const RW = [['あいうえお', ''], ['かきくけこ', 'k'], ['さしすせそ', 's'], ['たちつてと', 't'], ['なにぬねの', 'n'], ['はひふへほ', 'h'], ['まみむめも', 'm'], ['らりるれろ', 'r']];
const ro = c => { if (SP[c]) return SP[c]; if ('やゆよ'.includes(c)) return 'y' + { や: 'a', ゆ: 'u', よ: 'o' }[c]; if (c === 'わ') return 'wa'; const r = RW.find(([cs]) => cs.includes(c)); return r ? r[1] + VW[r[0].indexOf(c)] : '?'; };
const KEY_OF = Object.fromEntries(KANA_KEYS.flat().map(([e, k]) => [k, e]));
export default {
  id: 'qwerty', name: 'キーボード', tier: 'small', ok: okLen(2, 4),
  gen(ans, R, { K }) {
    const A = K.chars(ans);
    const canKana = A.every(c => KEY_OF[c]), canShift = A.length >= 3 && A.every(c => [...ro(c, K)].every(R1));
    const mode = canKana && (!canShift || R() < 0.6) ? 'kana' : canShift ? 'shift' : null;
    if (mode === 'kana') return { mode, keys: A.map(c => KEY_OF[c]) };
    if (mode === 'shift') return { mode, parts: A.map(c => [...ro(c, K)].map(R1).join('')) };
    return null;
  },
  solve(d, { K }) {
    if (d.mode === 'kana') return [d.keys.map(e => KANA_OF[e] || '?').join('')];
    const m = {}; K.G.forEach(c => { m[ro(c, K)] = m[ro(c, K)] || c; });
    return [d.parts.map(p => m[[...p].map(L1).join('')] || '?').join('')];
  },
  hints: d => d.mode === 'kana'
    ? ['並んでいるのは、キーボードのキーの名前。', '下のキーボードで、そのキーを探す。キーには、かな入力の字（大きな字）も書いてある。', 'キーの大きな字を、左から順に読む。']
    : ['英字がならんでいるが、ローマ字としては読めない。キーボードの図で、字の位置を見よう。', '打つキーが1つ右にずれている。1つ左のキーに戻す。', '戻した英字を、区切りごとにローマ字としてかなにする（んはnn）。'],
  view: (d, h) => `<div class="tiles">${(d.mode === 'kana' ? d.keys.map(e => e.toUpperCase()) : d.parts).map(p => `<span class="tile wide">${h.esc(p)}</span>`).join('')}</div>${h.share(0) ? keyboardHtml(h.esc, { letters: d.mode !== 'kana' || d.keys.every(e => !/[0-9^-]/.test(e)) }) : h.other()}${d.mode === 'kana' ? '<p class="rule">かな入力で打つと？</p>' : ''}`
};
