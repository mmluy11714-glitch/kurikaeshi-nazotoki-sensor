// 舞台ごとの「ここにある物」。素材シート（assets/art/items/sNN.webp、4列×4行）の「シート:マス」で指す。
// 1舞台につき「同じ種類」の物だけを並べる（ちぐはぐに見えないように）
const P = {
  school: ['9:0', '9:1', '9:2', '9:10', '9:12'],            // 文房具
  station: ['8:0', '8:1', '8:7', '8:9', '8:10'],            // 乗り物
  cafe: ['2:0', '2:1', '2:2', '2:3', '2:15'],               // びん
  onsen: ['2:15', '2:2', '2:0', '2:1', '2:3'],              // びん（牛乳びんなど）
  lighthouse: ['24:1', '24:4', '24:7', '24:9', '24:12'],    // 航海の道具
  ship: ['24:0', '24:5', '24:6', '24:10', '24:15'],         // 船の物
  aquarium: ['6:8', '6:10', '6:13', '6:14', '6:15'],        // 水辺の生きもの
  space: ['19:0', '19:1', '19:3', '19:8', '19:9'],          // 天文の物
  park: ['13:0', '13:1', '13:2', '13:3', '13:13'],          // 植物
  mansion: ['27:1', '27:2', '27:3', '27:5', '27:6'],        // 家具
  study: ['26:0', '26:2', '26:6', '26:7', '26:11'],         // 古い道具
  atelier: ['18:4', '18:5', '18:6', '18:7', '18:15'],       // 裁縫の物
  library: ['9:7', '9:8', '9:11', '26:12', '24:11'],        // 本
  museum: ['15:0', '15:1', '15:2', '15:3', '15:5'],         // 宝石
  shotengai: ['4:12', '4:14', '4:3', '4:8', '4:11']         // 食べ物
};
export const KIND = {"school": "文房具", "station": "乗り物のおもちゃ", "cafe": "びん", "onsen": "びん", "lighthouse": "航海の道具", "ship": "船の道具", "aquarium": "生きもの", "space": "天文の道具", "park": "植物", "mansion": "家具", "study": "古い道具", "atelier": "裁縫の道具", "library": "本", "museum": "宝石", "shotengai": "食べ物"};
export const kindOf = stageId => KIND[String(stageId || '').split('_')[0]] || 'もの';
export const itemPool = stageId => P[String(stageId || '').split('_')[0]] || null;
// 素材1点を表示する要素（スプライトの1マスを切り出す）
export const itemEl = (ref, cls = '') => {
  const [s, i] = ref.split(':').map(Number), r = Math.floor(i / 4), c = i % 4;
  return `<i class="it ${cls}" style="background-image:url(assets/art/items/s${String(s).padStart(2, '0')}.webp);background-position:${c * 100 / 3}% ${r * 100 / 3}%"></i>`;
};
export const pickItems = (stageId, seedStr, n) => {
  const pool = itemPool(stageId); if (!pool || pool.length < n) return null;
  let h = 7; for (const ch of String(seedStr)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const a = pool.slice(); const out = [];
  while (out.length < n) { h = (h * 1103515245 + 12345) >>> 0; out.push(a.splice(h % a.length, 1)[0]); }
  return out;
};
