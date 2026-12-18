// Web Audio synthesis only (no audio files). Off by default; the choice is remembered (localStorage rm-sound).
// iPhone mutes web audio in silent mode unless the page asks for playback.
import { $ } from './core';

let ctx: AudioContext | null = null;
let on = false;

export const soundLive = () => on && !!ctx;

function initAudio() {
  try { const n = navigator as any; if (n.audioSession) n.audioSession.type = 'playback'; } catch (_) {}
  const AC = window.AudioContext || (window as any).webkitAudioContext;
  ctx = new AC();
}

function noiseBurst(t: number, dur: number, gain: number, freq: number) {
  const c = ctx!, b = c.createBuffer(1, c.sampleRate * dur, c.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3;
  const src = c.createBufferSource(), bp = c.createBiquadFilter(), g = c.createGain();
  src.buffer = b; bp.type = 'bandpass'; bp.frequency.value = freq; bp.Q.value = 1.2; g.gain.value = gain;
  src.connect(bp).connect(g).connect(c.destination); src.start(t);
}

function tone(f: number, dur: number, gain: number, type: OscillatorType = 'sine', t0 = 0, f2?: number) {
  const c = ctx!, t = c.currentTime + t0, o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + 0.02);
}

/** Starter crank, then a single-cylinder catch and idle. Returns its length in seconds. */
export function engine(): number {
  const c = ctx!, t0 = c.currentTime + 0.02, out = c.createGain(), lp = c.createBiquadFilter();
  lp.type = 'lowpass'; lp.frequency.value = 900; out.gain.value = 0.9; lp.connect(out).connect(c.destination);
  // starter: geared whine pulsing with each compression stroke
  const m = c.createOscillator(), mg = c.createGain(), lfo = c.createOscillator(), lg = c.createGain();
  m.type = 'sawtooth'; m.frequency.setValueAtTime(70, t0); m.frequency.linearRampToValueAtTime(105, t0 + 0.25);
  lfo.type = 'square'; lfo.frequency.value = 9; lg.gain.value = 0.035;
  mg.gain.setValueAtTime(0.0001, t0); mg.gain.exponentialRampToValueAtTime(0.045, t0 + 0.06); mg.gain.setValueAtTime(0.045, t0 + 0.82); mg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.9);
  lfo.connect(lg).connect(mg.gain); m.connect(mg).connect(lp); m.start(t0); lfo.start(t0); m.stop(t0 + 0.95); lfo.stop(t0 + 0.95);
  // exhaust pulses: a big first catch, a short rev, then the slow uneven idle
  const pulse = (t: number, a: number) => {
    const o = c.createOscillator(), g = c.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(92, t); o.frequency.exponentialRampToValueAtTime(38, t + 0.11);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(a, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
    o.connect(g).connect(lp); o.start(t); o.stop(t + 0.15);
    const n = c.createBuffer(1, c.sampleRate * 0.07, c.sampleRate), d = n.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 4;
    const b = c.createBufferSource(), f = c.createBiquadFilter(), ng = c.createGain();
    b.buffer = n; f.type = 'lowpass'; f.frequency.value = 320; ng.gain.value = a * 1.6; b.connect(f).connect(ng).connect(lp); b.start(t);
  };
  let t = t0 + 0.9, k = 0; pulse(t, 0.5);
  [0.09, 0.075, 0.065, 0.06, 0.06, 0.065, 0.075, 0.09, 0.11].forEach((iv) => { t += iv; pulse(t, 0.34); });
  while (t < t0 + 3.6) { t += 0.135 * (k % 2 ? 1.08 : 0.92); const fade = Math.min(1, (t0 + 3.6 - t) / 0.9); pulse(t, (k % 2 ? 0.22 : 0.3) * fade + 0.001); k++; }
  return 3.6;
}

// one small sound per kind of interaction, all short and quiet
const SFX = {
  reading() { tone(2093, 0.05, 0.008); },                                                        // hero reading settles: barely-there glint
  enter() { tone(523, 0.22, 0.012, 'sine', 0, 587); },                                           // a section heading arrives: faint rising breath
  lamp() { tone(1320, 0.08, 0.05); tone(1980, 0.06, 0.025, 'sine', 0.01); },                     // tell-tale lamp lights
  rocker() { noiseBurst(ctx!.currentTime, 0.02, 0.5, 2600); tone(420, 0.05, 0.06, 'triangle', 0, 260); },
  nightOn() { noiseBurst(ctx!.currentTime, 0.012, 0.25, 1800); tone(392, 0.35, 0.035, 'sine', 0.02, 523); },
  dayOn() { noiseBurst(ctx!.currentTime, 0.012, 0.25, 1800); tone(523, 0.3, 0.03, 'sine', 0.02, 392); },
  menuOpen() { tone(660, 0.12, 0.03); },
  menuClose() { tone(495, 0.1, 0.025); },
  tick() { noiseBurst(ctx!.currentTime, 0.008, 0.25, 4200); tone(1760, 0.03, 0.02); },          // taps: rows, links, buttons
  detent() { noiseBurst(ctx!.currentTime, 0.005, 0.12, 5200); },                                // ratchet click
  shift() { tone(587, 0.09, 0.03); tone(784, 0.12, 0.03, 'sine', 0.07); },                        // next trip opens
  back() { tone(784, 0.09, 0.03); tone(587, 0.12, 0.03, 'sine', 0.07); },
  shutter() { noiseBurst(ctx!.currentTime, 0.28, 0.18, 900); tone(220, 0.18, 0.012, 'sine', 0.05, 180); },
  land() { tone(330, 0.25, 0.025, 'sine', 0, 440); },                                            // hero dial lands as the lane
  flip() { noiseBurst(ctx!.currentTime, 0.015, 0.5, 2200); tone(300, 0.06, 0.06, 'triangle', 0, 180); },
  punch() { noiseBurst(ctx!.currentTime, 0.03, 0.7, 1400); tone(160, 0.12, 0.09, 'sine', 0, 70); tone(2600, 0.05, 0.012, 'sine', 0.01); },
  press() { noiseBurst(ctx!.currentTime, 0.01, 0.35, 3000); },
  on() { tone(660, 0.08, 0.06); tone(990, 0.12, 0.06, 'sine', 0.08); },
};
export type Sfx = keyof typeof SFX;

export function play(k: Sfx) {
  if (!on || !ctx) return;
  try { SFX[k](); } catch (_) {}
}

export function initSound() {
  const btn = $('sound'), label = $('sl');
  const ui = () => { btn.setAttribute('aria-pressed', String(on)); label.textContent = on ? 'SOUND ON' : 'SOUND OFF'; };
  btn.addEventListener('click', () => {
    on = !on;
    try { if (on && !ctx) initAudio(); ctx && ctx.resume(); } catch (_) { on = false; }
    ui();
    try { localStorage.setItem('rm-sound', on ? '1' : '0'); } catch (_) {}
    play('on');
  });
  // a saved "on" is restored; audio wakes on the first tap anywhere (browsers block sound before a gesture)
  try {
    if (localStorage.getItem('rm-sound') === '1') {
      on = true; ui();
      const wake = () => { try { if (!ctx) initAudio(); ctx!.resume(); } catch (_) {} };
      addEventListener('pointerdown', wake, { once: true, capture: true });
      addEventListener('keydown', wake, { once: true, capture: true });
    }
  } catch (_) {}
}
