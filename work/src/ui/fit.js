// 短い言葉（札の名前・見出し）は、言葉の途中で改行しない：言葉のまとまりごとに折り返し、入りきらないときは字を小さくする
const SEG = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter('ja', { granularity: 'word' }) : null;

export function softWrap(root) {
  if (!SEG || !root || !root.querySelectorAll) return;
  root.querySelectorAll('.tileM .nm, .pane .card header h3, .place h3, .pager .lbl .pl, .arrcard small').forEach(el => {
    if (el.dataset.sw || el.children.length) return;
    const t = el.textContent; if (!t || t.length > 40) return;
    el.dataset.sw = '1'; el.textContent = '';
    for (const { segment } of SEG.segment(t)) {
      const s = document.createElement('span'); s.style.whiteSpace = 'nowrap'; s.style.display = 'inline-block'; s.textContent = segment; el.appendChild(s);
    }
  });
  // 1つの言葉が枠より長いときは、字を小さくして収める（最小8px）
  root.querySelectorAll('.tileM .nm').forEach(el => {
    let fs = parseFloat(getComputedStyle(el).fontSize) || 11, n = 0;
    while (n++ < 8 && fs > 8 && [...el.children].some(c => c.offsetWidth > el.clientWidth + 1)) { fs -= 0.5; el.style.fontSize = fs + 'px'; }
  });
}
