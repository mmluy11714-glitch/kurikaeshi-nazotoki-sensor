// 音：効果音とBGMをその場で作る（Web Audio）。最初は消音。効果音とBGMは別々にオン・オフでき、設定は端末に保存
// 舞台のデータに bgm（曲ファイルの場所）があれば、作った曲の代わりにそのファイルを流す（フリー素材に差し替える口）
const KEY = 'nazo.v5.sound';
const MOOD = {
  park: { scale: [0, 2, 4, 7, 9], root: 60, bpm: 108, wave: 'triangle' },
  ship: { scale: [0, 2, 3, 5, 7, 9, 10], root: 55, bpm: 76, wave: 'sine' },
  mansion: { scale: [0, 2, 3, 5, 7, 8, 11], root: 57, bpm: 92, wave: 'square' },
  clock: { scale: [0, 2, 4, 5, 7, 9, 11], root: 62, bpm: 96, wave: 'triangle' },
  cafe: { scale: [0, 3, 5, 7, 10], root: 58, bpm: 84, wave: 'sine' },
  library: { scale: [0, 2, 3, 7, 8], root: 57, bpm: 70, wave: 'sine' }
};
export function makeSound(store) {
  const cfg = Object.assign({ se: false, bgm: false, vol: 0.5 }, store.get(KEY, {}));
  let ac = null, master = null, timer = 0, step = 0, mood = MOOD.park, file = null, el = null, nextT = 0;
  const ctx = () => { if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ac = new C(); master = ac.createGain(); master.gain.value = cfg.vol * 0.6; master.connect(ac.destination); } if (ac.state === 'suspended') ac.resume(); return ac; };
  const tone = (f, t, dur, type = 'sine', g = 0.2) => { const o = ac.createOscillator(), v = ac.createGain(); o.type = type; o.frequency.value = f; v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + 0.01); v.gain.exponentialRampToValueAtTime(0.0008, t + dur); o.connect(v); v.connect(master); o.start(t); o.stop(t + dur + 0.02); };
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  const SE = {
    ok: [[72, 0, 0.12], [76, 0.1, 0.12], [79, 0.2, 0.3]], ng: [[52, 0, 0.18, 'square', 0.08], [49, 0.15, 0.25, 'square', 0.08]],
    item: [[84, 0, 0.08], [88, 0.07, 0.08], [91, 0.14, 0.25]], door: [[45, 0, 0.12, 'square', 0.1], [57, 0.12, 0.3, 'triangle']],
    talk: [[76, 0, 0.05, 'square', 0.05]], step: [[67, 0, 0.05, 'triangle', 0.08]], good: [[72, 0, 0.2], [76, 0.18, 0.2], [79, 0.36, 0.2], [84, 0.54, 0.6]],
    key: [[52, 0, 0.09, 'square', 0.05], [79, 0.12, 0.1], [86, 0.2, 0.28]], chest: [[45, 0, 0.16, 'triangle', 0.14], [48, 0.12, 0.2, 'triangle', 0.12], [72, 0.28, 0.14], [76, 0.36, 0.14], [79, 0.44, 0.14], [84, 0.52, 0.5], [88, 0.58, 0.5, 'sine', 0.08]], gate: [[36, 0, 0.5, 'triangle', 0.16], [40, 0.9, 0.7, 'triangle', 0.12]],
    dawn: [[60, 0, 1.6, 'sine', 0.08], [67, 0, 0.3], [72, 0.2, 0.3], [76, 0.4, 0.3], [79, 0.6, 0.35], [77, 0.85, 0.2], [79, 1.02, 0.25], [84, 1.2, 1.1], [88, 1.24, 1.1, 'sine', 0.07]],
    bad: [[60, 0, 0.3, 'triangle'], [56, 0.28, 0.3, 'triangle'], [53, 0.56, 0.7, 'triangle']]
  };
  function play(name) { if (!cfg.se || !ctx()) return; const t = ac.currentTime + 0.01; (SE[name] || []).forEach(([m, dt, d, w, g]) => tone(hz(m), t + dt, d, w || 'sine', g || 0.15)); }
  function tick() {
    if (!ac) return; const beat = 60 / mood.bpm / 2;
    while (nextT < ac.currentTime + 0.3) {
      const s = mood.scale, bar = Math.floor(step / 8);
      if (step % 8 === 0) tone(hz(mood.root - 12 + s[(bar * 3) % s.length]), nextT, beat * 7, 'sine', 0.07);
      if (step % 2 === 0 || (step * 7) % 5 === 1) { const k = (step * 5 + bar * 3 + (step % 3)) % s.length; tone(hz(mood.root + s[k] + (step % 16 > 11 ? 12 : 0)), nextT, beat * 1.6, mood.wave, mood.wave === 'square' ? 0.03 : 0.06); }
      nextT += beat; step++;
    }
  }
  function startBgm() {
    stopBgm(); if (!cfg.bgm) return;
    if (file) { el = new Audio(file); el.loop = true; el.volume = cfg.vol; el.play().catch(() => {}); return; }
    if (!ctx()) return; nextT = ac.currentTime + 0.05; step = 0; timer = setInterval(tick, 120);
  }
  function stopBgm() { clearInterval(timer); timer = 0; if (el) { el.pause(); el = null; } }
  return {
    cfg: () => ({ ...cfg }),
    set(o) { Object.assign(cfg, o); store.set(KEY, cfg); if (master) master.gain.value = cfg.vol * 0.6; if (el) el.volume = cfg.vol; if ('bgm' in o) cfg.bgm ? startBgm() : stopBgm(); },
    scene(st) { mood = MOOD[st && st.id] || MOOD.park; file = st && st.bgm ? st.bgm : null; if (cfg.bgm) startBgm(); },
    play, stop: stopBgm
  };
}
