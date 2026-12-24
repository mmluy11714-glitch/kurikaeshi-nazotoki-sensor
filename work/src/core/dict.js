// 辞書をまとめて使いやすくする
// list＝答えに使う語（opts.k が無ければ level 2 の語は外す。JMdict に無かった語＝nojm は答えにしない）。has/anaCount/tag/full は全部の語で調べる（別解の見落としを防ぐ）
export function makeDict(list, K, opts = {}, extra = {}) {
  const full = list.filter(e => K.ok(e.kana));
  const words = full.filter(e => !e.nojm && (opts.k || (e.level || 1) === 1));
  const byAna = new Map();
  full.forEach(e => { const k = K.sortKey(e.kana); byAna.set(k, (byAna.get(k) || 0) + 1); });
  const set = new Set(full.map(e => e.kana));
  const tag = new Map(full.map(e => [e.kana, e.tags[0]]));
  const emoji = new Map(full.filter(e => e.emoji).map(e => [e.kana, e.emoji]));
  const pal = new Set(full.map(e => e.kana).filter(w => w.length > 1 && [...w].reverse().join('') === w));
  // 絵文字→読み（新しい絵文字は端末で出ないことがあるので外す）
  const emojiList = (extra.emoji || []).filter(e => !e.new_emoji);
  return { list: words, full, set, tag, emoji, emojiList, pal, anaCount: w => byAna.get(K.sortKey(w)) || 0, has: w => set.has(w), extra };
}
