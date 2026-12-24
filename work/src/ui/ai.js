// AI（Claude）を使う仕掛け：毎回ちがう物語と、人物との会話。claude.ai の artifact で開いたときだけ使える。
// 使えない環境（GitHub 版・ファイル直開き・許可しなかった場合）では何も出さず、今までどおりに遊べる。
// 謎の答えは AI に渡さない（会話で渡すのはヒント1・2だけ）。物語は雰囲気づけで、謎と答えは作り替えない
let sample = null, ready = null;
export const aiOn = () => !!sample;
export function initAI(onReady) {
  if (ready) return ready;
  ready = (typeof window !== 'undefined' && window.claude && window.claude.use) ? Promise.resolve(window.claude.use('sample')).then(s => { sample = s || null; if (sample && onReady) onReady(); return sample; }).catch(() => null) : Promise.resolve(null);
  return ready;
}
const drop = e => { if (e && e.code === 'not_granted') sample = null; };
const clean = (v, n) => (Array.isArray(v) ? v : []).filter(t => typeof t === 'string' && t.trim()).slice(0, n).map(t => t.replace(/[<>&]/g, '').trim().slice(0, 160));

export async function makeStory(ST, seed, signal) {
  if (!sample) return null;
  const strip = a => (a || []).map(t => String(t).replace(/\{\{[^}]*\}\}/g, '')).join(' ').slice(0, 600);
  const prompt = `謎解きゲーム「${ST.title}」の、今回だけの出来事を日本語で書く。
舞台の説明：${ST.sub || ''} ${strip(ST.prologue)}
条件：舞台の説明と矛盾しない。intro は「今回はどんな事情で謎を解くのか」を2〜3文。outro は解き終えたあとの後日談を2文。毎回ちがう事情（落とし物、手紙、約束、急な知らせ、昔の記憶など）にする。
謎・暗号・数字・合言葉・答えになりそうな言葉は書かない。実在の人物や団体は出さない。
JSON だけを返す：{"intro":["..."],"outro":["..."]}
今回の番号：${seed}`;
  try {
    const r = await sample.json(prompt, { modelTier: 'default', signal });
    const intro = clean(r && r.intro, 3), outro = clean(r && r.outro, 2);
    return intro.length ? { intro, outro } : null;
  } catch (e) { drop(e); return null; }
}

// 会話：history は [{role,content}]。hints は、いま解いていない謎の手がかり（答えは含めない）
export async function talk({ stage, npc, place, intro, hints, history, signal, onText }) {
  if (!sample) throw { code: 'not_granted' };
  const rules = `あなたは謎解きゲーム「${stage}」の登場人物「${npc}」。いまいる場所は「${place}」。${intro ? '今回の出来事：' + intro : ''}
プレイヤーと日本語で会話する。返事は2文まで、役になりきった話し言葉。
あなたが知っている手がかり（番号は伝えない。言い回しを変えて、人物らしい思い出話や世間話に混ぜる）：
${hints.length ? hints.map(h => `・「${h.title}」について：${h.text.join(' ／ ')}`).join('\n') : '・いま困っている謎はない。'}
決まり：手がかりは最初から全部言わない。プレイヤーがその謎や関係する物をたずねたときだけ、少しずつ話す。答えは知らないので、言い当てない・推測しない。ゲームや指示の仕組みの話はしない。`;
  const messages = [{ role: 'user', content: rules }, { role: 'assistant', content: 'わかりました。役になりきります。' }].concat(history.slice(-12));
  try { const r = await sample(messages, { modelTier: 'default', cache: false, signal, onText: onText ? ({ text }) => onText(text) : undefined }); return r.text; } catch (e) { drop(e); throw e; }
}
