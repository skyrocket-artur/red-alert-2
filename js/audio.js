// Весь звук синтезируется: эффекты, музыка (три собственные темы) и диктор через голос устройства.
(() => {
const AF = globalThis.AF; let ac, out, sfx, mus, nb, rev;
const A = AF.audio = { on: { sfx: 1, mus: 1, voice: 1 }, heat: 0, track: 0, live: 0 };
A.start = () => {
  if (ac) { if (ac.state !== 'running') ac.resume().catch(() => {}); return; }
  const C = window.AudioContext || window.webkitAudioContext; if (!C) return; try { ac = new C(); } catch (e) { return; }
  out = ac.createDynamicsCompressor(); out.threshold.value = -14; out.ratio.value = 5; out.connect(ac.destination); sfx = ac.createGain(); sfx.connect(out); mus = ac.createGain(); mus.connect(out);
  nb = ac.createBuffer(1, ac.sampleRate * 1.5, ac.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const ib = ac.createBuffer(2, ac.sampleRate * 1.6, ac.sampleRate); for (let c = 0; c < 2; c++) { const q = ib.getChannelData(c); for (let i = 0; i < q.length; i++) q[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / q.length, 3); } rev = ac.createConvolver(); rev.buffer = ib; const rg = ac.createGain(); rg.gain.value = .22; rev.connect(rg); rg.connect(mus);
  A.vol(); ac.resume().catch(() => {}); A.live = 1; nt = ac.currentTime + .1; setInterval(sched, 60);
};
A.vol = () => { if (!ac) return; sfx.gain.value = A.on.sfx ? .75 : 0; mus.gain.value = A.on.mus ? .34 : 0; };
A.sleep = v => { if (ac) v ? ac.suspend().catch(() => {}) : ac.resume().catch(() => {}); };
const env = (g, t, a, v, d) => { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, v), t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); };
const noise = (t, v, d, f, f2, type = 'lowpass', q = 1, to = sfx, pan = 0) => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = nb; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(Math.max(30, f2), t + d); env(g, t, .003, v, d); s.connect(b); b.connect(g); route(g, to, pan); s.start(t, Math.random()); s.stop(t + d + .05); };
const tone = (t, v, d, f, f2, type = 'sine', to = sfx, pan = 0, a = .004) => { const s = ac.createOscillator(), g = ac.createGain(); s.type = type; s.frequency.setValueAtTime(f, t); s.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + d); env(g, t, a, v, d); s.connect(g); route(g, to, pan); s.start(t); s.stop(t + a + d + .05); };
const route = (g, to, pan) => { if (pan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = Math.max(-.8, Math.min(.8, pan)); g.connect(p); p.connect(to); } else g.connect(to); };
const last = {}; let busy = 0, bt = 0;
A.play = (k, v = 1, pan = 0) => {
  if (!ac || ac.state !== 'running' || !A.on.sfx || v < .04) return; const t = ac.currentTime; const gap = { bullet: .045, flame: .1, shell: .05, boom: .06, hit: .06, dig: .4 }[k] ?? .03; if (t - (last[k] || 0) < gap) return; last[k] = t; if (t - bt > .1) { bt = t; busy = 0; } if (busy++ > 7) return;
  const r = .9 + Math.random() * .2;
  ({
    bullet() { noise(t, .22 * v, .07, 3800 * r, 900, 'bandpass', 1.2, sfx, pan); tone(t, .1 * v, .05, 260 * r, 90, 'square', sfx, pan); },
    shell() { noise(t, .5 * v, .22, 1800 * r, 160, 'lowpass', 1, sfx, pan); tone(t, .5 * v, .2, 150 * r, 42, 'sine', sfx, pan); },
    rocket() { noise(t, .3 * v, .5, 700, 3200 * r, 'bandpass', 1.5, sfx, pan); },
    mortar() { tone(t, .6 * v, .25, 110 * r, 38, 'sine', sfx, pan); noise(t, .3 * v, .15, 900, 200, 'lowpass', 1, sfx, pan); },
    rail() { tone(t, .22 * v, .35, 1900 * r, 180, 'sawtooth', sfx, pan); noise(t, .3 * v, .18, 6000, 900, 'bandpass', 2, sfx, pan); tone(t, .3 * v, .2, 90, 40, 'sine', sfx, pan); },
    hook() { tone(t, .2 * v, .12, 900 * r, 2400, 'triangle', sfx, pan); noise(t, .25 * v, .08, 5000, 2000, 'highpass', 1, sfx, pan); },
    flame() { noise(t, .22 * v, .28, 900 * r, 300, 'lowpass', 1, sfx, pan); },
    hit() { noise(t, .4 * v, .3, 1300 * r, 90, 'lowpass', 1, sfx, pan); tone(t, .3 * v, .22, 90 * r, 35, 'sine', sfx, pan); },
    boom() { noise(t, .85 * v, .9, 1500 * r, 50, 'lowpass', 1, sfx, pan); tone(t, .75 * v, .5, 80 * r, 26, 'sine', sfx, pan); noise(t + .12, .25 * v, .5, 3000, 400, 'bandpass', .7, sfx, pan); },
    tap() { tone(t, .1, .04, 700, 520, 'triangle'); }, ok() { tone(t, .12, .06, 520, 520, 'square'); tone(t + .07, .12, .09, 780, 780, 'square'); }, no() { tone(t, .16, .12, 190, 130, 'square'); },
    sel() { noise(t, .12, .05, 2600, 1800, 'bandpass', 4); tone(t + .02, .09, .07, 420 * r, 470 * r, 'square'); }, go() { noise(t, .12, .05, 2600, 1800, 'bandpass', 4); tone(t + .02, .09, .05, 360 * r, 360, 'square'); tone(t + .08, .09, .07, 540 * r, 540, 'square'); },
    atk() { tone(t, .1, .06, 300 * r, 300, 'sawtooth'); tone(t + .07, .1, .1, 450 * r, 380, 'sawtooth'); }, place() { tone(t, .5, .25, 95, 40); noise(t, .3, .25, 900, 150); for (let i = 0; i < 3; i++) noise(t + .15 + i * .11, .14, .05, 3500, 2500, 'bandpass', 5); },
    ready() { [523, 659, 784].forEach((f, i) => tone(t + i * .08, .13, .16, f, f, 'triangle')); }, alarm() { for (let i = 0; i < 2; i++) tone(t + i * .22, .16, .18, 620, 460, 'sawtooth'); }, cash() { tone(t, .06, .06, 1300, 1600, 'triangle'); },
    bell() { for (const [m, g] of [[1, .5], [2.02, .3], [2.74, .22], [3.76, .14], [5.4, .08]]) tone(t, g * v, 3.2, 98 * m, 97 * m, 'sine'); }, sun() { tone(t, .3, 4, 120, 480, 'sawtooth'); noise(t, .35, 4, 400, 4000, 'bandpass', 2); },
    win() { [392, 523, 659, 784, 1047].forEach((f, i) => { tone(t + i * .13, .2, .5, f, f, 'sawtooth'); tone(t + i * .13, .2, .5, f / 2, f / 2, 'triangle'); }); }, lose() { [330, 294, 247, 196].forEach((f, i) => tone(t + i * .24, .22, .5, f, f * .97, 'sawtooth')); },
  })[k]?.();
};
// ---------- музыка: пошаговый секвенсор ----------
const mt = n => 440 * Math.pow(2, (n - 69) / 12); let step = 0, nt = 0, bar = 0;
const TK = [
  { bpm: 116, root: 38, ch: [0, 0, -4, -2, 0, 3, -5, -2], bass: [1, 0, 1, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1], lead: [[0, 7, 10, 12], [15, 14, 12, 10], [8, 12, 15, 12], [10, 9, 5, 7]], drum: 'march' },
  { bpm: 98, root: 40, ch: [0, 5, 0, -2, 0, 5, 3, 7], bass: [1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 1, 0], lead: [[12, 10, 7, 3], [5, 8, 12, 8], [7, 3, 0, 3], [10, 14, 17, 14]], drum: 'half' },
  { bpm: 132, root: 36, ch: [0, 0, 1, 1, 0, 0, -2, -4], bass: [1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 1, 0], lead: [[0, 3, 7, 6], [12, 10, 7, 3], [1, 5, 8, 13], [10, 7, 6, 3]], drum: 'drive' },
];
const syn = (t, f, d, v, type, cut, det = 0, wet = 0) => { const o = ac.createOscillator(), b = ac.createBiquadFilter(), g = ac.createGain(); o.type = type; o.frequency.value = f; o.detune.value = det; b.type = 'lowpass'; b.Q.value = 5; b.frequency.setValueAtTime(cut, t); b.frequency.exponentialRampToValueAtTime(cut * .3, t + d); env(g, t, .008, v, d); o.connect(b); b.connect(g); g.connect(mus); if (wet) g.connect(rev); o.start(t); o.stop(t + d + .1); };
const sched = () => {
  if (!ac || ac.state !== 'running') return; if (!A.on.mus) { nt = ac.currentTime + .1; return; } if (nt < ac.currentTime - .5) nt = ac.currentTime + .05;
  while (nt < ac.currentTime + .25) {
    const k = TK[A.track % 3], s16 = 60 / k.bpm / 4, s = step % 16, H = A.heat, r = k.root + k.ch[bar % 8], t = nt;
    if (k.bass[s]) syn(t, mt(r), s16 * 1.4, .34, 'sawtooth', 380 + H * 700); if (s === 0) { for (const n of [12, 19, 24 + (k.ch[bar % 8] === 3 || k.ch[bar % 8] === -4 ? 4 : 3)]) syn(t, mt(r + n), s16 * 15, .05, 'sawtooth', 700 + H * 500, n - 15, 1); }
    const D = k.drum, kick = D === 'march' ? s % 4 === 0 : D === 'half' ? s === 0 || s === 6 : s % 4 === 0 || s === 14, sn = D === 'half' ? s === 8 : s === 4 || s === 12 || (D === 'march' && (s === 15 || s === 7) && H > .3); if (H > .12 || bar % 8 > 1) { if (kick) tone(t, .75, .16, 130, 40, 'sine', mus); if (sn) { noise(t, .28, .14, 3200, 1200, 'bandpass', .8, mus); tone(t, .15, .08, 210, 150, 'triangle', mus); } if (s % 2 === 0 || H > .5) noise(t, .07 + H * .05, .035, 9000, 7000, 'highpass', 1, mus); if (s % 8 === 6) noise(t, .1, .1, 1500, 1400, 'bandpass', 12, mus); }
    if ((bar >> 2) % 2 === 1 || H > .55) { const L = k.lead[bar % 4]; if (s % 4 === 0 && !(s === 12 && bar % 2)) { const n = k.root + 24 + L[s / 4]; syn(t, mt(n), s16 * 3.6, .12 + H * .04, 'sawtooth', 1600 + H * 1200, -6, 1); syn(t, mt(n), s16 * 3.6, .1, 'square', 1100, 7, 1); } }
    if (bar % 16 > 9 && s % 2 === 1) syn(t, mt(k.root + 36 + [0, 3, 7, 10][(s >> 1) % 4]), s16, .045, 'square', 2400, 0, 1);
    nt += s16; if (++step % 16 === 0) { bar++; if (bar % 48 === 0 && A.mode !== 'menu') A.track++; }
  }
  A.heat = Math.max(0, A.heat - .004);
};
// ---------- диктор ----------
let voice, vt = 0; A.say = (s, pri) => { if (!A.on.voice || !window.speechSynthesis) return; const n = Date.now(); if (!pri && n - vt < 3500) return; vt = n; try { const S = speechSynthesis; if (!voice) voice = S.getVoices().find(v => v.lang.startsWith('ru')); if (!voice && S.getVoices().length) return; if (S.speaking && !pri) return; if (pri) S.cancel(); const u = new SpeechSynthesisUtterance(s); u.lang = 'ru-RU'; if (voice) u.voice = voice; u.rate = 1.08; u.pitch = .85; u.volume = .9; S.speak(u); } catch (e) {} };
})();
