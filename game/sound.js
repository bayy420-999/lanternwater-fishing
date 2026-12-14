'use strict';
// Lanternwater sound: synthesized WebAudio effects, no audio assets.

// ---------- sound (synthesized, no assets) ----------
let audio = null;
function beep(freq, dur, type, gain, slideTo) {
  if (S.muted) return;
  try {
    if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === 'suspended') audio.resume();
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = type || 'sine'; o.frequency.value = freq;
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, audio.currentTime + dur);
    g.gain.setValueAtTime(gain || 0.08, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + dur);
    o.connect(g).connect(audio.destination);
    o.start(); o.stop(audio.currentTime + dur);
  } catch (e) { /* sound is optional */ }
}
const sfx = {
  cast() { beep(620, 0.28, 'sine', 0.05, 180); },
  splash() { beep(240, 0.22, 'triangle', 0.09, 90); },
  bite() { beep(1180, 0.12, 'square', 0.05); setTimeout(() => beep(1180, 0.12, 'square', 0.05), 130); },
  hook() { beep(880, 0.16, 'triangle', 0.09, 1320); },
  perfect() { [880, 1174, 1568].forEach((f, i) => setTimeout(() => beep(f, 0.18, 'triangle', 0.09), i * 80)); },
  contract() { [784, 1046, 1318].forEach((f, i) => setTimeout(() => beep(f, 0.2, 'sine', 0.08), i * 95)); },
  reel() { beep(1900, 0.03, 'square', 0.02); },
  snap() { beep(1500, 0.3, 'sawtooth', 0.07, 140); },
  coin() { beep(1320, 0.1, 'sine', 0.07); setTimeout(() => beep(1760, 0.16, 'sine', 0.07), 90); },
  buy() { beep(990, 0.1, 'triangle', 0.08); setTimeout(() => beep(1480, 0.18, 'triangle', 0.08), 80); },
  deny() { beep(220, 0.18, 'square', 0.05, 180); },
};
