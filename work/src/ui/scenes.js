// 場所ごとの背景：その場所の物まで描き込んだ1枚絵（assets/art/<舞台>/sc_<場所の絵の名前>.webp、800×480）。
// ここに名前がある場所は、手前に物の絵を重ねない（部屋の中に窓や小屋が浮いて見えるのを防ぐ）。右の3分の1は人物が立つので空けて描く。
// 名前のうしろの「@」は、同じ場所の時間・季節ちがい（例：yaoya@night → sc_yaoya-night.webp）。無い時間は、色をかぶせて近づける。
const SC = {
  school: 'schoolgate@night schoolyard@night rooftop@night classroom sciencelab musicroom library gym staffroom nurse shoebox classroom@night sciencelab@night musicroom@night library@night gym@night staffroom@night nurse@night shoebox@night',
  cafe: 'counterseat windowseat recordplayer kitchen menuboard bigplant showcase wallclock magazines umbrellastand',
  study: 'door rug bookshelf desk globe fireplace sofa vanity wardrobe clock window',
  library: 'entrance entrance@day newsrack@day shelves@day counter@day readdesk@day storycorner@day bookdrop@day dictstand@day ladder@day mapshelf@day wallclock@day newsrack shelves counter readdesk storycorner bookdrop dictstand ladder mapshelf wallclock',
  mansion: 'door@night plant desk clock candle tools stove piano portrait telescope doll desk@night clock@night candle@night tools@night stove@night piano@night portrait@night telescope@night doll@night',
  museum: 'office dinosaur oldclock instrument specimen shop storage mineral gallery planet',
  ship: 'helm@night anchor@night helm lifebuoy gears dining bookshelf chandelier medkit crates telescope doors lifebuoy@night gears@night dining@night bookshelf@night chandelier@night medkit@night crates@night telescope@night doors@night',
  onsen: 'garden@night-winter annex@night-winter footbath@night-winter bath@night-winter entrance footbath annex corridor bath garden shop pingpong desk tatami kitchen',
  shotengai: 'arcade kissaten yaoya honya tofu tokeiya sento chochin jitensha sakanaya hiroba',
  space: 'quarters deck cockpit greenhouse lab airlock mess dome comms storage power',
  station: 'waitroom@night stumps@night platform path wagon crossing shop timetable watertower bridge signalhut platform@night path@night wagon@night crossing@night shop@night timetable@night watertower@night bridge@night signalhut@night',
  park: 'coaster@night-winter boat@night-winter tent@night-winter train@night-winter gate@night-winter carousel@night-winter wheel@night-winter stall@night-winter clocktower@night-winter carousel coaster wheel mirror boat ghosthouse tent stall train',
  lighthouse: 'signpost@night beach@night lighthouse fishport bakery postoffice pier belltower market diner lookout lighthouse@night fishport@night bakery@night postoffice@night pier@night belltower@night market@night diner@night lookout@night',
  aquarium: 'bigtank jellyfish penguin dolphin touchpool deepsea shop tunnel feedroom',
  atelier: 'cobweb easel paints window trunk workbench barrel hatstand bust weathervane'
};
const SETS = Object.fromEntries(Object.entries(SC).map(([k, v]) => [k, new Set(v.split(' '))]));
// 絵は、舞台と時間ごとに縦1列のシート（bgs.webp・bgs-night.webp など。tools/pack_scenes.py で作る）。その中の何番目か
const SHEET = {}; for (const [k, v] of Object.entries(SC)) for (const x of v.split(' ')) { const [n, w] = x.split('@'), g = SHEET[k + (w ? '@' + w : '')] ||= []; g.push(n); }
// 舞台のふだんの時間：描いてある絵の時間。これと同じ時間の話では、色をかぶせない
const NATIVE = { aquarium: 'night', library: 'evening', museum: 'night', onsen: 'night', park: 'night', shotengai: 'night', space: 'night', study: 'night', school: 'evening' };
// 話の時間（ST.when）か、夜の切り替え（night）を、絵の名前のうしろの「@…」と、かぶせる色（tint）に直す
export function timeOf(ST, night) {
  const [t, season] = String((night ? 'night' : ST && ST.when) || '').split('.'), nat = NATIVE[ST && ST.art && (ST.art.share || ST.id)] || 'day';
  return { t, season: season || '', tint: !t || t === nat || (nat === 'night' && t === 'evening') ? '' : ['night', 'evening'].includes(t) ? t : '' };
}
export function sceneOf(ST, ar, night) {
  const id = ST && ST.art && (ST.art.share || ST.id), s = id && ar && SETS[id]; if (!s || ST.art.images === false) return null;
  const w = timeOf(ST, night), v = [w.season && w.t + '-' + w.season, w.season, w.t, w.t === 'morning' && 'day'].filter(Boolean).find(x => s.has(ar.art + '@' + x));
  if (!v && !s.has(ar.art)) return null;
  const g = SHEET[id + (v ? '@' + v : '')]; return { src: `assets/art/${id}/bgs${v ? '-' + v : ''}.webp`, k: g.indexOf(ar.art), n: g.length, tint: v ? '' : w.tint };
}
export const sceneHtml = sc => `<span class="back scn hasimg${sc.tint ? ' t-' + sc.tint : ''}"><span class="fr"><img class="bgs" style="height:${sc.n * 100}%;top:${-sc.k * 100}%" src="${sc.src}" data-k="${sc.src}" data-ext="" alt="" decoding="sync"></span></span>`;
// 舞台の背景（地図・表紙・描き込みの無い場所）にも、話の時間の色をかぶせる
export const tinted = (ST, night, html) => { const t = night ? '' : timeOf(ST).tint; return t ? String(html).replace('class="back', `class="back t-${t}`) : html; };
