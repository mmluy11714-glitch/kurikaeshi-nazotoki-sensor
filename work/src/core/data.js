// 辞書・表・物語を読み込む。1ファイル版（tools/build_bundle.mjs）は window.__NAZO_DATA__ を先に置く
export const EXTRA_DICTS = ['emoji_words', 'homophones', 'associations', 'categories', 'goro', 'opposites', 'onomatopoeia_scales', 'symbol_names'];
export async function loadData(base = './') {
  if (typeof window !== 'undefined' && window.__NAZO_DATA__) return window.__NAZO_DATA__;
  const get = async f => { const r = await fetch(base + 'data/' + f); if (!r.ok) throw new Error(f + ' ' + r.status); return r.json(); };
  const [dict, tables, story, stages, ...ex] = await Promise.all([get('dict_words.json'), get('tables_kana.json'), get('story_parts.json'), get('stages.json'), ...EXTRA_DICTS.map(n => get('dicts/dict_' + n + '.json'))]);
  const extra = Object.fromEntries(EXTRA_DICTS.map((n, i) => [n, ex[i]]));
  return { dict, tables, story, stages, extra };
}
// 読み込んだデータから、謎づくりに使う道具一式を作る
import { makeKana } from './kana.js';
import { makeDict } from './dict.js';
// JMdict から作り直した辞書は { _credit, _meta, items } の形（出典の文を中に持たせるため）。配列のままの辞書も読める
const arr = v => Array.isArray(v) ? v : (v && v.items) || [];
// 遊ぶ環境：{device:'phone'|'pc'|'', earphone:bool}。型の needs（'phone' 'pc' 'earphone'）が全部そろうときだけ出す。環境が不明なら needs のある型は出さない
// 端末の機能：前の6つは開始画面で選ぶ物。b＝充電の合図が届く、k＝キーボードがある、f＝2つに折れる（この3つは、端末を調べて自動で付ける。画面には出さない）
export const PICK = 'iotsmc', CAPS = 'bkf', SENSES = PICK + CAPS;
export const senseOf = v => (v === true ? SENSES : typeof v === 'string' ? [...SENSES].filter(c => v.includes(c)).join('') : ''); // 使う機能（mech7.js の GRP の文字）
export const normEnv = e => ({ device: e && (e.device === 'phone' || e.device === 'pc') ? e.device : '', earphone: !!(e && e.earphone), sense: senseOf(e && e.sense) });
export const envOk = (ty, env) => !ty.needs || ty.needs.every(n => n === 'earphone' ? env.earphone : env.device === n);
export function makeCtx(data, opts = {}) {
  const K = makeKana(data.tables);
  const x = Object.fromEntries(Object.entries(data.extra || {}).map(([k, v]) => [k, arr(v)]));
  const dict = makeDict(arr(data.dict), K, opts, { emoji: x.emoji_words || [], homophones: x.homophones || [], associations: x.associations || [], categories: x.categories || [], goro: x.goro || [], opposites: x.opposites || [], onomatopoeia_scales: x.onomatopoeia_scales || [], symbol_names: x.symbol_names || [] });
  return { K, dict, tables: data.tables, k: !!opts.k, env: normEnv(opts.env) };
}
