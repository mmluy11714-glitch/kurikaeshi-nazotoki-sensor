// 通知の並べ直し：届いた通知を時刻の順に並べ、送り主の最初の字を読む
import { okLen } from './_util.js';
const pad = x => String(x).padStart(2, '0');
export default {
  id: 'tsuchi', name: '通知', tier: 'small', ok: okLen(3, 5),
  gen(ans, R, { K, dict }) {
    const A = K.chars(ans); let t = R.int(7 * 60, 9 * 60); const rows = [];
    for (const c of A) { const w = R.pick(dict.list.filter(e => K.chars(e.kana)[0] === c)); if (!w) return null; t += R.int(3, 70); rows.push({ who: w.kana + 'さん', at: `${Math.floor(t / 60)}:${pad(t % 60)}`, m: t }); }
    return { rows: R.shuffle(rows) };
  },
  solve: d => [d.rows.slice().sort((a, b) => a.m - b.m).map(r => [...r.who][0]).join('')],
  hints: () => ['通知は、届いた順に並んでいない。', '時刻の早い順に並べ直す。', '送り主の名前の最初の字を、早い順に読む。'],
  view: (d, h) => `<p class="small" style="font-size:13px;margin:2px 0 4px">届いた通知を時刻の早い順に並べ、送り主の名前の最初の字を読む。</p><div class="notis">${d.rows.map((r, i) => h.share(i) ? `<div class="noti"><b><img src="assets/art/puzzle/envelope.webp" alt="" style="width:26px;height:20px;vertical-align:-4px;margin-right:6px;object-fit:contain">${h.esc(r.who)}</b><span>${r.at}</span><p>メッセージが届きました</p></div>` : '<div class="small">（ほかの人の画面）</div>').join('')}</div>`
};
