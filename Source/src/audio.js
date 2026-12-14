// Fully synthesised audio (no files, no copyright). Works silently if WebAudio is unavailable.
let ac = null, master, gMusic, gSfx, gAmb, nodesStarted = false, musicTimer = 0, vol = { music: .5, sfx: .7, ambient: .5 }, running = true;
export function setVolumes(v) { vol = v; if (gMusic) { gMusic.gain.value = v.music * .55; gSfx.gain.value = v.sfx; gAmb.gain.value = v.ambient * .6; } }
export function initAudio() {
  if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
  try {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C();
    master = ac.createGain(); master.gain.value = .9; master.connect(ac.destination);
    gMusic = ac.createGain(); gSfx = ac.createGain(); gAmb = ac.createGain(); [gMusic, gSfx, gAmb].forEach(g => g.connect(master)); setVolumes(vol);
    startAmbient(); startMusic();
  } catch (e) { ac = null; }
}
export function suspendAudio(on) { running = !on; if (ac) { if (on) ac.suspend(); else ac.resume(); } }
function noiseBuf(sec) { const b = ac.createBuffer(1, ac.sampleRate * sec, ac.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) { l = l * .97 + (Math.random() * 2 - 1) * .03; d[i] = l * 6; } return b; }
function startAmbient() {
  const src = ac.createBufferSource(); src.buffer = noiseBuf(4); src.loop = true; const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 520; const g = ac.createGain(); g.gain.value = .35;
  const lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = .11; lg.gain.value = .22; lfo.connect(lg); lg.connect(g.gain); lfo.start(); src.connect(f); f.connect(g); g.connect(gAmb); src.start();
  const s2 = ac.createBufferSource(); s2.buffer = noiseBuf(3); s2.loop = true; const f2 = ac.createBiquadFilter(); f2.type = 'highpass'; f2.frequency.value = 2500; const g2 = ac.createGain(); g2.gain.value = .02; s2.connect(f2); f2.connect(g2); g2.connect(gAmb); s2.start();
  window.__rainGain = g2; nodesStarted = true;
}
export function setRain(a) { if (window.__rainGain && ac) window.__rainGain.gain.setTargetAtTime(.02 + a * .12, ac.currentTime, .5); }
const SC = [0, 2, 4, 7, 9, 12, 14, 16, 19]; // calm pentatonic
function startMusic() {
  const base = 196; let step = 0;
  const tick = () => {
    if (!ac || !running) return;
    const t = ac.currentTime;
    if (step % 8 === 0) { const root = [0, -3, -5, -2][(step / 8) % 4 | 0]; [0, 7, 12].forEach(iv => pad(base * Math.pow(2, (root + iv) / 12) / 2, t, 7)); }
    if (Math.random() < .62) { const n = SC[(Math.random() * SC.length) | 0]; tone(base * 2 * Math.pow(2, n / 12), t + Math.random() * .15, 1.8, .12, 'sine', gMusic); }
    step++;
  };
  musicTimer = setInterval(tick, 900);
}
function pad(f, t, d) { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.05, t + 2.5); g.gain.linearRampToValueAtTime(0, t + d); o.connect(g); g.connect(gMusic); o.start(t); o.stop(t + d + .1); }
function tone(f, t, d, v, type, dst, f2) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(dst || gSfx); o.start(t); o.stop(t + d + .05); }
function burst(t, d, v, freq, type) { const s = ac.createBufferSource(); s.buffer = noiseBuf(1); const f = ac.createBiquadFilter(); f.type = type || 'bandpass'; f.frequency.value = freq || 1200; const g = ac.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(f); f.connect(g); g.connect(gSfx); s.start(t); s.stop(t + d + .05); }
const last = {};
export function sfx(n) {
  if (!ac || !running) return; const t = ac.currentTime; if (last[n] && t - last[n] < .06) return; last[n] = t;
  switch (n) {
    case 'click': tone(660, t, .06, .12, 'triangle'); break;
    case 'pickup': tone(520, t, .1, .2, 'sine'); tone(780, t + .07, .14, .18, 'sine'); break;
    case 'cast': burst(t, .25, .35, 2400, 'highpass'); tone(300, t, .2, .06, 'sine', 0, 700); break;
    case 'reel': burst(t, .12, .12, 900); break;
    case 'splash': burst(t, .35, .4, 700, 'lowpass'); break;
    case 'build': tone(120, t, .15, .5, 'square', 0, 70); burst(t, .1, .3, 400); break;
    case 'craft': tone(440, t, .07, .15, 'square'); tone(550, t + .08, .07, .15, 'square'); tone(660, t + .16, .1, .15, 'square'); break;
    case 'eat': burst(t, .08, .5, 1800); burst(t + .12, .08, .5, 1500); burst(t + .24, .08, .4, 1700); break;
    case 'drink': for (let i = 0; i < 3; i++) tone(300 + i * 40, t + i * .12, .1, .22, 'sine', 0, 150); break;
    case 'shark': tone(90, t, .8, .5, 'sawtooth', 0, 45); break;
    case 'dmg': tone(180, t, .25, .45, 'sawtooth', 0, 70); burst(t, .15, .4, 500); break;
    case 'mission': [523, 659, 784, 1046].forEach((f, i) => tone(f, t + i * .12, .35, .22, 'triangle')); break;
    case 'level': [392, 523, 659, 784, 1046].forEach((f, i) => tone(f, t + i * .09, .4, .22, 'triangle')); break;
    case 'bite': tone(900, t, .12, .3, 'square'); break;
    case 'hit': burst(t, .1, .6, 300); tone(140, t, .1, .4, 'square', 0, 80); break;
    case 'err': tone(200, t, .15, .25, 'square'); tone(150, t + .12, .18, .25, 'square'); break;
    case 'chop': burst(t, .08, .6, 500); tone(100, t, .08, .45, 'square', 0, 70); break;
    case 'radio': for (let i = 0; i < 6; i++) tone(600 + Math.random() * 900, t + i * .08, .07, .12, 'square'); burst(t, .6, .2, 3000, 'highpass'); break;
  }
}
