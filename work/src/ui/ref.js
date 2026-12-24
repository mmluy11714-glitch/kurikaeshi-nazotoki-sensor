// 参照の表：番号つきの五十音表・キーボード（かなの刻印つき）・スマホのフリック入力の並び・アルファベット・数字
// 謎の画面に出す表（五十音の番号を使う型・大謎のずらし）と、帯の「ひょう」から開く小窓の両方で使う
const COLS = ['あいうえお', 'かきくけこ', 'さしすせそ', 'たちつてと', 'なにぬねの', 'はひふへほ', 'まみむめも', 'や・ゆ・よ', 'らりるれろ', 'わ・・・を', 'ん・・・・'];
const GOJ = 'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん';
const num = c => GOJ.indexOf(c) + 1;
// 番号つきの五十音表（左から あ行→ん、上から あ段→お段。マスの右下の小さな数が「あ=1 … ん=46」の番号、見出しの数は行・段の番号）
export function gojuonTable(esc, opts = {}) {
  const head = `<tr><th></th>${COLS.map((c, i) => `<th>${i + 1}</th>`).join('')}</tr>`;
  const rows = [0, 1, 2, 3, 4].map(k => `<tr><th>${k + 1}</th>${COLS.map(col => { const ch = [...col][k]; return ch && ch !== '・' ? `<td><b>${esc(ch)}</b><small>${num(ch)}</small></td>` : '<td class="nil"></td>'; }).join('')}</tr>`).join('');
  return `<table class="gtab${opts.small ? ' sm' : ''}" aria-label="五十音表（番号つき）">${head}${rows}</table>`;
}
// JIS配列のキーボード（英字と、かな入力の刻印）
export const KANA_KEYS = [
  [['1', 'ぬ'], ['2', 'ふ'], ['3', 'あ'], ['4', 'う'], ['5', 'え'], ['6', 'お'], ['7', 'や'], ['8', 'ゆ'], ['9', 'よ'], ['0', 'わ'], ['-', 'ほ'], ['^', 'へ']],
  [['q', 'た'], ['w', 'て'], ['e', 'い'], ['r', 'す'], ['t', 'か'], ['y', 'ん'], ['u', 'な'], ['i', 'に'], ['o', 'ら'], ['p', 'せ'], ['@', '゛'], ['[', '゜']],
  [['a', 'ち'], ['s', 'と'], ['d', 'し'], ['f', 'は'], ['g', 'き'], ['h', 'く'], ['j', 'ま'], ['k', 'の'], ['l', 'り'], [';', 'れ'], [':', 'け'], [']', 'む']],
  [['z', 'つ'], ['x', 'さ'], ['c', 'そ'], ['v', 'ひ'], ['b', 'こ'], ['n', 'み'], ['m', 'も'], [',', 'ね'], ['.', 'る'], ['/', 'め'], ['\\', 'ろ']]
];
export const KANA_OF = Object.fromEntries(KANA_KEYS.flat());
export function keyboardHtml(esc, opts = {}) {
  const only = opts.letters; // 英字の段だけ（数字の段を省く）
  const rows = only ? KANA_KEYS.slice(1) : KANA_KEYS;
  return `<div class="kana-kb${opts.small ? ' sm' : ''}" aria-label="キーボード（かなの刻印つき）">${rows.map((r, i) => `<div style="padding-left:${(only ? i : Math.max(0, i - 1)) * 10}px">${r.map(([e, k]) => `<span class="key"><i>${esc(e.toUpperCase())}</i><b>${esc(k)}</b></span>`).join('')}</div>`).join('')}</div>`;
}
// スマホのフリック入力（12キー）：まん中＝押すだけ、左・上・右・下に払う
const FLICK = [['あ', 'いうえお'], ['か', 'きくけこ'], ['さ', 'しすせそ'], ['た', 'ちつてと'], ['な', 'にぬねの'], ['は', 'ひふへほ'], ['ま', 'みむめも'], ['や', '（ゆ）よ'], ['ら', 'りるれろ'], ['゛', ''], ['わ', 'をんー'], ['、', '。？！']];
export function flickHtml(esc) {
  const cell = ([c, r]) => {
    let L = '', U = '', R = '', D = '';
    if (c === 'や') { L = '（'; U = 'ゆ'; R = '）'; D = 'よ'; } else if (c === 'わ') { L = 'を'; U = 'ん'; R = 'ー'; } else if (c === '、') { L = '。'; U = '？'; R = '！'; } else if (r) { [L, U, R, D] = [...r]; }
    return `<span class="fk"><i class="u">${esc(U || '')}</i><i class="l">${esc(L || '')}</i><b>${esc(c)}</b><i class="r">${esc(R || '')}</i><i class="d">${esc(D || '')}</i></span>`;
  };
  return `<div class="flickpad" aria-label="フリック入力の並び">${FLICK.map(cell).join('')}</div><p class="small center soft">まん中＝押すだけ。←・↑・→・↓ に払うと、い段・う段・え段・お段。</p>`;
}
export function alphaHtml() {
  const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  return `<div class="alpha">${[...A].map((c, i) => `<span><b>${c}</b><small>${i + 1}</small></span>`).join('')}</div><p class="small center soft">小文字：${'abcdefghijklmnopqrstuvwxyz'}</p>`;
}
export function numHtml() {
  const kan = ['〇', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'], rom = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
  return `<table class="ntab"><tr><th>数</th>${kan.map((k, i) => `<td>${i}</td>`).join('')}</tr><tr><th>漢数字</th>${kan.map(k => `<td>${k}</td>`).join('')}</tr><tr><th>ローマ数字</th>${rom.map(r => `<td>${r}</td>`).join('')}</tr></table>`;
}
// 帯の「ひょう」から開く小窓の中身（タブで切り替える。中身が大きいときだけ窓の中でスクロール）
export const REF_TABS = [['g', '五十音'], ['kb', 'キーボード'], ['fl', 'フリック'], ['ab', 'ABC'], ['nm', '数字']];
export function refBody(esc) {
  const body = { g: gojuonTable(esc), kb: keyboardHtml(esc) + '<p class="small center soft">上の小さな英字は、ローマ字入力のキー。大きな字は、かな入力の刻印。</p>', fl: flickHtml(esc), ab: alphaHtml(), nm: numHtml() };
  return `<div class="tabs" role="tablist">${REF_TABS.map(([k, t], i) => `<button role="tab" data-rtab="${k}" aria-selected="${i === 0}">${t}</button>`).join('')}</div>${REF_TABS.map(([k], i) => `<div class="tabp" data-rtabp="${k}"${i ? ' hidden' : ''}>${body[k]}</div>`).join('')}`;
}
