// 文字のきまりは data/tables_kana.json の rules と gojuon で1か所に固定する
export function makeKana(tables) {
  const G = tables.gojuon;
  const idx = new Map(G.map((c, i) => [c, i]));
  const chars = w => [...w];
  const gi = c => (idx.has(c) ? idx.get(c) : -1);
  const shift = (w, k) => chars(w).map(c => G[((gi(c) + k) % G.length + G.length) % G.length]).join('');
  const ok = w => chars(w).every(c => idx.has(c));
  const sortKey = w => chars(w).sort().join('');
  const rows = tables.coordRows;
  const toCoord = c => { for (let r = 0; r < rows.length; r++) { const k = chars(rows[r]).indexOf(c); if (k >= 0) return [r + 1, k + 1]; } return null; };
  const fromCoord = (r, k) => { const row = rows[r - 1]; if (!row) return null; const c = chars(row)[k - 1]; return c && c !== '・' ? c : null; };
  return { G, chars, gi, shift, ok, sortKey, toCoord, fromCoord, rules: tables.rules };
}
// 本編の答えは、濁点・小さい字なしで書いてある。「おおぐま」と入れても「おおくま」と同じ言葉として受け付ける
export const plain = s => String(s || '').normalize('NFD').replace(/[\u3099\u309a]/g, '').normalize('NFC').replace(/[ぁぃぅぇぉっゃゅょゎ]/g, c => String.fromCharCode(c.charCodeAt(0) + 1));
// 入力の正規化：NFKC → 空白・記号を除く → カタカナをひらがなに
export function normalize(s) {
  return String(s || '').normalize('NFKC')
    .replace(/[\u30a1-\u30f6]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60))
    .replace(/[\s　「」『』。、.,!?！？・ー-]/g, '').toLowerCase();
}
