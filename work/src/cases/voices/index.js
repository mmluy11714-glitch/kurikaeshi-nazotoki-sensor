// 足した話での、部屋の人のひとこと（謎を解いたあと・謎の無い場所で出る）。voices/<舞台>.js に、plain（どの話でも通る台詞。8部屋ぶん）と、話の id ごと（その話の伏線や人となりが見える台詞。4部屋ぶん）
// 決まり：答え（B・T）を言わない。解き方を言わない。もとの話の筋に触れない
import museum from './museum.js';
import cafe from './cafe.js';
import school from './school.js';
import station from './station.js';
import ship from './ship.js';
import library from './library.js';
import park from './park.js';
import mansion from './mansion.js';
import study from './study.js';
import atelier from './atelier.js';
import aquarium from './aquarium.js';
import lighthouse from './lighthouse.js';
import onsen from './onsen.js';
import shotengai from './shotengai.js';
import space from './space.js';
export const VOICE = { museum, cafe, school, station, ship, library, park, mansion, study, atelier, aquarium, lighthouse, onsen, shotengai, space };
