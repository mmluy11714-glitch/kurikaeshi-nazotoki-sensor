// 裏の読み方の部品：札を取る順（ORD）と、言葉のどの字を読むか（CH）。舞台ごとの追加の読み方は、この2つと文（謎めいた一言・ヒント1）で作る
const ORD = {
  up: { no: k => k + 1, t: '札を番号の小さい順に取り' },
  down: { no: (k, L) => L - k, t: '札を番号の大きいほうから順に取り' },
  zig: { no: (k, L) => (k % 2 ? L - (k - 1) / 2 : k / 2 + 1), t: '札を番号の順に並べて、1番、いちばん大きい番号、2番……と両端から交互に取り' },
  tide: { no: (k, L) => { const h = Math.ceil(L / 2); return k < h ? k * 2 + 1 : (k - h) * 2 + 2; }, t: '奇数の番号の札を小さい順に、つづけて偶数の番号の札を小さい順に取り' },
  swap: { no: (k, L) => (k % 2 ? k : k + 2 <= L ? k + 2 : k + 1), t: '札を番号の順に並べて、1番と2番、3番と4番を入れ替えて（5番は、そのまま）取り' },
  spin: { no: (k, L) => (k + 1) % L + 1, t: '札を2番から順に取り、最後に1番の札を取って' }
};
const CH = {
  first: { ch: w => w[0], t: 'はじめの字' }, last: { ch: w => w[w.length - 1], t: '最後の字' }, second: { ch: w => w[1], t: '2文字目' },
  nth: { ch: (w, no) => w[no - 1], t: '『番号と同じ数』文字目（1番なら1文字目、2番なら2文字目）' }, nthBack: { ch: (w, no) => w[w.length - no], t: '『うしろから、番号と同じ数』文字目（1番なら最後の字、2番ならその1つ前）' },
  alt: { ch: (w, no) => (no % 2 ? w[0] : w[w.length - 1]), t: '、奇数の番号ならはじめの字、偶数の番号なら最後の字' }
};
// 舞台データの more：{ 読み方の名前: { ord, ch, say（箱の中の一言）, hint（ヒント1）} } を、rules・rule・open・finalHints・how に足す
export function withReads(C) {
  if (!C || !C.more) return { ...C, openBy: {} };
  const o = { ...C, rules: { ...C.rules }, rule: { ...C.rule }, finalHints: { ...C.finalHints }, how: { ...C.how }, openBy: {} };
  const tail = C.tail || (Object.values(C.how)[0].match(/字を(?:順に)?読むと、?(.+)$/) || [])[1] || '本当の答えになる。';
  for (const [id, m] of Object.entries(C.more)) {
    const O = ORD[m.ord], H = CH[m.ch], step = `${O.t}、言葉の${H.t}を読む`.replace('言葉の、奇', '言葉は、奇').replace(/札/g, C.tagWord || '札');
    o.rules[id] = { no: (k, B) => O.no(k, B.length), ch: H.ch }; o.rule[id] = m.say; o.finalHints[id] = [m.hint, step + '。'];
    o.how[id] = `「${m.say}」とは、${step}ことだった。すると、${tail}`;
    o.openBy[id] = C.open.hard.concat([`下に、小さな字。「${step}こと」`]);
  }
  return o;
}
