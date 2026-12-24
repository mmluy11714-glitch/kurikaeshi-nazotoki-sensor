// 型ごとの難しさの印 lv（1＝易しい・2＝ふつう・3＝やや難）と、画面の補助の印。
// 型のファイルに lv が書いてあればそちらを使う（extra_d など後から足す型はファイル側に書く）。どちらにも無ければ 2 として扱う
// 判断のめやす：1＝凡例や見本を見て1手で読める／2＝決まりを見つける・条件を2つ以上組み合わせる／3＝盤面の論理パズルを最後まで解く
export const LV = {
  // 試作05までの型
  shift: 1, coord: 1, anagram: 2, logic: 2, seq: 2, nuki_moji: 1, hiroi_moji: 1, skeleton: 2, word_search: 1, dir_read: 1,
  morse: 1, braille: 1, symbol_sub: 2, maze: 1, shiritori: 1, ladder: 2, swap: 2, homophone: 1, emoji_math: 1, seg7: 1,
  induction: 2, diff: 1, assoc: 1, odd_one: 2, goro: 1, opposite: 1, sakasa: 1, switch: 2, fold: 1, overlay: 1,
  clock: 1, typo: 1, bbox: 2, anaume: 1, dakuten: 1, shibori: 2, lcs: 1, kaibun: 1, romaji: 1, garake: 1,
  flick: 1, dice: 1, jikoku: 1, tenbin: 2, hitblow: 3, mojishu: 1, nankuro: 2, dotcode: 2, scale: 1, rosen: 1,
  flow: 1, fukumen: 3, nonogram: 3, kaketa: 2, yohaku: 1, kage: 1, tenkai: 2, konshoku: 2, kakusu: 1, tsuchi: 1,
  kidoku: 1, sankaku: 2, slide: 2, simon: 1, kiri: 1, scratch: 1, koma: 1, oto: 1, lr: 1, ana: 1,
  naihou: 1, overlap: 1, qwerty: 2, pipeline: 2, yoso: 1, theme: 1, onomato: 1, kigou: 1, match: 2, wordlist: 1,
  shiji: 2, zahyo: 1, shoukyo: 2, jikei: 2, uwagaki: 1, ryuyo: 2, toki: 1, gosei: 2, gyaku: 2, ketsugou: 2,
  shimei: 1, souchi: 2, shogen: 2, chousa: 2, nakigoe: 1, tezukuri: 2,
  // 追加a
  tebata: 1, binary: 1, roman: 1, colorband: 1, vigenere: 3, rail: 2, pairsub: 2, pickline: 1, strlen: 1, onmei: 1,
  element: 1, nanban: 1, knight: 2, starbattle: 3, slither: 3, hashi: 3, kakuro: 3, akari: 3, shikaku: 3,
  // 追加b
  tile: 3, ship: 3, sky: 3, mine: 2, wall: 3, abc: 3, snake: 3, mirror: 2, pipe: 2, gear: 2,
  dirlock: 2, scatter: 1, move: 1, tool: 1, stack: 1, hanoi: 2, push: 2, hidden: 1,
  // 追加c
  onaji: 1, kazoe: 1, nuriwake: 2, hanbun: 1, tooku: 1, kageblock: 2, atama: 1, tashizan: 1, katamuku: 2, furu: 1,
  doji: 1, nagaoshi: 1, nazoru: 1, setsumei: 1, yameru: 1,
  // 追加d
  roma_skel: 2, opp_pick: 1, gyaku_dentaku: 2, ten_make: 3, venn3: 2, fuse_op: 2, elevator: 1, majin: 2, anamorph: 2, parallax: 2, moire: 2, landolt: 1, shade_sort: 1, address_bar: 2, try_log: 2, copy_paste: 2, reopen: 2, grille: 2,
  // 追加h（部品の組み立て・操作：触って試す型）
  lights: 2, circuit: 2, blockfit: 2, valve: 2, vault: 2
};
// 五十音の番号や五十音表の上の移動で解く型：謎の画面に番号つきの五十音表を必ず出す（表を見て解く作り）
export const GOJUON = new Set(['shift', 'coord', 'seq', 'seg7', 'dotcode', 'ana', 'kakusu', 'match', 'colorband', 'swap', 'ryuyo', 'toki', 'gosei', 'shiji', 'vigenere', 'bbox', 'kaketa', 'pairsub']);
// 盤を塗って解く型：画面のマスを押すと塗れる（押すたびに 塗る→×→もどす）
export const PAINT = new Set(['nonogram', 'uwagaki', 'wall', 'starbattle', 'akari', 'mine', 'ship', 'snake', 'tile', 'sky', 'abc']);
// 初級向き（材料と答えがひらがなだけ）／中級に必ず混ぜる「部品の組み立て・操作」の型
export const HIRA = new Set(["hasami", "ehon", "ekesu", "bottle", "shift", "anagram", "nuki_moji", "hiroi_moji", "word_search", "dir_read", "maze", "shiritori", "ladder", "swap", "homophone", "emoji_math", "induction", "diff", "assoc", "odd_one", "opposite", "sakasa", "fold", "overlay", "typo", "bbox", "anaume", "shibori", "lcs", "kaibun", "tenbin", "hitblow", "flow", "kaketa", "yohaku", "kage", "tenkai", "slide", "simon", "kiri", "scratch", "koma", "naihou", "overlap", "theme", "shiji", "shoukyo", "ryuyo", "gosei", "gyaku", "ketsugou", "shimei", "shogen", "nakigoe", "tezukuri", "aida", "vigenere", "pairsub", "knight", "tile", "abc", "mirror", "pipe", "stack", "hanoi", "push", "hidden", "onaji", "nuriwake", "hanbun", "atama", "tashizan", "katamuku", "furu", "venn3", "anamorph", "parallax", "moire", "try_log", "copy_paste", "grille", "e_sc_aiu", "e_sc_owner", "e_sc_kind", "e_rally", "e_unchecked", "tonari", "irodai", "kagiana", "haguruma", "yajirushi", "suji", "robot", "hagurumaretsu", "paipu", "lights", "circuit", "blockfit", "valve", "vault"]);
export const PARTS = new Set(["bottle", "happa", "switch", "fold", "tenbin", "tenkai", "slide", "kiri", "match", "souchi", "hashi", "tile", "pipe", "gear", "move", "hanoi", "push", "kageblock", "katamuku", "doji", "gyaku_dentaku", "parallax", "moire", "f_turn", "kagiana", "haguruma", "robot", "kagikazu", "kaiten", "hagurumaretsu", "paipu", "lights", "circuit", "blockfit", "valve", "vault"]);
export function applyLevels(types) {
  for (const t of types) {
    if (t.lv == null) t.lv = LV[t.id] || 2;
    if (t.hira == null) t.hira = HIRA.has(t.id);
    if (t.parts == null) t.parts = PARTS.has(t.id);
    if (t.gojuon == null) t.gojuon = GOJUON.has(t.id);
    if (t.paint == null) t.paint = true; // どの謎も、盤の字やマスを押して印をつけながら考えられる（紙の代わり）
  }
  return types;
}
