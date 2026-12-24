// 部屋としかけの組み替え：いつもと違うしかけが置かれた部屋で使う、どの場所にもなじむ言いかえ
// （地層は、その部屋の物と切り離せないので組み替えない）
export const SKIN = {
  clocks: { name: 'くるった置き時計', thing: '並んだ置き時計', seen: '見なれない置き時計が、いくつか並んでいる。どれも時刻がばらばらで、下の札に「進み」「おくれ」と書いてある。', th: { ask: '時計は、どれも少しずつくるっている。左から順に、本当の時刻の字を読む。' } },
  strings: { name: '小さなベル', thing: 'ベルの並んだ台', seen: '大きさのちがうベルが、台に並んでいる。そばに、短い曲の楽譜が一枚。', th: { shape: 'bell', ask: '大きさのちがうベルが並んでいる。楽譜の曲を、このベルで鳴らす。' } },
  singles: { name: '散らばった飾り', thing: '飾りの箱', seen: 'ひし形の飾りが、箱からこぼれて散らばっている。ほとんどは、色も柄も同じ相手がいる。', th: { shape: 'kite', ask: '同じ飾りが二つないものだけを、上の段の左から読む。' } },
  price: { name: 'おもちゃの控え', thing: '控えの束', seen: 'おもちゃの控えが、束になって落ちている。どの品も、コイン何枚かと引きかえだったらしい。', th: { unit: '枚', tag: '値札', bag: '引きかえた順', ask: '控えには、コインの合計しか残っていない。引きかえた順に、値札の字を読む。' } },
  lamp: { name: '色ガラスのランプ', thing: '色ガラスのランプ', seen: '色ガラスのランプと、色とりどりの字を書いた板が置いてある。', th: { ask: 'ランプをつけると、同じ色の字は見えなくなる。残る言葉は、{n}文字。' } },
  frames: { name: '題名の落ちた絵', thing: '小さな額の絵', seen: '小さな額が、いくつか立てかけてある。さかさに置かれた絵もある。', th: { ask: '小さな額の絵が並んでいる。上の2枚だけ、題名が残っている。' } },
  stars: { name: '星空の布', thing: '星空を描いた布', seen: '星空を描いた古い布が、広げてある。そばに、線を引いた札が一枚。', th: { ask: '札の線と同じ形に並ぶ星を、布の星空から探す。' } }
};
// 3つの部屋のあいだで、しかけを入れ替える（3回に2回）。物語の台詞（after）と人物は、その部屋のまま
export function mixRooms(rooms, P) {
  if (P() > 0.67) return rooms;
  const ix = P.shuffle(rooms.map((_, i) => i).filter(i => SKIN[rooms[i].mech] && !rooms[i].up)).slice(0, 3);
  if (ix.length < 3) return rooms;
  return rooms.map((r, i) => { const k = ix.indexOf(i); if (k < 0) return r; const mech = rooms[ix[(k + 1) % 3]].mech, s = SKIN[mech]; return { ...r, mech, name: s.name, thing: s.thing, th: s.th, talk: '', seen: s.seen }; });
}
