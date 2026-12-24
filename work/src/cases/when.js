// 話ごとの、時間と季節（導入の文に合わせる）。背景の絵が、話の時間とずれないようにするための表。
// 書かない話は、その舞台のふだんの時間（scenes.js の NATIVE）のまま。もとの話は base。
// 値：night 夜／evening 夕方／day 昼／morning 朝。うしろに季節（.winter など）を付けられる
export const WHEN = {
  atelier: { vane: 'night', light: 'evening' },
  cafe: { sign: 'night' },
  library: { airing: 'day', fox: 'morning' },
  lighthouse: { base: 'night', white: 'night' },
  mansion: { flower: 'night', comet: 'night', lullaby: 'night' },
  onsen: { yuzu: 'night.winter' },
  park: { gate: 'night.winter' },
  school: { meteor: 'night', piano: 'night' },
  ship: { base: 'night', dish: 'night', star: 'night', whistle: 'night' },
  shotengai: { clock: 'evening' },
  station: { hat: 'evening', ramune: 'night', board: 'night', firefly: 'night' },
  study: { carving: 'evening.winter' }
};
export const whenOfTale = C => ((WHEN[C.id] || {})[C.tale || 'base']) || '';
