// The hush: everything the game ever plays, made by the browser itself.
// No audio files, no network — a warm low pad that quiets as the night deepens,
// and one soft chime each time a dream light settles. Nothing loud, nothing sudden.

import { HUSH } from './config.js';

/** The pentatonic ladder the settling chimes climb, one note per light. */
const CHIME_NOTES = [523.25, 587.33, 659.25, 698.46, 783.99, 880.0, 987.77, 1046.5];

/** Create the hush. Nothing sounds until the player begins (browser autoplay rules). */
export function createHush() {
  return {
    context: null,
    padGain: null,
    padOscillators: [],
    muted: false,
    started: false,
  };
}

/** Start the pad after the player's first gesture. Safe to call more than once. */
export function startHush(hush) {
  if (hush.started) return;
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;
  const context = new AudioContext();
  hush.context = context;
  const padGain = context.createGain();
  padGain.gain.value = 0;
  padGain.connect(context.destination);
  hush.padGain = padGain;
  // Two low sines a fifth apart, plus a slow-breathing third, all very quiet.
  const notes = [110.0, 164.81, 220.0];
  hush.padOscillators = notes.map((frequency, index) => {
    const oscillator = context.createOscillator();
    oscillator.type = index === 2 ? 'triangle' : 'sine';
    oscillator.frequency.value = frequency;
    const gain = context.createGain();
    gain.gain.value = index === 2 ? 0.25 : 0.5;
    oscillator.connect(gain);
    gain.connect(padGain);
    oscillator.start();
    return oscillator;
  });
  // Fade the pad in over six slow seconds — never a sudden sound.
  padGain.gain.linearRampToValueAtTime(HUSH.startVolume, context.currentTime + 6);
  hush.started = true;
}

/** Follow the night: the pad quiets as more lights settle. */
export function hushLevel(hush, hushFactor) {
  if (!hush.started || !hush.padGain || !hush.context) return;
  const target = hush.muted
    ? 0
    : HUSH.startVolume + (HUSH.endVolume - HUSH.startVolume) * (1 - hushFactor);
  hush.padGain.gain.setTargetAtTime(target, hush.context.currentTime, 1.5);
}

/** One soft chime for the light that just settled, then silence again. */
export function playChime(hush, settledIndex) {
  if (!hush.started || !hush.context || hush.muted) return;
  const context = hush.context;
  const note = CHIME_NOTES[Math.min(settledIndex, CHIME_NOTES.length - 1)];
  const gain = context.createGain();
  gain.gain.setValueAtTime(0, context.currentTime);
  gain.gain.linearRampToValueAtTime(0.22, context.currentTime + 0.04);
  gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 2.8);
  gain.connect(context.destination);
  for (const [frequency, volume] of [[note, 1], [note * 2, 0.3], [note * 3, 0.1]]) {
    const oscillator = context.createOscillator();
    oscillator.type = 'sine';
    oscillator.frequency.value = frequency;
    const partialGain = context.createGain();
    partialGain.gain.value = volume;
    oscillator.connect(partialGain);
    partialGain.connect(gain);
    oscillator.start();
    oscillator.stop(context.currentTime + 3);
  }
}

/** Toggle the sound on and off; the pad fades rather than cutting. */
export function toggleMute(hush) {
  hush.muted = !hush.muted;
  if (hush.started && hush.padGain && hush.context) {
    hush.padGain.gain.setTargetAtTime(
      hush.muted ? 0 : HUSH.startVolume,
      hush.context.currentTime,
      0.8,
    );
  }
  return hush.muted;
}
