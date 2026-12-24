import { SENSES } from './data.js';
// URL の約束：?seed=文字列&mode=solo|race|coop&n=1..4&p=1..n&d=intro|easy|normal|hard|master（なしは normal）&k=1（知識を使う謎も出す）&f=explore|room|page|mix（構成。なしはおまかせ＝物語の回。mix は、物語とつながらない寄せ集めの謎の回）&debug=1（確かめ用）
export function parseParams(search) {
  const q = new URLSearchParams(search || '');
  const mode = ['solo', 'race', 'coop'].includes(q.get('mode')) ? q.get('mode') : 'solo';
  let n = parseInt(q.get('n'), 10); if (!(n >= 1 && n <= 4)) n = mode === 'solo' ? 1 : 2;
  let p = parseInt(q.get('p'), 10); if (!(p >= 1 && p <= n)) p = 1;
  const d = ['intro', 'easy', 'hard', 'master'].includes(q.get('d')) ? q.get('d') : 'normal';
  const seed = (q.get('seed') || '').trim().slice(0, 40);
  const k = q.get('k') === '1';
  const f = ['explore', 'room', 'page', 'mix'].includes(q.get('f')) ? q.get('f') : '';
  const st = /^[a-z0-9_]{1,24}$/.test(q.get('st') || '') ? q.get('st') : ''; // 舞台の指定（stages.json の id）
  // e=phone,pc,ear（遊ぶ環境。複数台で遊ぶときは全員で同じ値にして、同じ謎にそろえる）
  const ev = (q.get('e') || '').split(',');
  const env = { device: ev.includes('phone') ? 'phone' : ev.includes('pc') ? 'pc' : '', earphone: ev.includes('ear'), sense: ev.includes('cam') ? SENSES : [...SENSES].filter(c => (ev.find(x => /^s_/.test(x)) || '').slice(2).includes(c)).join('') };
  const plan = parsePlan(q.get('plan'));
  return { seed: seed || (plan && plan.seed) || '', mode, n, p, d: plan && plan.d && !q.get('d') ? plan.d : d, k, f: plan && plan.f && !q.get('f') ? plan.f : f, st: plan && plan.st && !q.get('st') ? plan.st : st, env, plan, debug: q.get('debug') === '1' };
}
// 指定（plan）：AIや人が「舞台・謎の型・答え・隠し謎・文章」を選んで渡す。?plan=JSON（URLエンコード）または URL安全なbase64。
// 例 {"st":"lighthouse","d":"hard","T":"ほうそう","H":"HN","types":["morse","maze"],"intro":["灯台の鍵が消えた。"],"setups":{"morse":"波の音に、短い光が混じる。"}}
export function parsePlan(raw) {
  if (!raw) return null;
  let o = null;
  try { o = JSON.parse(raw); } catch (e) { try { const b = raw.replace(/-/g, '+').replace(/_/g, '/'); o = JSON.parse(decodeURIComponent(escape(atob(b)))); } catch (e2) { return null; } }
  if (!o || typeof o !== 'object') return null;
  const str = (v, n) => (typeof v === 'string' ? v.slice(0, n) : '');
  const p = {};
  if (/^[a-z0-9_]{1,24}$/.test(o.st || '')) p.st = o.st;
  if (['intro', 'easy', 'normal', 'hard', 'master'].includes(o.d)) p.d = o.d;
  if (['explore', 'room', 'page', 'mix'].includes(o.f)) p.f = o.f;
  if (str(o.T, 10)) p.T = str(o.T, 10);
  if (/^H[A-Z]$/.test(o.H || '')) p.H = o.H;
  if (Array.isArray(o.types)) p.types = o.types.filter(t => typeof t === 'string' && /^[a-z0-9_]{1,24}$/.test(t)).slice(0, 12);
  if (Array.isArray(o.prefer)) p.prefer = o.prefer.filter(t => typeof t === 'string').slice(0, 6).map(t => t.slice(0, 12));
  if (Array.isArray(o.intro)) p.intro = o.intro.map(t => str(t, 140)).filter(Boolean).slice(0, 4);
  if (str(o.title, 30)) p.title = str(o.title, 30);
  if (o.setups && typeof o.setups === 'object') { p.setups = {}; Object.keys(o.setups).slice(0, 60).forEach(k => { const t = str(o.setups[k], 80); if (t && /^[a-z0-9_]{1,24}$/.test(k)) p.setups[k] = t; }); }
  if (str(o.seed, 40)) p.seed = str(o.seed, 40);
  return p;
}
export function buildQuery(o) {
  const q = new URLSearchParams();
  q.set('seed', o.seed); if (o.mode && o.mode !== 'solo') q.set('mode', o.mode);
  if (o.mode && o.mode !== 'solo') { q.set('n', String(o.n)); if (o.p) q.set('p', String(o.p)); }
  if (['intro', 'easy', 'hard', 'master'].includes(o.d)) q.set('d', o.d);
  if (o.k) q.set('k', '1');
  if (o.f) q.set('f', o.f);
  if (o.st) q.set('st', o.st);
  if (o.env && (o.env.device || o.env.earphone || o.env.sense)) q.set('e', [o.env.device, o.env.earphone ? 'ear' : '', o.env.sense ? 's_' + o.env.sense : ''].filter(Boolean).join(','));
  if (o.plan) q.set('plan', JSON.stringify(o.plan));
  if (o.debug) q.set('debug', '1');
  return '?' + q.toString();
}
export function newSeedString(now) {
  const d = now || new Date();
  const z = x => String(x).padStart(2, '0');
  const tail = 'ABCDEFGHJKLMNPQRSTUVWXYZ'[(d.getSeconds() * 7 + d.getMilliseconds()) % 24];
  return `${d.getFullYear()}${z(d.getMonth() + 1)}${z(d.getDate())}${z(d.getHours())}${z(d.getMinutes())}${tail}`;
}
