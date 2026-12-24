// AI（任意）。キーが無ければ一切通信しない。使えなければ null を返し、ゲームはそのまま続く
// 謎の生成と検算には使わない。使い道：①物語の追加 ②間違えた答えへのひとこと ③登場人物の反応
export function makeAI(store) {
  const KEY = 'nazo.v3.ai';
  let model = null;
  const cfg = () => store.get(KEY, { use: 'none', key: '' });
  const on = () => { const c = cfg(); return c.use === 'gemini' && !!c.key; };
  async function pickModel(key, force) {
    if (model && !force) return model;
    const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models?key=' + encodeURIComponent(key));
    if (!r.ok) throw new Error('list ' + r.status);
    const j = await r.json();
    const ms = (j.models || []).filter(m => (m.supportedGenerationMethods || []).includes('generateContent')).map(m => m.name);
    const score = n => (/flash/.test(n) ? 4 : 0) + (/(preview|exp|lite|tts|image|audio|live)/.test(n) ? -6 : 0) + (parseFloat((n.match(/(\d+(\.\d+)?)/) || [0, 0])[1]) || 0) / 10;
    ms.sort((a, b) => score(b) - score(a));
    if (!ms.length) throw new Error('no model');
    return (model = ms[0]);
  }
  async function call(prompt) {
    if (!on()) return null;
    const c = cfg();
    for (let i = 0; i < 2; i++) {
      try {
        const m = await pickModel(c.key, i > 0);
        const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 15000);
        const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/${m}:generateContent?key=${encodeURIComponent(c.key)}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctl.signal, body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }) });
        clearTimeout(to);
        if (r.status === 404) { model = null; continue; }
        if (!r.ok) return null;
        const t = (await r.json())?.candidates?.[0]?.content?.parts?.map(x => x.text || '').join('').trim();
        return t ? t.slice(0, 200) : null;
      } catch (e) { if (i > 0) return null; model = null; }
    }
    return null;
  }
  return {
    KEY, cfg, on,
    save: v => store.set(KEY, v),
    async test() {
      const c = cfg(); if (c.use !== 'gemini' || !c.key) return 'AIは使わない設定になっている。';
      try { return '使える。モデル：' + (await pickModel(c.key, true)).replace('models/', ''); }
      catch (e) { return 'つながらなかった。claude.ai のページからは外へ通信できない。GitHub Pages などに置いた版なら使える。AIなしでもそのまま遊べる。'; }
    },
    wrongHint: (p, input, title, typeName) => call(`あなたは謎解きゲーム「${title}」の案内役です。プレイヤーが謎に「${input}」と答えましたが不正解です。正解は「${p.answer}」です。正解の言葉や文字は絶対に書かず、何を見落としていそうかを、やさしい日本語で40字以内の1文で伝えてください。謎の種類：${typeName}。用意されたヒント：${p.hints.join(' / ')}`),
    extraStory: title => call(`謎解きゲームの物語「${title}」の雰囲気で、冒頭に足す短い一節を2文で書いてください。答えや謎の内容には触れないこと。`),
    react: (title, event) => call(`謎解きゲーム「${title}」の登場人物として、プレイヤーが「${event}」したことに一言だけ反応してください（30字以内）。答えには触れないこと。`)
  };
}
