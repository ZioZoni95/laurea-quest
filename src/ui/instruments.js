// Strumenti musicali. Ogni strumento è un oscillatore con il suo inviluppo:
//   wave      forma d'onda
//   volume    0-1
//   isHeld    true: la nota resta piena fino alla fine; assente: si spegne come una corda pizzicata
//   attack    secondi per arrivare al volume pieno
//   ringing   durata rispetto alla nota scritta (oltre 1 le note si sovrappongono, come in un'arpa)
//   vibrato   { rate: oscillazioni al secondo, depth: ampiezza in centesimi di semitono }

import { noise, tone } from './synth.js';

export const INSTRUMENTS = {
  chipLead: { wave: 'square', volume: 0.16, ringing: 0.95 },
  chipArpeggio: { wave: 'square', volume: 0.045, ringing: 0.6 },
  softLead: { wave: 'triangle', volume: 0.3 },
  theremin: { wave: 'sine', volume: 0.26, isHeld: true, attack: 0.12, vibrato: { rate: 5.5, depth: 32 } },
  organ: { wave: 'triangle', volume: 0.07, isHeld: true, attack: 0.1 },
  hornLead: { wave: 'sawtooth', volume: 0.13, isHeld: true, attack: 0.02 },
  harp: { wave: 'triangle', volume: 0.13, ringing: 2.6 },
  flute: { wave: 'sine', volume: 0.24, isHeld: true, attack: 0.05, vibrato: { rate: 4.5, depth: 12 } },
  hollowLead: { wave: 'triangle', volume: 0.32, ringing: 1.3 },
  musicBox: { wave: 'sine', volume: 0.24, ringing: 2.4 },
  musicBoxHigh: { wave: 'sine', volume: 0.07, ringing: 2 },
  funkLead: { wave: 'square', volume: 0.13, ringing: 0.7 },
  funkBass: { wave: 'sawtooth', volume: 0.2, ringing: 0.75 },
  whaleLead: { wave: 'sine', volume: 0.28, isHeld: true, attack: 0.18, vibrato: { rate: 2.2, depth: 22 } },
  pad: { wave: 'sawtooth', volume: 0.032, isHeld: true, attack: 0.3 },
  softPad: { wave: 'triangle', volume: 0.07, isHeld: true, attack: 0.35 },
  reed: { wave: 'sawtooth', volume: 0.12, isHeld: true, attack: 0.03, vibrato: { rate: 6, depth: 14 } },
  lute: { wave: 'square', volume: 0.05, ringing: 1.1 },
  pizzicato: { wave: 'triangle', volume: 0.3, ringing: 0.55 },
  spaceLead: { wave: 'triangle', volume: 0.22, isHeld: true, attack: 0.08, vibrato: { rate: 4, depth: 10 } },
  synthLead: { wave: 'sawtooth', volume: 0.12, isHeld: true, attack: 0.02, vibrato: { rate: 5, depth: 9 } },
  synthBass: { wave: 'sawtooth', volume: 0.19, ringing: 0.9 },
  toyPiano: { wave: 'triangle', volume: 0.3, ringing: 1.4 },
  tuba: { wave: 'triangle', volume: 0.4, ringing: 0.7 },
  accordion: { wave: 'sawtooth', volume: 0.034, isHeld: true, attack: 0.03, vibrato: { rate: 5.5, depth: 12 } },
  accordionLead: { wave: 'sawtooth', volume: 0.11, isHeld: true, attack: 0.04, vibrato: { rate: 5, depth: 10 } },
  clockwork: { wave: 'square', volume: 0.05, ringing: 0.45 },
  harpsichord: { wave: 'sawtooth', volume: 0.2, ringing: 1.5 },
  softHarpsichord: { wave: 'sawtooth', volume: 0.05, ringing: 1.2 },
  guitar: { wave: 'triangle', volume: 0.12, ringing: 2.2 },
  bass: { wave: 'triangle', volume: 0.42, ringing: 0.85 },
  heavyBass: { wave: 'sawtooth', volume: 0.26, ringing: 0.9 },
  deepBass: { wave: 'sine', volume: 0.36, isHeld: true, attack: 0.05 },
};

// Percussioni: stessi strati degli effetti sonori.
export const PERCUSSION = {
  kick: [tone(150, 42, 0, 0.16, 'sine', 0.6)],
  snare: [noise('highpass', 1400, 0, 0.12, 0.2), tone(210, 140, 0, 0.08, 'triangle', 0.2)],
  hat: [noise('highpass', 7000, 0, 0.04, 0.08)],
  shaker: [noise('bandpass', 5000, 0, 0.07, 0.09)],
  drum: [tone(120, 52, 0, 0.3, 'sine', 0.55), noise('lowpass', 500, 0, 0.06, 0.25)],
  bongo: [tone(330, 210, 0, 0.1, 'sine', 0.3)],
  bongoLow: [tone(220, 140, 0, 0.14, 'sine', 0.34)],
  pickaxe: [tone(2300, 2150, 0, 0.09, 'triangle', 0.13), noise('bandpass', 3200, 0, 0.03, 0.2)],
  drop: [tone(620, 1500, 0, 0.07, 'sine', 0.12)],
  woodblock: [tone(1050, 900, 0, 0.05, 'triangle', 0.2)],
  bell: [tone(1980, 1980, 0, 0.5, 'sine', 0.05)],
  tick: [tone(2600, 2500, 0, 0.025, 'square', 0.07)],
  tock: [tone(1750, 1650, 0, 0.03, 'square', 0.08)],
  cymbal: [noise('highpass', 5000, 0, 0.35, 0.09)],
  clap: [noise('bandpass', 1500, 0, 0.11, 0.3)],
};
