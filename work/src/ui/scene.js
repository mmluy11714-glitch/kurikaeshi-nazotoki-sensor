import { HEADS, HEAD1 } from './heads.js';
import { COMMON_FURN } from './_common_furn.js';
// 舞台の絵：背景（空・建物・室内の壁と床）と、部屋・家具・人物の絵を SVG で描く
// 出す順：画像ファイル（assets/art/<舞台id>/<ファイル名>.png|webp|svg）が置かれていればそれ → この SVG → 絵文字
// ファイル名：map（地図の背景）・bg（部屋の背景）・bg_<背景の種類>（その場所だけ違う背景）・area_<絵の名前>・furniture_<絵の名前>・npc_<絵の名前>
// 絵の名前は data/stages.json の areas[].art・furn[].art・start.npc.art と、下の PROPS のキー。一覧は assets/art/README.md
const K = '#2b2233'; // 線の色
const C = {
  wood: '#b07a48', woodD: '#7d5131', woodL: '#d9a872', red: '#cf5a42', redD: '#963a2b', gold: '#e8b84a', cream: '#f5ead0', paper: '#fbf4e4',
  green: '#5e9c5b', greenD: '#3d6f42', blue: '#4f86c0', blueL: '#a9d3ec', pink: '#e28fae', purple: '#7a5a9e', metal: '#a3adbb', metalD: '#6b7482',
  dark: '#3b3445', glass: '#d4ecf7', white: '#ffffff', brass: '#c99a3e', teal: '#3f9c9a', brick: '#a85a43', orange: '#f08a3c'
};
const r = (x, y, w, h, f, rx) => `<rect x="${x}" y="${y}" width="${w}" height="${h}"${rx ? ` rx="${rx}"` : ''} fill="${f}"/>`;
const c = (x, y, rr, f) => `<circle cx="${x}" cy="${y}" r="${rr}" fill="${f}"/>`;
const e = (x, y, rx, ry, f) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}"/>`;
const p = (d, f) => `<path d="${d}" fill="${f || 'none'}"/>`;
const ln = (d, col, w) => `<path d="${d}" fill="none" stroke="${K}" stroke-width="${w + 3}"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${w}"/>`; // ふちどりの線
const glow = (x, y, rr, col, o) => `<circle cx="${x}" cy="${y}" r="${rr}" fill="${col}" opacity="${o || 0.25}" stroke="none"/>`;
const flame = (x, y, s) => `<path d="M${x} ${y - 9 * s}q${6 * s} ${7 * s} 0 ${11 * s}q${-6 * s} ${-4 * s} 0 ${-11 * s}z" fill="${C.gold}"/><path d="M${x} ${y - 4 * s}q${2.5 * s} ${3 * s} 0 ${5 * s}q${-2.5 * s} ${-2 * s} 0 ${-5 * s}z" fill="${C.orange}" stroke="none"/>`;
function gear(cx, cy, ro, n, f) {
  const ri = ro * 0.78, pts = [];
  for (let k = 0; k < n * 4; k++) { const a = (k * Math.PI) / (n * 2), rr = (k % 4 < 2) ? ro : ri; pts.push((cx + rr * Math.cos(a)).toFixed(1) + ' ' + (cy + rr * Math.sin(a)).toFixed(1)); }
  return `<path d="M${pts.join('L')}z" fill="${f}"/>${c(cx, cy, ro * 0.32, C.dark)}`;
}
// 本の背（棚の段ごと）。種のかわりに簡単な数列で色と幅を決める
function books(x, y, w, h, s) {
  const cols = [C.red, C.blue, C.green, C.gold, C.purple, C.teal, C.redD, C.cream];
  let out = '', cx = x, k = s;
  while (cx < x + w - 4) {
    k = (k * 9301 + 49297) % 233280; const bw = 4 + (k % 5), bh = h - (k % 7);
    if (cx + bw > x + w) break;
    out += `<rect x="${cx}" y="${y + h - bh}" width="${bw}" height="${bh}" fill="${cols[k % cols.length]}" stroke-width="1"/>`;
    cx += bw + 0.6;
  }
  return out;
}
const horse = (x, y, f) => `${p(`M${x - 11} ${y + 2}q0-7 8-7h6l3-5 4 1 1 5-3 2v4q0 6-6 6h-8q-5 0-5-6z`, f)}${p(`M${x - 8} ${y + 8}v6M${x + 4} ${y + 8}v6`)}`;
const crate = (x, y, s) => `${r(x, y, s, s, C.woodL)}${p(`M${x} ${y}l${s} ${s}M${x + s * 0.5} ${y}v${s}`)}${r(x, y, s, s, 'none')}`;

// 部屋・家具・人物の絵（すべて 100×100）
const PROPS = {
  gate: () => `${r(12, 34, 14, 56, C.red)}${r(74, 34, 14, 56, C.red)}${p('M8 38Q50 0 92 38v8Q50 14 8 46z', C.gold)}${r(32, 36, 36, 13, C.cream, 3)}${p('M40 42.5h20', null)}${p('M26 62h48M34 62v28M42 62v28M50 62v28M58 62v28M66 62v28')}${c(19, 30, 5, C.pink)}${c(81, 30, 5, C.pink)}${p('M4 92h92')}`,
  carousel: () => `${p('M50 4v9')}${c(50, 5, 3, C.gold)}${p('M10 36L50 12L90 36Z', C.red)}${p('M50 12L30 36H42ZM50 12L58 36H70Z', C.cream)}${r(10, 36, 80, 6, C.gold)}${p('M10 42q5 7 10 0q5 7 10 0q5 7 10 0q5 7 10 0q5 7 10 0q5 7 10 0q5 7 10 0q5 7 10 0', C.cream)}${ln('M28 49v34M50 49v34M72 49v34', C.brass, 2.5)}${horse(28, 62, C.cream)}${horse(50, 56, C.pink)}${horse(72, 64, C.blueL)}${p('M6 84h88l-5 8H11z', C.woodL)}`,
  coaster: () => `${p('M14 88V52M30 88V32M44 88V50M60 88V72M74 88V44M88 88V30', null)}${ln('M4 72C20 20 34 22 44 50S64 88 74 42S90 22 96 30', C.red, 5)}<g transform="translate(24 30) rotate(-34)">${r(-10, -7, 20, 11, C.blue, 3)}${c(-5, 5, 2.6, C.dark)}${c(5, 5, 2.6, C.dark)}${c(-3, -9, 3, C.cream)}${c(4, -9, 3, C.cream)}</g>${p('M4 90h92')}`,
  wheel: () => {
    const pts = [[84, 44], [74, 68], [50, 78], [26, 68], [16, 44], [26, 20], [50, 10], [74, 20]], cols = [C.red, C.gold, C.blue, C.pink];
    return `${ln('M50 46L30 92M50 46L70 92', C.metalD, 3)}<circle cx="50" cy="44" r="34" fill="none" stroke-width="3"/>${p('M16 44h68M50 10v68M26 20l48 48M74 20l-48 48', null).replace('/>', ' stroke-width="1.4"/>')}<circle cx="50" cy="44" r="24" fill="none" stroke-width="1.4"/>${pts.map(([x, y], i) => `${p(`M${x} ${y}v4`)}${r(x - 6, y + 3, 12, 9, cols[i % 4], 3)}`).join('')}${c(50, 44, 5, C.gold)}${p('M22 92h56')}`;
  },
  mirror: () => `${p('M24 90V32a26 26 0 0 1 52 0v58z', C.gold)}${p('M31 84V33a19 19 0 0 1 38 0v51z', C.glass)}${p('M37 44q6-8 13 0t13 0M37 62q6-8 13 0t13 0', null).replace('/>', ' stroke="#ffffff" stroke-width="3"/>')}${c(50, 9, 3.5, C.pink)}${p('M16 92h68')}`,
  boat: () => `${p('M2 76q8-6 16 0t16 0t16 0t16 0t16 0t16 0v22H2z', C.blueL)}${ln('M78 60q10-6 6-20q-3-9-10-4', C.white, 4)}${p('M12 58h76l-10 18H22z', C.red)}${p('M17 65h66', null).replace('/>', ' stroke="#f5ead0" stroke-width="3"/>')}${c(38, 52, 5, C.cream)}${c(54, 52, 5, C.cream)}${p('M8 46q4 6 0 10M94 46q-4 6 0 10')}`,
  ghosthouse: () => `${c(18, 16, 7, C.cream)}${p('M18 92V46l32-26 32 26v46z', C.purple)}${ln('M12 48L50 16l38 32', C.dark, 3)}${r(26, 52, 12, 12, C.gold)}${r(62, 52, 12, 12, C.gold)}${p('M43 92V72a7 7 0 0 1 14 0v20z', C.dark)}${p('M64 34q0-16 12-16t12 16v20l-4-4-4 4-4-4-4 4-4-4z', C.white)}${c(72, 32, 1.8, K)}${c(80, 32, 1.8, K)}`,
  tent: () => `${p('M8 90V50L50 12l42 38v40z', C.cream)}${p('M50 12L22 90H36ZM50 12L64 90H78Z', C.red)}${p('M8 50L50 12l42 38', null)}${p('M38 90q12-34 12-34q0 0 12 34z', C.dark)}${p('M50 12V2l13 4-13 4', C.gold)}${p('M4 92h92')}`,
  stall: () => `${r(30, 10, 40, 16, C.gold, 4)}${c(40, 18, 2, C.red)}${c(50, 18, 2, C.red)}${c(60, 18, 2, C.red)}${p('M6 32h88l-6 12H12z', C.cream)}${p('M20 32l-2 12h11l1-12zM44 32v12h12V32zM68 32l1 12h11l-2-12z', C.red)}${p('M14 44v12M86 44v12')}${p('M40 56l3-14h14l3 14z', C.white)}${c(46, 40, 3, C.cream)}${c(52, 38, 3, C.cream)}${c(56, 41, 3, C.cream)}${r(12, 56, 76, 34, C.red)}${p('M12 64h76', null).replace('/>', ' stroke="#f5ead0" stroke-width="3"/>')}${p('M6 92h88')}`,
  train: () => `${c(30, 20, 5, C.cream)}${c(38, 11, 6, C.cream)}${p('M24 44V28h10v16z', C.dark)}${r(14, 44, 50, 30, C.green, 3)}${r(50, 28, 26, 46, C.greenD)}${r(56, 34, 14, 11, C.glass)}${p('M8 74l6-12v12z', C.metal)}${[26, 46, 66].map(x => `${c(x, 78, 8, C.dark)}${c(x, 78, 3, C.gold)}`).join('')}${p('M4 90h92')}`,
  clocktower: () => `${r(32, 30, 36, 62, C.cream)}${p('M28 30L50 4l22 26z', C.red)}${c(50, 47, 12, C.white)}${p('M50 47v-8M50 47l6 4')}${p('M44 92V78a6 6 0 0 1 12 0v14z', C.wood)}${p('M18 92h64')}`,
  anchor: () => `${ln('M50 23v62M36 35h28', C.metal, 5)}<circle cx="50" cy="15" r="7" fill="none" stroke="${K}" stroke-width="8"/><circle cx="50" cy="15" r="7" fill="none" stroke="${C.metal}" stroke-width="4"/>${ln('M18 62q4 26 32 26q28 0 32-26', C.metal, 5)}${p('M12 66l6-10 9 7zM88 66l-6-10-9 7z', C.metal)}`,
  lifebuoy: () => `${p('M2 62h96M2 78h96M12 62v30M38 62v30M62 62v30M88 62v30').replace('/>', ' stroke-width="3"/>')}<circle cx="50" cy="44" r="19" fill="none" stroke="${K}" stroke-width="17"/><circle cx="50" cy="44" r="19" fill="none" stroke="${C.white}" stroke-width="12"/><circle cx="50" cy="44" r="19" fill="none" stroke="${C.red}" stroke-width="12" stroke-dasharray="14.9 14.9"/>${ln('M27 36q23-14 46 0', C.cream, 1.5)}`,
  gears: () => `${gear(36, 42, 24, 10, C.metal)}${gear(70, 66, 18, 8, C.brass)}${gear(74, 24, 12, 6, C.metalD)}${ln('M4 92h92', C.metalD, 3)}`,
  dining: () => `${p('M10 36v56M90 36v56').replace('/>', ' stroke-width="4"/>')}${r(8, 50, 84, 8, C.cream, 2)}${p('M12 58h76l-4 18H16z', C.white)}${ln('M22 76v16M78 76v16', C.woodD, 3)}${e(38, 48, 12, 4, C.white)}${p('M56 48a12 12 0 0 1 24 0z', C.metal)}${c(68, 34, 2, C.metal)}${r(24, 30, 5, 16, C.cream)}${flame(26.5, 30, 1)}`,
  bookshelf: () => `${r(14, 8, 72, 84, C.woodD, 2)}${r(19, 13, 62, 74, C.dark)}${books(20, 14, 60, 21, 3)}${books(20, 39, 60, 21, 11)}${books(20, 64, 60, 22, 27)}${p('M19 36h62M19 61h62', null).replace('/>', ` stroke="${C.wood}" stroke-width="3"/>`)}${r(14, 8, 72, 84, 'none', 2)}`,
  chandelier: () => `${glow(50, 34, 34, C.gold, 0.18)}${p('M50 0v18')}${ln('M18 26q32 28 64 0', C.gold, 3)}${p('M34 32q16 14 32 0', C.gold)}${[18, 34, 50, 66, 82].map((x, i) => `${r(x - 2, i === 2 ? 14 : 16, 4, 10, C.cream)}${flame(x, i === 2 ? 14 : 16, 0.7)}`).join('')}${[30, 40, 50, 60, 70].map(x => `${p(`M${x} 44v6`)}${c(x, 52, 2.4, C.glass)}`).join('')}`,
  medkit: () => `${p('M40 22v-8h20v8', null).replace('/>', ' stroke-width="4"/>')}${r(16, 22, 68, 64, C.white, 6)}${r(16, 22, 68, 12, C.metal, 6)}${p('M44 40h12v12h12v12H56v12H44V64H32V52h12z', C.red)}`,
  crates: () => `${crate(10, 56, 34)}${crate(48, 56, 34)}${crate(28, 22, 34)}${p('M4 90h92')}`,
  telescope: () => `${c(16, 14, 1.8, C.gold)}${c(30, 6, 1.4, C.gold)}${c(86, 12, 1.8, C.gold)}${ln('M50 58L30 92M50 58L70 92M50 58v34', C.woodD, 3)}<g transform="rotate(-28 50 52)">${r(18, 44, 56, 14, C.brass, 3)}${r(68, 40, 12, 22, C.gold, 2)}${r(12, 47, 8, 8, C.dark)}</g>`,
  doors: () => `${p('M4 92L34 60h32l30 32z', C.redD)}${p('M4 6L34 30v30L4 92z', C.woodL)}${p('M96 6L66 30v30l30 32z', C.woodL)}${r(34, 30, 32, 30, C.wood)}${r(44, 38, 12, 22, C.woodD)}${p('M12 30l12 8v34l-12 10z', C.woodD)}${p('M88 30l-12 8v34l12 10z', C.woodD)}${c(22, 58, 1.5, C.gold)}${c(78, 58, 1.5, C.gold)}${glow(50, 20, 10, C.gold, 0.5)}`,
  helm: () => {
    const sp = [0, 45, 90, 135].map(a => { const t = (a * Math.PI) / 180, dx = (42 * Math.cos(t)).toFixed(1), dy = (42 * Math.sin(t)).toFixed(1); return `M${50 - dx} ${50 - dy}L${50 + +dx} ${50 + +dy}`; }).join('');
    return `${ln(sp, C.woodL, 5)}<circle cx="50" cy="50" r="27" fill="none" stroke="${K}" stroke-width="12"/><circle cx="50" cy="50" r="27" fill="none" stroke="${C.wood}" stroke-width="8"/>${c(50, 50, 9, C.gold)}${c(50, 50, 3, C.dark)}`;
  },
  door: () => `${r(22, 6, 56, 88, C.woodD, 3)}${r(28, 12, 44, 82, C.wood)}${r(34, 18, 32, 26, C.woodL, 2)}${r(34, 50, 32, 36, C.woodL, 2)}${c(64, 54, 3.2, C.gold)}${p('M10 94h80')}`,
  lockdoor: () => `${PROPS.door()}${p('M42 52v-8a8 8 0 0 1 16 0v8', null).replace('/>', ' stroke-width="4"/>')}${r(38, 52, 24, 20, C.gold, 3)}${c(50, 60, 2.6, K)}${p('M50 61v5')}`,
  desk: () => `${p('M66 50V30')}${p('M57 30l9-13 9 13z', C.green)}${glow(66, 34, 14, C.gold, 0.3)}${p('M22 50l4-10h20l-4 10z', C.paper)}${p('M40 42q10-20 24-30q-6 14-20 32z', C.white)}${r(48, 42, 8, 8, C.dark, 2)}${r(6, 50, 88, 8, C.woodD, 1)}${r(10, 58, 32, 34, C.wood)}${p('M10 69h32M10 80h32')}${c(26, 64, 1.6, C.gold)}${c(26, 75, 1.6, C.gold)}${c(26, 86, 1.6, C.gold)}${r(82, 58, 8, 34, C.wood)}`,
  plant: () => `${p('M50 62q-26-8-30-34q20 4 30 30z', C.green)}${p('M50 62q24-10 28-38q-22 6-28 34z', C.greenD)}${p('M50 62q-4-30 6-50q10 22-6 50z', C.green)}${p('M50 62q-16 0-26-12', null)}${p('M32 64h36l-5 28H37z', C.red)}${r(29, 60, 42, 8, C.redD, 2)}`,
  clock: () => `${p('M30 28a20 20 0 0 1 40 0v4H30z', C.woodD)}${r(34, 30, 32, 62, C.woodD, 2)}${c(50, 30, 12, C.cream)}${p('M50 30v-8M50 30l6 4')}${r(42, 48, 16, 36, C.dark, 8)}${p('M50 48v24')}${c(50, 74, 5, C.gold)}${r(30, 88, 40, 5, C.wood, 1)}`,
  candle: () => `${glow(50, 28, 26, C.gold, 0.22)}${e(50, 84, 24, 7, C.brass)}${ln('M74 84q10-6 2-14', C.brass, 3)}${r(42, 40, 16, 44, C.cream)}${p('M42 46q4 6 3 12M58 44q-2 4-1 9', null)}${p('M50 40v-6')}${flame(50, 30, 1.6)}`,
  tools: () => `${r(8, 8, 84, 74, C.woodL, 4)}${[20, 36, 52, 68, 84].map(x => [20, 40, 60].map(y => c(x - 4, y, 1.2, C.woodD)).join('')).join('')}<g transform="rotate(32 34 44)">${r(31, 24, 6, 46, C.wood, 2)}${r(22, 18, 24, 11, C.metal, 2)}</g>${ln('M62 22l14 50', C.metalD, 5)}${p('M56 18a8 8 0 1 0 14-4l-4 6-6-2z', C.metal)}${gear(70, 76, 10, 6, C.brass)}${p('M4 92h92')}`,
  stove: () => `${r(68, 4, 9, 30, C.metalD)}${p('M36 34v-12h28v12z', C.red)}${r(32, 18, 36, 5, C.redD, 2)}${p('M44 14q-3-5 0-10M56 14q-3-5 0-10', null)}${r(12, 34, 76, 8, C.metalD, 2)}${r(16, 42, 68, 48, C.dark)}${r(26, 52, 48, 28, C.metal, 3)}${r(34, 58, 32, 14, C.gold)}${flame(42, 70, 0.6)}${flame(52, 70, 0.7)}${flame(60, 70, 0.6)}`,
  piano: () => `${r(8, 20, 84, 8, C.dark, 2)}${r(12, 26, 76, 56, C.dark, 3)}${r(34, 32, 32, 16, C.paper)}${p('M38 37h24M38 42h18', null).replace('/>', ' stroke-width="1"/>')}${r(14, 54, 72, 12, C.white)}${[20, 28, 40, 48, 56, 68, 76].map(x => r(x, 54, 4, 7, K)).join('')}${ln('M18 82v10M82 82v10', C.dark, 3)}${r(16, 14, 4, 8, C.cream)}${flame(18, 14, 0.6)}${r(80, 14, 4, 8, C.cream)}${flame(82, 14, 0.6)}`,
  portrait: () => `${r(16, 8, 68, 82, C.gold, 4)}${r(24, 16, 52, 66, C.greenD)}${p('M32 82q0-22 18-22t18 22z', C.redD)}${c(50, 42, 11, C.cream)}${p('M39 40q2-14 11-14t11 14q-4-6-11-6t-11 6z', C.dark)}${c(46, 43, 1.2, K)}${c(54, 43, 1.2, K)}`,
  doll: () => `${p('M34 92l6-52h20l6 52z', C.red)}${r(38, 58, 24, 8, C.gold)}${p('M34 92l6-52', null)}${c(50, 28, 13, C.cream)}${p('M37 26a13 13 0 0 1 26 0q-3-9-13-9t-13 9z', C.dark)}${c(45, 29, 1.6, K)}${c(55, 29, 1.6, K)}${p('M47 35q3 2 6 0')}${ln('M64 50h10M74 45v10M80 45v10', C.brass, 2.5)}`,
  globe: () => `${p('M30 92h40M50 92V72')}${ln('M20 42a30 30 0 0 0 48 26', C.brass, 3)}${c(46, 40, 24, C.blue)}${p('M34 26q8 2 6 10t6 10q-4 8-12 4q-6-10 0-24zM54 22q10 4 12 14q-8 2-10 8q-6-4-6-10t4-12zM50 56q8-2 12 2q-4 6-12 6z', C.green)}`,
  fireplace: () => `${r(14, 36, 72, 56, C.brick)}${p('M14 50h72M14 64h72M14 78h72M30 36v14M50 36v14M70 36v14M22 50v14M78 50v14M22 78v14M78 78v14', null).replace('/>', ' stroke-width="1"/>')}${p('M28 92V60a22 22 0 0 1 44 0v32z', C.dark)}${glow(50, 80, 18, C.orange, 0.35)}${flame(42, 90, 1.4)}${flame(55, 90, 1.8)}${r(8, 28, 84, 9, C.woodD, 2)}${r(22, 16, 5, 12, C.cream)}${flame(24.5, 16, 0.6)}${r(73, 16, 5, 12, C.cream)}${flame(75.5, 16, 0.6)}`,
  sofa: () => `${r(14, 34, 72, 32, C.purple, 10)}${r(10, 58, 80, 18, C.purple, 6)}${r(4, 48, 16, 30, C.purple, 7)}${r(80, 48, 16, 30, C.purple, 7)}${r(30, 46, 18, 14, C.pink, 5)}${ln('M14 78v10M86 78v10', C.woodD, 3)}${p('M50 40v18', null)}`,
  vanity: () => `${e(50, 32, 21, 25, C.gold)}${e(50, 32, 16, 20, C.glass)}${p('M42 22q4-6 10-6', null).replace('/>', ' stroke="#ffffff" stroke-width="3"/>')}${r(12, 56, 76, 10, C.wood, 2)}${r(34, 66, 32, 11, C.woodL)}${c(50, 71.5, 1.6, C.gold)}${ln('M18 66v26M82 66v26', C.woodD, 3)}${r(18, 46, 7, 10, C.pink, 2)}${r(74, 48, 6, 8, C.blueL, 2)}`,
  wardrobe: () => `${r(14, 4, 72, 9, C.woodD, 2)}${r(18, 12, 64, 78, C.wood, 2)}${r(23, 17, 26, 62, C.woodL, 2)}${r(51, 17, 26, 62, C.woodL, 2)}${c(46, 50, 2, C.gold)}${c(54, 50, 2, C.gold)}${r(22, 90, 8, 4, C.woodD)}${r(70, 90, 8, 4, C.woodD)}`,
  window: () => `${r(18, 8, 64, 76, C.wood, 3)}${r(24, 14, 52, 64, C.blueL)}${c(62, 28, 6, C.cream)}${p('M50 14v64M24 46h52', null).replace('/>', ` stroke="${C.wood}" stroke-width="4"/>`)}${r(24, 14, 52, 64, 'none')}${p('M12 4q12 40 4 86h-6V4z', C.red)}${p('M88 4q-12 40-4 86h6V4z', C.red)}${r(12, 84, 76, 7, C.woodD, 1)}`,
  rug: () => `${e(50, 62, 46, 22, C.red)}${e(50, 62, 35, 15, C.gold)}${e(50, 62, 22, 8, C.redD)}${p('M4 54v16M8 49v26M92 49v26M96 54v16', null)}`,
  ladder: () => `${r(28, 2, 44, 7, C.woodD, 1)}${ln('M30 94L38 9M70 94L62 9', C.wood, 4)}${ln('M33 80h34M35 62h30M36 44h28M37 26h26', C.woodL, 3)}`,
  easel: () => `${ln('M50 6L24 94M50 6L76 94M50 6v88', C.wood, 3)}${r(24, 16, 52, 42, C.paper, 1)}${c(62, 28, 6, C.gold)}${p('M25 56q12-16 22-6t28-8v14H25z', C.green)}${r(22, 57, 56, 5, C.woodD, 1)}`,
  paints: () => `${r(8, 40, 84, 5, C.wood)}${r(8, 80, 84, 5, C.wood)}${[[12, C.red], [26, C.blue], [40, C.gold], [54, C.green], [68, C.purple], [80, C.pink]].map(([x, f], i) => `${r(x, 22 + (i % 2) * 4, 10, 18 - (i % 2) * 4, f, 2)}${r(x - 1, 20 + (i % 2) * 4, 12, 4, C.metalD, 1)}`).join('')}${e(30, 74, 18, 6, C.woodL)}${c(22, 73, 2.5, C.red)}${c(30, 71, 2.5, C.blue)}${c(38, 73, 2.5, C.gold)}${ln('M60 78l20-22', C.woodD, 2)}${p('M80 56l4-5', null).replace('/>', ` stroke="${C.red}" stroke-width="4"/>`)}`,
  trunk: () => `${r(12, 44, 76, 46, C.wood, 4)}${p('M12 48q0-20 38-20t38 20z', C.woodD)}${ln('M30 30v60M70 30v60', C.brass, 4)}${r(43, 42, 14, 14, C.gold, 2)}${c(50, 49, 2, K)}${c(22, 66, 5, C.cream)}${r(74, 60, 10, 8, C.pink, 1)}`,
  workbench: () => `${r(70, 38, 16, 12, C.metal, 1)}${r(74, 32, 8, 6, C.metalD)}${p('M18 50l10-14h24l-6 14z', C.metal)}${ln('M30 44h22', C.wood, 3)}${r(6, 50, 88, 10, C.woodL, 1)}${r(12, 60, 8, 32, C.wood)}${r(80, 60, 8, 32, C.wood)}${r(12, 78, 76, 5, C.wood)}${r(30, 70, 12, 8, C.red, 1)}${r(48, 72, 10, 6, C.blue, 1)}`,
  barrel: () => `${p('M28 12q-10 38 0 78h44q10-40 0-78z', C.wood)}${p('M42 12q-4 40 0 78M58 12q4 40 0 78', null).replace('/>', ` stroke="${C.woodD}" stroke-width="1.5"/>`)}${ln('M26 26h48M23 51h54M26 76h48', C.metalD, 3)}${e(50, 12, 22, 4, C.woodD)}`,
  hatstand: () => `${ln('M50 14v74M34 92l16-6 16 6', C.woodD, 3)}${ln('M50 24l-12-6M50 24l12-6M50 36l-14 2M50 36l14 2', C.woodD, 2)}${r(26, 2, 18, 13, C.dark)}${r(22, 14, 26, 4, C.dark, 1)}${r(26, 10, 18, 3, C.red)}${p('M62 34q5 22 0 44h7q4-22 0-44z', C.red)}${p('M63 76l-2 6M67 76l2 6', null)}`,
  bust: () => `${r(34, 72, 32, 20, C.cream)}${r(30, 66, 40, 7, C.white, 1)}${p('M28 66q2-18 22-18t22 18z', C.white)}${e(50, 32, 13, 16, C.white)}${p('M38 26q2-12 12-12t12 12q-2-6-6-6q-2 4-6 2q-4 3-6-1q-4 2-6 5z', C.cream)}${p('M50 32v6l-2 1M45 30h2M53 30h2', null).replace('/>', ` stroke="${C.metalD}" stroke-width="1.5"/>`)}`,
  weathervane: () => `${c(50, 52, 40, C.blueL)}${ln('M50 30v62', C.dark, 2.5)}${ln('M16 32h68', C.dark, 2.5)}${p('M84 32l-9-6v12z', C.dark)}${p('M16 32l6-6v12z', C.dark)}${p('M38 26q-2-10 6-14l2-6 4 4q8 0 10 8l8 2-8 2q-4 6-12 4z', C.gold)}${c(46, 13, 1, K)}${ln('M36 56h28', C.dark, 2)}`,
  cobweb: () => `${p('M96 4L20 20M96 4L36 54M96 4L66 76M96 4L92 92M96 4L4 4', null).replace('/>', ` stroke="${C.cream}" stroke-width="1.2"/>`)}${p('M70 8q2 8 6 12q4 4 12 6M50 12q4 14 10 22q8 8 24 12M30 16q6 18 16 30q12 12 36 22M14 18q6 24 22 40', null).replace('/>', ` stroke="${C.cream}" stroke-width="1.2"/>`)}${p('M52 54v-14', null).replace('/>', ` stroke="${C.cream}" stroke-width="1"/>`)}${c(52, 58, 5, C.dark)}${p('M47 56l-6-3M47 60l-6 3M57 56l6-3M57 60l6 3', null)}${c(50, 57, 1, C.red)}${c(54, 57, 1, C.red)}`,
  drawer: () => `${r(14, 18, 72, 7, C.woodD, 2)}${r(18, 24, 64, 64, C.wood)}${[30, 50, 70].map(y => `${r(23, y - 2, 54, 16, C.woodL, 2)}${c(50, y + 6, 2.2, C.gold)}`).join('')}${r(20, 88, 8, 5, C.woodD)}${r(72, 88, 8, 5, C.woodD)}`,
  teddy: () => `${c(34, 20, 8, C.woodL)}${c(66, 20, 8, C.woodL)}${e(50, 70, 21, 22, C.woodL)}${c(26, 62, 8, C.woodL)}${c(74, 62, 8, C.woodL)}${c(36, 88, 9, C.woodL)}${c(64, 88, 9, C.woodL)}${e(50, 72, 11, 12, C.cream)}${c(50, 34, 17, C.woodL)}${e(50, 40, 8, 6, C.cream)}${c(50, 37.5, 2.2, K)}${c(43, 30, 1.8, K)}${c(57, 30, 1.8, K)}${p('M42 50l8 4 8-4-8-2z', C.red)}`,
  poster: () => `${p('M22 8h56v84H32l-10-10z', C.paper)}${p('M22 82h10v10', C.cream)}${p('M50 24l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z', C.gold)}${p('M32 62h36M32 70h28M32 76h20', null).replace('/>', ` stroke="${C.metalD}" stroke-width="2"/>`)}${c(26, 12, 2, C.red)}${c(74, 12, 2, C.red)}`,
  lamp: () => `${glow(50, 44, 30, C.gold, 0.22)}${p('M34 92h32l-4-10H38z', C.brass)}${p('M48 82v-4h4v4z', C.brass)}${e(50, 70, 17, 9, C.brass)}${p('M41 62q-7-16 2-32h14q9 16 2 32z', C.glass)}${flame(50, 52, 1)}${r(40, 60, 20, 4, C.brass, 1)}`,
  safe: () => `${p('M14 46q0-18 36-18t36 18z', C.woodD)}${r(14, 46, 72, 40, C.wood, 3)}${p('M14 56h72', null)}${r(14, 46, 8, 40, C.brass)}${r(78, 46, 8, 40, C.brass)}${p('M42 58v-6a8 8 0 0 1 16 0v6', null).replace('/>', ' stroke-width="4"/>')}${r(38, 58, 24, 18, C.gold, 3)}${c(50, 65, 2.4, K)}${p('M50 66v5')}`,
  safeopen: () => `${glow(50, 40, 24, C.gold, 0.3)}${p('M14 46L22 12h56l8 34z', C.woodD)}${r(20, 46, 60, 8, C.dark)}${r(14, 50, 72, 36, C.wood, 3)}${r(14, 50, 8, 36, C.brass)}${r(78, 50, 8, 36, C.brass)}${p('M50 24l2 5 5 1-4 3 1 5-4-3-4 3 1-5-4-3 5-1z', C.cream)}`,
  // 部屋だけの舞台：場所の中の「上の段・引き出し・裏側…」
  p_top: () => `${r(8, 40, 84, 8, C.woodD, 1)}${r(14, 48, 6, 44, C.wood)}${r(80, 48, 6, 44, C.wood)}${r(22, 22, 22, 18, C.woodL, 2)}${p('M22 28h22', null)}${r(52, 26, 10, 14, C.red, 1)}${r(63, 22, 8, 18, C.blue, 1)}${ln('M50 16V4M44 10l6-6 6 6', C.gold, 3)}`,
  p_back: () => `${p('M24 14h52v72H24z', C.woodL)}${p('M24 14l-10 8v72l10-8z', C.woodD)}${p('M30 24h40M30 40h40M30 56h40M30 72h40', null).replace('/>', ` stroke="${C.wood}" stroke-width="2"/>`)}${c(30, 18, 1.6, C.metalD)}${c(70, 18, 1.6, C.metalD)}${c(30, 82, 1.6, C.metalD)}${c(70, 82, 1.6, C.metalD)}${ln('M80 36q14 14 0 28', C.gold, 3)}${p('M76 62l6 4 1-7z', C.gold)}`,
  p_gap: () => `${r(6, 10, 38, 84, C.woodD)}${r(56, 10, 38, 84, C.wood)}${r(44, 10, 12, 84, K)}${p('M50 4L36 44h28z', C.gold).replace('/>', ' opacity=".55" stroke="none"/>')}${r(46, 2, 8, 8, C.metal, 2)}${c(50, 60, 2, C.gold)}`,
  p_lid: () => `${p('M16 42L24 16l58 6-4 20z', C.woodL)}${r(14, 42, 72, 46, C.wood, 2)}${r(18, 42, 64, 6, K)}${p('M14 62h72', null)}${c(50, 62, 3, C.gold)}`,
  p_under: () => `${r(6, 18, 88, 14, C.wood, 2)}${r(10, 32, 8, 50, C.woodD)}${r(82, 32, 8, 50, C.woodD)}${e(50, 82, 34, 8, K)}${c(42, 70, 2.4, C.gold)}${c(52, 70, 2.4, C.gold)}${p('M30 86q6-6 12 0', null).replace('/>', ` stroke="${C.cream}"/>`)}`,
  p_deep: () => `${r(6, 6, 88, 88, C.wood, 4)}${r(16, 16, 68, 68, C.woodD, 2)}${r(26, 26, 48, 48, C.dark, 2)}${r(36, 36, 28, 28, K, 2)}${c(50, 50, 2.5, C.gold)}`,
  p_side: () => `${p('M50 50L24 30q-8 12 0 24zM50 50L76 30q8 12 0 24z', C.red)}${p('M50 50l-12 36 8-6 4 8zM50 50l12 36-8-6-4 8z', C.redD)}${c(50, 50, 7, C.gold)}`,
  p_cloth: () => `${p('M14 26q36-14 72 0l6 64q-14-8-22 0q-10-8-20 0q-10-8-20 0q-8-8-22 0z', C.cream)}${p('M30 26q-2 30 4 62M50 22q2 36 0 66M70 26q4 30 0 62', null).replace('/>', ` stroke="${C.woodL}" stroke-width="1.5"/>`)}${p('M14 26q36-14 72 0', null)}`,
  p_tag: () => `${ln('M50 6v16', C.woodD, 1.5)}${p('M30 30l20-10 20 10v54H30z', C.paper)}${c(50, 30, 3, C.woodD)}${p('M38 46h24M38 56h24M38 66h16', null).replace('/>', ` stroke="${C.metalD}" stroke-width="2"/>`)}`,
  // 人物
  person: () => `${p('M26 94q2-34 24-34t24 34z', C.blue)}${p('M44 60l6 12 6-12z', C.white)}${c(50, 40, 15, C.cream)}${p('M33 34q2-16 17-16t17 16z', C.redD)}${r(30, 32, 40, 4, C.redD, 2)}${c(44, 42, 1.8, K)}${c(56, 42, 1.8, K)}${p('M46 48q4 3 8 0')}`,
  steward: () => `${p('M26 94q2-34 24-34t24 34z', C.white)}${p('M50 60v34', null)}${c(50, 74, 1.6, C.gold)}${c(50, 84, 1.6, C.gold)}${c(50, 40, 15, C.cream)}${p('M34 30q0-12 16-12t16 12z', C.blue)}${r(32, 28, 36, 5, K, 2)}${c(50, 23, 2.5, C.gold)}${c(44, 42, 1.8, K)}${c(56, 42, 1.8, K)}${p('M46 48q4 3 8 0')}`,
  cat: () => `${p('M70 80q22-4 14-26', null).replace('/>', ' stroke-width="5"/>')}${p('M70 80q22-4 14-26', null).replace('/>', ` stroke="${C.cream}" stroke-width="2.5"/>`)}${e(50, 74, 26, 18, C.cream)}${p('M28 40l4-16 10 10zM72 40l-4-16-10 10z', C.cream)}${c(50, 46, 20, C.cream)}${p('M34 34q6 4 6 10M66 34q-6 4-6 10', null).replace('/>', ` stroke="${C.orange}" stroke-width="3"/>`)}${p('M42 48q2-3 4 0M54 48q2-3 4 0')}${p('M48 54l2 2 2-2z', C.pink)}${p('M30 54h10M60 54h10', null).replace('/>', ' stroke-width="1"/>')}`,
  splat: () => `${p('M50 18q10 2 12 12q12-6 18 4q-8 8 2 16q10 8 0 18q-10 4-14-4q-6 14-18 12q-12 0-12-12q-12 6-18-4q-4-12 8-14q-10-10 0-18q8-6 14 2q-2-12 8-12z', C.purple)}${c(84, 22, 4, C.purple)}${c(16, 78, 5, C.purple)}${c(44, 46, 2.4, C.white)}${c(58, 46, 2.4, C.white)}${p('M44 60q6 4 12 0', null).replace('/>', ' stroke="#ffffff"/>')}`
};
export const hasProp = k => !!(k && PROPS[k]);
export function propSvg(k) {
  if (!hasProp(k)) return '';
  return `<svg class="prop" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><g stroke="${K}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">${PROPS[k]()}</g></svg>`;
}

// ---- 背景（400×240。枠に合わせて切り取る） ----
const SKY = { day: ['#8fc7ea', '#f6e6c6'], night: ['#0b1430', '#2a2f5a'] };
function sky(id0, night) { const s = night ? SKY.night : SKY.day, id = id0 + (night ? 'n' : 'd'); return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s[0]}"/><stop offset="1" stop-color="${s[1]}"/></linearGradient></defs><rect width="400" height="240" fill="url(#${id})"/>`; }
const stars = () => [[30, 20], [80, 44], [140, 16], [210, 36], [260, 14], [330, 40], [370, 18], [110, 70], [300, 70]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.3" fill="#fff6d0"/>`).join('');
const sunMoon = (night, x, y) => night ? `<circle cx="${x}" cy="${y}" r="16" fill="#f6efcf"/><circle cx="${x + 7}" cy="${y - 5}" r="14" fill="#1a2148"/>${stars()}` : `<circle cx="${x}" cy="${y}" r="24" fill="#fff1b8" opacity=".9"/><path d="M40 60q10-14 26-6q8-10 20-2q12 0 10 10H40z" fill="#fff" opacity=".85"/><path d="M250 44q8-10 20-4q8-8 16 0q10 0 8 8h-44z" fill="#fff" opacity=".75"/>`;
const planks = (y0, col, line) => `<rect x="0" y="${y0}" width="400" height="${240 - y0}" fill="${col}"/>` + [0, 1, 2, 3].map(k => `<path d="M0 ${y0 + 14 + k * 16 + k * k * 2}H400" stroke="${line}" stroke-width="1.5"/>`).join('') + [-300, -200, -100, 0, 100, 200, 300, 400, 500, 600].map(x => `<path d="M200 ${y0}L${x} 240" stroke="${line}" stroke-width="1" opacity=".5"/>`).join('');
function shelfWall(x, w, s) { let o = `<rect x="${x}" y="18" width="${w}" height="150" fill="#5a3a24"/>`; for (let k = 0; k < 4; k++) o += `<rect x="${x + 4}" y="${24 + k * 36}" width="${w - 8}" height="30" fill="#2a1d16"/>` + books(x + 6, 26 + k * 36, w - 12, 28, s + k * 7).replace(/stroke-width="1"/g, 'stroke="#2a1d16" stroke-width=".6"'); return o; }
const BACK = {
  park: n => `${sky('skP', n)}${sunMoon(n, 330, 50)}
    <g fill="none" stroke="${n ? '#3a4680' : '#9cb9d2'}" stroke-width="3"><circle cx="96" cy="112" r="62"/><path d="M96 50v124M34 112h124M52 68l88 88M140 68l-88 88"/><path d="M96 112L70 200M96 112l26 88"/></g>
    ${n ? [0, 45, 90, 135, 180, 225, 270, 315].map(a => { const t = a * Math.PI / 180; return `<circle cx="${(96 + 62 * Math.cos(t)).toFixed(1)}" cy="${(112 + 62 * Math.sin(t)).toFixed(1)}" r="3" fill="#ffd36a"/>`; }).join('') : ''}
    <path d="M190 190C220 90 250 90 270 150S320 210 340 110S380 80 400 100" fill="none" stroke="${n ? '#4a3d78' : '#d99a8a'}" stroke-width="6"/>
    <path d="M300 186l34-46 34 46z" fill="${n ? '#3b2f5c' : '#e7c3a5'}"/><path d="M334 140v-12l10 4-10 4" fill="${n ? '#5b4a8a' : '#d9772b'}"/>
    <path d="M0 176Q100 146 200 172T400 166V240H0z" fill="${n ? '#1c3a33' : '#8cbf7f'}"/>
    <path d="M0 6q25 18 50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0" fill="none" stroke="${n ? '#6a6a8a' : '#a86f4a'}" stroke-width="1.5"/>
    ${[12, 37, 62, 87, 112, 137, 162, 187, 212, 237, 262, 287, 312, 337, 362, 387].map((x, i) => `<path d="M${x - 6} ${8 + (i % 2 ? 0 : 1)}l6 10 6-10z" fill="${['#e8b84a', '#cf5a42', '#4f86c0', '#e28fae'][i % 4]}" opacity="${n ? 0.5 : 0.9}"/>`).join('')}
    <rect x="0" y="200" width="400" height="40" fill="${n ? '#3a3448' : '#e3d3a8'}"/><path d="M0 200H400M0 216H400" stroke="${n ? '#2a2436' : '#cdb98a'}" stroke-width="2"/>
    ${[20, 60, 100, 140, 180, 220, 260, 300, 340, 380].map(x => `<path d="M${x} 186v14" stroke="${n ? '#5a5070' : '#fff'}" stroke-width="3"/>`).join('')}<path d="M0 190H400" stroke="${n ? '#5a5070' : '#fff'}" stroke-width="2"/>`,
  sea: n => `${sky('skS', n)}${sunMoon(n, 320, 44)}
    <rect x="0" y="120" width="400" height="80" fill="${n ? '#14254a' : '#3f86b8'}"/>${[132, 148, 166, 186].map((y, k) => `<path d="M${k * 14} ${y}q15-6 30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0" fill="none" stroke="${n ? '#30508a' : '#a9d3ec'}" stroke-width="1.5" opacity=".7"/>`).join('')}
    ${planks(196, n ? '#4a3a30' : '#c99566', n ? '#2e241e' : '#9b6c45')}
    <path d="M0 160H400M0 176H400" stroke="${n ? '#d0d6e0' : '#fff'}" stroke-width="3"/>${[10, 60, 110, 160, 210, 260, 310, 360].map(x => `<path d="M${x} 160v36" stroke="${n ? '#d0d6e0' : '#fff'}" stroke-width="3"/>`).join('')}`,
  cabin: n => `<rect width="400" height="240" fill="#7b4f30"/>${[40, 80, 120, 160, 200, 240, 280, 320, 360].map(x => `<path d="M${x} 0v170" stroke="#5e3a22" stroke-width="2"/>`).join('')}
    <rect x="0" y="120" width="400" height="50" fill="#5e3a22"/><path d="M0 120H400" stroke="#c99a3e" stroke-width="3"/>
    ${[110, 290].map(x => `<circle cx="${x}" cy="72" r="28" fill="#c99a3e"/><circle cx="${x}" cy="72" r="21" fill="${n ? '#14254a' : '#9fd0ee'}"/><path d="M${x - 21} 78H${x + 21}" stroke="${n ? '#30508a' : '#3f86b8'}" stroke-width="10" opacity=".9"/>${n ? `<circle cx="${x + 8}" cy="62" r="3" fill="#f6efcf"/>` : ''}`).join('')}
    <circle cx="200" cy="60" r="10" fill="#e8b84a"/><circle cx="200" cy="60" r="26" fill="#ffd36a" opacity=".25"/>
    <rect x="0" y="170" width="400" height="70" fill="#7a2f3a"/>${[186, 204, 224].map(y => `<path d="M0 ${y}H400" stroke="#5e2029" stroke-width="2"/>`).join('')}<path d="M0 170H400" stroke="#3a2416" stroke-width="4"/>`,
  hall: n => `<defs><pattern id="ptH" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="#4b3a5a"/><path d="M12 3l5 9-5 9-5-9z" fill="#5d4870"/></pattern><pattern id="ptF" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="#8a5a35"/><path d="M0 20L20 0" stroke="#6e4528" stroke-width="3"/></pattern></defs>
    <rect width="400" height="240" fill="url(#ptH)"/>
    ${[70, 330].map(x => `<path d="M${x - 30} 150V60a30 30 0 0 1 60 0v90z" fill="#c99a3e"/><path d="M${x - 24} 146V62a24 24 0 0 1 48 0v84z" fill="${n ? '#101a3a' : '#a9d3ec'}"/><path d="M${x} 38v108M${x - 24} 96h48" stroke="#c99a3e" stroke-width="3"/>${n ? `<circle cx="${x + 10}" cy="70" r="7" fill="#f6efcf"/>` : ''}`).join('')}
    <path d="M200 0v26" stroke="#2b2233" stroke-width="2"/><path d="M176 34q24 20 48 0" fill="#e8b84a"/><circle cx="200" cy="40" r="40" fill="#ffd36a" opacity=".18"/>
    <rect x="0" y="150" width="400" height="36" fill="#4a2e1d"/>${[0, 50, 100, 150, 200, 250, 300, 350].map(x => `<rect x="${x + 6}" y="156" width="38" height="24" fill="none" stroke="#6e4528" stroke-width="2"/>`).join('')}
    <rect x="0" y="186" width="400" height="54" fill="url(#ptF)"/><path d="M150 186h100l30 54H120z" fill="#8a2f3a" opacity=".85"/><path d="M0 186H400" stroke="#2b1a10" stroke-width="3"/>`,
  study: n => `<defs><pattern id="ptS" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#3d5a45"/><rect width="8" height="16" fill="#456650"/></pattern></defs>
    <rect width="400" height="240" fill="url(#ptS)"/>${shelfWall(8, 116, 5)}${shelfWall(276, 116, 19)}
    <rect x="160" y="30" width="80" height="100" fill="#7d5131"/><rect x="166" y="36" width="68" height="88" fill="${n ? '#101a3a' : '#bfe1ef'}"/><path d="M200 36v88M166 80h68" stroke="#7d5131" stroke-width="4"/>${n ? '<circle cx="216" cy="56" r="7" fill="#f6efcf"/>' : '<circle cx="218" cy="56" r="10" fill="#fff1b8"/>'}
    <path d="M152 26q14 50 4 112h-8V26zM248 26q-14 50-4 112h8V26z" fill="#963a2b"/>
    ${planks(168, '#9b6a40', '#7a4e2c')}<ellipse cx="200" cy="212" rx="120" ry="20" fill="#8a2f3a"/><ellipse cx="200" cy="212" rx="96" ry="13" fill="#c99a3e" opacity=".8"/><ellipse cx="200" cy="212" rx="70" ry="8" fill="#8a2f3a"/>`,
  attic: n => `<rect width="400" height="240" fill="#8b6a4a"/>${[30, 70, 110, 150, 190, 230, 270, 310, 350, 390].map(x => `<path d="M${x} 0v180" stroke="#6e5238" stroke-width="2"/>`).join('')}
    <path d="M160 18l80 0 20 46h-120z" fill="${n ? '#101a3a' : '#bfe1ef'}"/><path d="M160 18h80l20 46H140zM200 18v46M150 41h100" fill="none" stroke="#4a3424" stroke-width="4"/>${n ? '<circle cx="222" cy="34" r="5" fill="#f6efcf"/>' : ''}
    <path d="M140 64h120l60 176H80z" fill="${n ? '#a9b8e8' : '#fff6d0'}" opacity="${n ? 0.08 : 0.18}"/>
    <path d="M0 0L150 0L0 150z" fill="#4a3424"/><path d="M400 0L250 0L400 150z" fill="#4a3424"/><path d="M0 150L150 0M400 150L250 0" stroke="#2b1e14" stroke-width="8"/>
    ${planks(180, '#7a5a3a', '#5a4028')}${[[60, 120], [300, 100], [190, 140], [250, 90]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.4" fill="#fff6d0" opacity=".7"/>`).join('')}`
};
export const hasBackdrop = k => !!BACK[k];
export function backdropSvg(k, night) {
  if (!BACK[k]) return '';
  const body = BACK[k](!!night) + (night && !['park', 'sea'].includes(k) ? '<rect width="400" height="240" fill="#0a1030" opacity=".42"/>' : '');
  return `<svg class="bd" viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${body}</svg>`;
}

// ---- 画像ファイルの差し替え（置かれていれば SVG の上に重ねる。無ければ消して、その回はもう探さない） ----
const MISS = new Set();
// いちど読み込めた絵：作り直しのたびに「絵がまだ無い」状態を見せない（背景の裏の絵が一瞬見えるのを防ぐ）
const LOADED = new Map();
if (typeof window !== 'undefined') window.__nazoLoad = img => { if (img && img.dataset && img.dataset.k) LOADED.set(img.dataset.k, img.getAttribute('src')); };
export function markLoaded(root) { root.querySelectorAll('img.artimg').forEach(i => { if (LOADED.has(i.dataset.k) && i.parentNode) i.parentNode.classList.add('hasimg'); }); }
const EXTS = ['png', 'webp', 'svg'];
if (typeof window !== 'undefined' && !window.__nazoArt) {
  window.__nazoArt = img => {
    const rest = (img.dataset.ext || '').split(',').filter(Boolean);
    if (rest.length) { img.dataset.ext = rest.slice(1).join(','); img.src = img.src.replace(/\.[a-z]+$/i, '.' + rest[0]); return; }
    MISS.add(img.dataset.k); img.remove();
  };
}
function artImg(ST, k, cls) {
  const a = ST && ST.art; if (!a || a.images === false || !k) return '';
  // art.share：元の舞台の id。場所・家具・人物の絵は元の舞台のものを使い、map・bg だけ自分のフォルダーを使う（違い版用。ファイルが増えない）
  const own = COMMON_FURN.has(k) ? 'assets/art/_common' : a.dir || 'assets/art/' + ST.id, dir = (!COMMON_FURN.has(k) && a.share && /^(area|furniture|npc|bg_)/.test(k) ? 'assets/art/' + a.share : own).replace(/\/$/, ''), id = dir + '/' + k;
  if (MISS.has(id)) return '';
  const exts = a.ext ? [a.ext] : EXTS;
  return `<img class="artimg ${cls || ''}" src="${LOADED.get(id) || id + '.' + exts[0]}" data-k="${id}" data-ext="${LOADED.has(id) ? '' : exts.slice(1).join(',')}" alt="" decoding="${LOADED.has(id) ? 'sync' : 'async'}" onload="this.parentNode&&this.parentNode.classList.add('hasimg');window.__nazoLoad&&window.__nazoLoad(this)" onerror="__nazoArt(this)">`;
}
// 部屋・家具・人物の絵：画像（<種類>_<絵の名前>。種類は area・furniture・npc）→ SVG → 絵文字
// 舞台の人物：10人を横に並べた1枚（npcs.webp）から、その人の1コマだけを見せる。違い版は元の舞台の絵を使う
export function npcHtml(ST, npc) {
  const a = ST && ST.art; if (!npc || npc.strip == null || !a || a.images === false) return artHtml(ST, (npc && npc.art) || 'person', '🧑', 'npc');
  const id = (a.share ? 'assets/art/' + a.share : a.dir || 'assets/art/' + ST.id).replace(/\/$/, '') + '/npcs';
  if (MISS.has(id)) return artHtml(ST, 'person', '🧑', 'npc');
  return `<span class="art sheetart"><span class="emo">🧑</span><img class="artimg prop strip" src="${LOADED.get(id) || id + '.webp'}" data-k="${id}" data-ext="" style="object-position:${(npc.strip / 9 * 100).toFixed(3)}% 50%" alt="" decoding="${LOADED.has(id) ? 'sync' : 'async'}" onload="this.parentNode&&this.parentNode.classList.add('hasimg');window.__nazoLoad&&window.__nazoLoad(this)" onerror="__nazoArt(this)"></span>`;
}
// 場面に立つ人物：絵ごとに足もとの余白がちがうので、床に足が着くまで下げる。まだ話していない人には、頭のすぐそばに吹き出しを付ける（位置は heads.js）
const TAIL_R = new Set(['space/dome']);   // 吹き出しのしっぽを、ほかと逆へ向ける人
export function npcStandHtml(ST, npc, talk) {
  const id = (ST.art && ST.art.share) || ST.id, q = (npc && npc.strip != null && (HEADS[id] || [])[npc.strip]) || (npc && HEAD1[id + '/' + npc.art]) || [0.02, 0.5, 0];
  const h = npcHtml(ST, npc).replace('<span class="art', `<span style="--t:${q[0]};--x:${q[1]};--f:${q[2]};--r:${q[3] || 1}" class="art`), i = h.lastIndexOf('</span>');
  return talk ? h.slice(0, i) + `<i class="mk tk${npc && TAIL_R.has(id + '/' + npc.art) ? ' rev' : ''}" aria-hidden="true">…</i>` + h.slice(i) : h;
}
export function artHtml(ST, k, emoji, kind) {
  const svg = propSvg(k), img = k ? artImg(ST, (kind || 'area') + '_' + k, 'prop') : '';
  if (!svg && !img) return `<span class="art emo">${emoji || ''}</span>`;
  // SVG が無い名前でも画像が置かれていれば出す（読めなければ絵文字が見える）
  return `<span class="art">${svg || `<span class="emo">${emoji || ''}</span>`}${img}</span>`;
}
// 背景：画像（file。地図は map、部屋は bg、場所だけ背景を変えたときは bg_<種類>）→ SVG（舞台の art.bg か、場所の bg）→ なし
export function backHtml(ST, kind, night, file) {
  const def = ST && ST.art && ST.art.bg, k = kind || def;
  // 場所の bg が SVG の無い名前（例：gate）でも、bg_<名前>.png があれば出す。絵が無い間は舞台の基本の背景 SVG を見せる
  const svg = backdropSvg(k, night) || backdropSvg(def, night);
  if (!svg) return '';
  const f = file || (k === def ? 'bg' : 'bg_' + k);
  return `<span class="back${night ? ' night' : ''}">${svg}${artImg(ST, f, 'bgimg')}</span>`;
}
