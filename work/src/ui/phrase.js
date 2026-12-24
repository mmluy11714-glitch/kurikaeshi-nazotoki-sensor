// 文の改行位置を決める：文節の切れ目だけで折り返す。ブラウザ任せにすると、端末によって言葉の途中や、かぎかっこと助詞の間で折れるため。
const SEG = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter('ja', { granularity: 'word' }) : null;
const KANJI = /[\u3400-\u9fff々〆ヶ]/, HIRA = /[ぁ-ゖ]/, KATA = /[ァ-ヺー]/, NUM = /[0-9０-９A-Za-zＡ-Ｚａ-ｚ.+\-×%:／/]/, OPEN = /[「『（(【〈《“]/, CLOSE = /[」』）)】〉》”]/, STOP = /[、。，．！？!?]/, DASH = /[…―—‥]/;
const NOHEAD = /[ぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮー々、。，．！？!?」』）)】〉》”・：；:;…―—‥〜～]/;
// 前の言葉につく言葉（この前では折らない）
const FUNC = new Set('は が を に へ と で の も や か ね よ な わ さ ぞ ぜ し て た だ ば ん ず ぬ う よう です ます でし まし ました でした だっ だった だろう でしょう でしょ なら なく なくて ない なかっ なかった なけれ ません ませ たい たく たかっ たがる られ られる れ れる せ せる させ させる そう そうだ らしい らしく みたい みたいな ようだ ような ように から まで より だけ しか ほど ぐらい くらい など なんて こそ さえ すら ずつ ばかり のに ので けど けれど けれども ながら つつ たり だり ても でも とも には では とは への との からは までは にも へは へも よりも って という といった として について によって による ため ごと たち さん くん ちゃん さま 中 後 前 上 下 内 外 用 目 的 性 たら だら なり やら とか かも かしら っけ ぬける つけ きれ すぎ すぎる にくい やすい づらい がち っぽい め'.split(' '));
// 「〜て」「〜で」のあとについて、ひとまとまりになる言葉
const AUX = /^(る|ろ|ん|と(い|く|け)|い(る|た|て|な|ま|く|っ|け|ら|れ)|く(る|れ)|き(た|て|ま)|こ(な|よ|い)|し(ま|ち)|み(る|た|て|ま|よ|な|せ)|お(く|い|き|こ)|あ(る|っ|り|げ)|ほし|もら|くださ|ちょうだい|や(る|っ|り)|の|な(い|ら|か))/;
const PART = /(は|が|を|に|へ|と|で|も|の|や|て|から|まで|より|だけ|ほど|など|しか|ば|ながら|たり|ても|でも|には|では|とは|なら|けど|ので|のに|って|という)$/;
// 動詞の頭の形（この形のあとの漢字は、続けてひとつの言葉。例：取り出す・飾り彫り・思い出）
const STEM = /[\u3400-\u9fff][りきみちしびぎじえけげせめれべねぎび]$|[思言追使買笑匂会合向払拾迷違失願争洗歌吸縫食問商狂習添揃漂住扱誘]い$/;
// 途中で折らない言葉（区切りの辞書がまちがえやすいもの）
const WHOLE = /海辺の町|うそしか|すのこ|くまのこ|きのこ|たけのこ|しろがね丸|なでおろ|もど[っるりす]|あずか|とおり|とおく|もりの|やまの|のぞ[いくきみむ]|はず[れすしむ]|かわるがわる|ひと巻き|取っ手|まわり道|くりかえ|がら[なずん]|ほど[いくけか]|水やり|でし[ょた]|はが[しすれ]|ふた口|かみ合|ことり|ひと[口言息切]|ばらばら|まるごと|ちょうちん|はさ[まみむ]|手がかり|まちが[えいうっわ]|たのし|とも[しすせっりる]|とけ[てるた]|とじ[てるたら]|のび|のぼ|なら[びべんぶ]|へこ[みんむ]|とば[しすさ]|やぐら|はげ[かてる]|にじ[んみむ]|くもり|やり[たす]|もら[えっいう]|や[んむ][でだま]|とん[でだ]|しがりや|らくがき|てがみ|はみ出|ひるがえ|へる|のる|つのり|のけ[なるて]|どけい|やわらか|いつもどおり|いつもの通り|ひとけ|ひとまわり|ひとひら|みならい|てて|て(?:ま[しすせ]|た[んよ]|ら[れっん]|るん)|っと[るら]|[^、。」』！？…\s](?:じゃ(?=[。、なあよろ])|です|だけど|だから|だがね|なんだ|なの[によか]|ねえ|ねー)/g;
const KEEP = /^(少し|もし|しかし|ただし|前|後ろ|昔|今|次|夢|花|鳥)$/, cache = new Map();

// all：なし＝短い終わりを前の行にまとめる　1＝折ってもよい所をすべて　2＝単語の継ぎ目も（「貸出｜カウンター」。枠に入らない時の控え）
export function breaks(t, all) {
  const key = (all | 0) + t; if (cache.has(key)) return cache.get(key);
  const st = new Set(), W = [];
  if (SEG) for (const s of SEG.segment(t)) { st.add(s.index); W.push([s.index, s.segment]); }
  const word = i => W.find(w => w[0] === i)?.[1] || '', prev = i => { let r = ''; for (const w of W) { if (w[0] >= i) break; r = w[1]; } return r; };
  const out = [], no = new Set(); for (const m of t.matchAll(WHOLE)) for (let i = 1; i < m[0].length; i++) no.add(m.index + i);
  for (let i = 1; i < t.length; i++) {
    const a = t[i - 1], b = t[i], h = t.slice(0, i); let ok = false;
    if (/\s/.test(b)) continue;
    if (/\s/.test(a)) ok = true;
    else if (OPEN.test(a)) ok = false;
    else if (DASH.test(b) && !DASH.test(a)) ok = STOP.test(a) || CLOSE.test(a); // 「……」は、文の頭なら次の文につける
    else if (NOHEAD.test(b)) ok = false;
    else if (DASH.test(a)) { const k = h.replace(/[…―—‥]+$/, '').slice(-1); ok = !!k && !STOP.test(k) && !OPEN.test(k) && !CLOSE.test(k); }
    else if (STOP.test(a) && /[0-9]/.test(b) && /[0-9]/.test(t[i - 2] || '')) ok = false; // 「1、2、3」は割らない
    else if (STOP.test(a)) ok = !(b === 'と' && FUNC.has(word(i) || 'と') && !/^と(て|く|き|な|こ|も|り|う|お|び|ん|ど)/.test(t.slice(i)));
    else if (OPEN.test(b)) ok = true;
    else if (CLOSE.test(a)) ok = !HIRA.test(b);
    else if (a === '・') ok = true;
    else if (NUM.test(a) || (SEG && !st.has(i))) ok = false;
    else {
      const w = word(i), p = prev(i), pp = h.slice(-6);
      if (/^[おご御]$/.test(p)) ok = false;
      else if (HIRA.test(b)) {
        const hon = /^[おご]$/.test(b) && KANJI.test(t[i + 1] || '');
        if (FUNC.has(w)) ok = false;
        else if (/[てで]$/.test(p) && AUX.test(t.slice(i))) ok = false;
        else ok = HIRA.test(a) && (PART.test(p) || (hon && !STEM.test(pp)));
      } else if (HIRA.test(a)) ok = !FUNC.has(w) || PART.test(p) ? !STEM.test(pp) || KEEP.test(p) || PART.test(p) && p.length < 3 && !KANJI.test(p) : false;
    }
    if (!ok && all === 2 && SEG && st.has(i) && !NOHEAD.test(b) && !OPEN.test(a) && !NUM.test(a) && !/\s/.test(a) && !FUNC.has(word(i)) && (KANJI.test(a) && (KATA.test(b) || HIRA.test(b) && word(i).length > 2 || KANJI.test(b) && prev(i).length > 1 && word(i).length > 1) || KATA.test(a) && !HIRA.test(b))) ok = true;
    if (ok && !no.has(i) && !(HIRA.test(a) && i - (out[out.length - 1] || 0) < 2) && !(HIRA.test(a) && /[\s「『（]/.test(t[i - 2] || ' '))) out.push(i);
  }
  if (all) for (const m of t.matchAll(/レコード(?=プレーヤー)|本に(?=はさ)/g)) if (!out.includes(m.index + m[0].length)) { out.push(m.index + m[0].length); out.sort((a, b) => a - b); } // 長いカタカナの名前は、言葉の継ぎ目でなら折ってよい
  // 最後の行が2、3字だけにならないように、短い終わりは前とまとめる
  const last = out[out.length - 1], before = out[out.length - 2] || 0;
  if (!all && last && t.length - last <= 4 && t.length - before <= 12) out.pop();
  if (cache.size > 3000) cache.clear();
  cache.set(key, out); return out;
}

const SKIP = 'svg,textarea,select,script,style,.nw,.tile,.cell,.chatlog', done = new WeakMap(), JA = /[ぁ-ゖァ-ヺ\u3400-\u9fff]/;
// 文字の入れ物：行の中の飾り（b や span）は、外側の段落とひとまとまりに数える
const owner = e => { while (e && getComputedStyle(e).display === 'inline') e = e.parentElement; return e; };
const mark = (nodes, t) => {
  const at = breaks(t, 2), mid = new Set(breaks(t, 1)), first = new Set(breaks(t)); let pos = t.length;
  for (let k = nodes.length - 1, q = at.length - 1; k >= 0; k--) {
    const n = nodes[k]; pos -= n.data.length;
    while (q >= 0 && at[q] >= pos) { const i = at[q--], o = i - pos, w = document.createElement('wbr'); if (!first.has(i)) w.className = mid.has(i) ? 'w2' : 'w3'; if (!o) n.parentNode.insertBefore(w, n); else { const r = n.splitText(o); r.parentNode.insertBefore(w, r); } }
  }
};
let epoch = 0; const wait = new Set(); // epoch：字体が読めるたびに進む　wait：まだ画面に出ていない文
const wide = e => e.clientWidth && e.scrollWidth > e.clientWidth + 1;
// 外側の枠からはみ出していないか（その文だけを見る。となりの文のはみ出しには引きずられない）
const ups = e => { const a = []; for (let p = e.parentElement; p && p !== document.body && a.length < 4; p = p.parentElement) { a.push(p); if (getComputedStyle(p).overflowX !== 'visible') break; } return a; };
const out = x => { const r = x.e.getBoundingClientRect(); return x.up.some(p => { const q = p.getBoundingClientRect(); return r.right > q.right + 1 || r.left < q.left - 1; }); };
/* 文字の折り方。上から順に、枠に入るまで試す
   1. 文の切れ目だけで折る　2. 折ってもよい所をすべて使う　3. 字を少し縮める　4. 単語の継ぎ目でも折る　5. 字をもっと縮める　6. それでも入らない時だけ、ふつうの折り返しに戻す */
export function wrapText(root) {
  if (!root || !root.querySelectorAll || root.closest && root.closest(SKIP)) return;
  const M = new Map(), tw = document.createTreeWalker(root, 4), own = new Map();
  while (tw.nextNode()) { const n = tw.currentNode, p = n.parentElement; if (!p || !n.data || p.closest(SKIP)) continue; if (!own.has(p)) own.set(p, owner(p)); const b = own.get(p); if (!b) continue; if (!M.has(b)) M.set(b, []); M.get(b).push(n); }
  const L = [];
  for (const [e, ns] of M) {
    const t = ns.map(n => n.data).join(''); if (t.trim().length < 2 || !JA.test(t)) continue;
    if (!e.clientWidth) { wait.add(e); continue; } wait.delete(e);
    const was = done.get(e), W = epoch + '/' + innerWidth + '/' + (e.parentElement ? e.parentElement.clientWidth : 0); if (was && was.t === t && was.w === W) continue;
    if (was) { e.classList.remove('jw', 'jw2', 'jw3'); if (was.old != null) e.style.fontSize = was.old; } // 枠の幅や字体が変わったら、決め直す
    const c = getComputedStyle(e); if (c.writingMode && c.writingMode !== 'horizontal-tb') continue;
    const m = { t, w: W, old: null }; done.set(e, m); L.push({ m, e, ns, t, flex: /flex|grid/.test(c.display), up: ups(e) });
  }
  for (const x of L) if (!x.flex && !x.e.querySelector('wbr')) mark(x.ns, x.t);
  for (const x of L) x.e.classList.add('jw');
  const over = x => wide(x.e) || out(x); let R = L.filter(over); if (!R.length) return;
  R.forEach(x => x.e.classList.add('jw2')); R = R.filter(over);
  R.forEach(x => { x.fs = parseFloat(getComputedStyle(x.e).fontSize); x.m.old = x.e.style.fontSize; });
  const size = (x, k) => { x.e.style.fontSize = Math.max(Math.min(x.fs, 9), x.fs * k).toFixed(2) + 'px'; }, trial = k => { R.forEach(x => size(x, k)); R = R.filter(over); };
  trial(.94); trial(.88); R.forEach(x => { x.e.classList.add('jw3'); x.e.style.fontSize = x.m.old; }); R = R.filter(over); trial(.94); trial(.88); trial(.82); trial(.76);
  R.forEach(x => { x.e.classList.remove('jw', 'jw2', 'jw3'); x.e.style.fontSize = x.m.old; });
}
// 画面に足された文を、そのつど整える（描く前に済むので、ちらつかない）
export function watchText(root) {
  // 隠れていた札は、出た時に決める
  const late = () => [...wait].forEach(e => { if (!e.isConnected) wait.delete(e); else if (e.clientWidth) wrapText(e); }); ['click', 'keyup', 'change'].forEach(k => document.addEventListener(k, late));
  if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', () => { epoch++; wrapText(root); });
  document.addEventListener('toggle', e => { if (e.target.open) wrapText(e.target); }, true); // 閉じていた物は、開いた時に決める
  wrapText(root); if (typeof MutationObserver === 'undefined') return;
  const o = new MutationObserver(ms => { const S = new Set(); ms.forEach(m => m.addedNodes.forEach(n => { const e = n.nodeType === 1 ? n : n.nodeType === 3 ? n.parentElement : null; if (e && e.tagName !== 'WBR' && e.isConnected) S.add(e); })); S.forEach(e => { if (e.isConnected) wrapText(owner(e) || e); }); o.takeRecords(); });
  o.observe(root, { childList: true, subtree: true });
}
