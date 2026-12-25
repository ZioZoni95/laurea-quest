// Tempo trascorso fra un fotogramma e il successivo.

import { STEP_SECONDS } from '../data/constants.js';

// Oltre questo ritardo (scheda ferma, PC lento) il gioco rallenta invece di saltare in avanti.
const MAX_FRAME_SECONDS = 0.1;
// Un fotogramma quasi uguale al passo vale un passo esatto: evita scatti sugli schermi a 60 Hz.
const FRAME_SNAP_SECONDS = 0.002;

export function createFrameClock() {
  let previousFrameAt = performance.now();
  return {
    elapsedSeconds(now) {
      const seconds = Math.max(0, Math.min((now - previousFrameAt) / 1000, MAX_FRAME_SECONDS));
      previousFrameAt = now;
      return Math.abs(seconds - STEP_SECONDS) < FRAME_SNAP_SECONDS ? STEP_SECONDS : seconds;
    },
  };
}
