// いつでも答えられる欄の判定。どの答えも同じ「2回押して決める」を通ってからここに来る
// 隠し謎のある回では、隠し謎の答えだけが真のクリア。隠し謎のない回は大謎の答えでクリア
import { normalize, plain } from './kana.js';
// 隠し謎に気づかず、表の答え（いちばん上の段では、もう一段手前の答えも）を入れると、扉は開くが偽りの結末（FALSE_END）。解き直しができる
// 本編の3段目までは、箱と扉が分かれた普通の謎なので、表の答えは「不正解」だけ（NOT_YET）
export function judgeFinal(g, input) {
  const v = g.case ? plain(normalize(input)) : normalize(input);
  if (!v) return 'EMPTY';
  if (g.inner && v === g.inner.U) return 'TRUE_CLEAR';
  if (v === g.T) return g.inner ? 'FALSE_END' : 'TRUE_CLEAR';
  if (g.hidden && v === g.B) return g.case && g.lv < 4 ? 'NOT_YET' : 'FALSE_END';
  if (g.puzzles.some(p => p.tier !== 'big' && (p.answer === v || (g.case && plain(p.answer) === v)))) return 'SUB_HINT';
  return 'WRONG';
}
