// Effetti sonori: uno per evento del gioco (stesso nome) più quelli dell'interfaccia.

import { noise, tone } from './synth.js';

export const SOUNDS = {
  // Eroe
  jump: [tone(260, 560, 0, 0.14)],
  doubleJump: [tone(380, 620, 0, 0.09), tone(560, 920, 0.08, 0.12)],
  throw: [tone(880, 420, 0, 0.1, 'triangle', 0.4)],
  hurt: [tone(300, 70, 0, 0.35, 'sawtooth', 0.3)],
  shieldBreak: [tone(1200, 300, 0, 0.25, 'triangle', 0.45), tone(900, 200, 0.05, 0.25, 'square', 0.15)],

  // Poteri
  dash: [noise('bandpass', 1400, 0, 0.16, 0.4), tone(300, 900, 0, 0.12, 'sawtooth', 0.12)],
  slam: [tone(220, 45, 0, 0.26, 'sine', 0.6), noise('lowpass', 600, 0.04, 0.2, 0.6)],
  wallJump: [tone(320, 700, 0, 0.13), noise('bandpass', 2200, 0, 0.04, 0.25)],
  hug: [
    tone(523, 523, 0, 0.12, 'triangle', 0.4), tone(659, 659, 0.1, 0.12, 'triangle', 0.4),
    tone(784, 784, 0.2, 0.5, 'triangle', 0.4), tone(988, 988, 0.26, 0.5, 'sine', 0.25),
  ],
  calmStart: [tone(880, 330, 0, 0.5, 'sine', 0.4), tone(660, 247, 0.05, 0.5, 'sine', 0.25)],
  calmEnd: [tone(330, 880, 0, 0.3, 'sine', 0.35)],
  powerUnlocked: [
    tone(392, 392, 0, 0.12), tone(523, 523, 0.12, 0.12), tone(659, 659, 0.24, 0.12), tone(784, 784, 0.36, 0.12),
    tone(1047, 1047, 0.48, 0.6), tone(1319, 1319, 0.48, 0.6, 'sine', 0.2),
  ],

  // Oggetti e personaggi
  coin: [tone(988, 988, 0, 0.06), tone(1319, 1319, 0.06, 0.16)],
  flower: [tone(659, 659, 0, 0.07, 'triangle', 0.4), tone(880, 880, 0.07, 0.14, 'triangle', 0.4)],
  heart: [tone(523, 523, 0, 0.09), tone(659, 659, 0.09, 0.09), tone(784, 784, 0.18, 0.2)],
  glass: [tone(1760, 1740, 0, 0.35, 'sine', 0.35), tone(2637, 2600, 0.02, 0.3, 'sine', 0.2)],
  extraLife: [
    tone(523, 523, 0, 0.1), tone(659, 659, 0.1, 0.1), tone(784, 784, 0.2, 0.1), tone(1047, 1047, 0.3, 0.3),
  ],
  piece: [
    tone(587, 587, 0, 0.1, 'triangle', 0.45), tone(740, 740, 0.1, 0.1, 'triangle', 0.45),
    tone(880, 880, 0.2, 0.1, 'triangle', 0.45), tone(1175, 1175, 0.3, 0.4, 'triangle', 0.45),
    tone(2349, 2349, 0.3, 0.5, 'sine', 0.12),
  ],
  npcMet: [tone(440, 520, 0, 0.07), tone(560, 480, 0.09, 0.07), tone(520, 700, 0.18, 0.1)],
  talk: [tone(420, 560, 0, 0.05), tone(500, 400, 0.07, 0.05), tone(460, 620, 0.14, 0.06)],
  // Jingle di consegna: si sente insieme all'oggetto che si ricompone.
  delivery: [
    tone(392, 392, 0, 0.16, 'triangle', 0.4), tone(494, 494, 0.16, 0.16, 'triangle', 0.4),
    tone(587, 587, 0.32, 0.16, 'triangle', 0.4), tone(784, 784, 0.48, 0.32, 'triangle', 0.4),
    tone(659, 659, 0.8, 0.16, 'triangle', 0.4), tone(784, 784, 0.96, 0.16, 'triangle', 0.4),
    tone(988, 988, 1.12, 0.32, 'triangle', 0.4), tone(880, 880, 1.44, 0.16, 'triangle', 0.4),
    tone(988, 988, 1.6, 0.16, 'triangle', 0.4), tone(1175, 1175, 1.76, 0.9, 'triangle', 0.4),
    tone(196, 196, 0, 0.4, 'triangle', 0.3), tone(262, 262, 0.8, 0.4, 'triangle', 0.3),
    tone(294, 294, 1.44, 0.3, 'triangle', 0.3), tone(196, 196, 1.76, 0.9, 'triangle', 0.3),
    tone(1568, 1568, 1.76, 0.9, 'sine', 0.12), tone(2349, 2349, 1.9, 0.8, 'sine', 0.08),
  ],
  key: [tone(1175, 1175, 0, 0.06), tone(1568, 1568, 0.06, 0.06), tone(2093, 2093, 0.12, 0.14)],
  secondChance: [
    tone(196, 392, 0, 0.3, 'sine', 0.4), tone(523, 523, 0.25, 0.1), tone(784, 784, 0.35, 0.1), tone(1047, 1047, 0.45, 0.4),
  ],
  shieldReturn: [tone(440, 880, 0, 0.2, 'triangle', 0.35), tone(1319, 1319, 0.16, 0.3, 'sine', 0.2)],
  enemyFrozen: [noise('highpass', 6000, 0, 0.12, 0.25), tone(2400, 1200, 0, 0.25, 'triangle', 0.2)],
  checkpoint: [tone(587, 587, 0, 0.1), tone(880, 880, 0.1, 0.22)],

  // Meccanismi
  buttonDown: [tone(320, 180, 0, 0.07, 'square', 0.3), noise('bandpass', 1800, 0, 0.03, 0.3)],
  buttonUp: [tone(180, 300, 0, 0.07, 'square', 0.2)],
  doorOpen: [
    noise('lowpass', 420, 0, 0.45, 0.6), tone(90, 150, 0, 0.45, 'sawtooth', 0.2),
    tone(784, 784, 0.4, 0.2, 'triangle', 0.35),
  ],
  spring: [tone(180, 900, 0, 0.18, 'triangle', 0.5), tone(700, 1100, 0.1, 0.14, 'sine', 0.2)],
  pipe: [tone(420, 160, 0, 0.12), tone(380, 130, 0.13, 0.12), tone(340, 100, 0.26, 0.16)],
  blockPush: [noise('lowpass', 300, 0, 0.16, 0.45)],
  blocksReset: [tone(700, 200, 0, 0.16, 'triangle', 0.4), tone(200, 500, 0.16, 0.16, 'triangle', 0.4)],
  cannon: [noise('lowpass', 500, 0, 0.35, 0.6), tone(160, 40, 0, 0.35, 'sine', 0.4)],
  lever: [tone(260, 420, 0, 0.06, 'square', 0.25), noise('bandpass', 1200, 0.05, 0.05, 0.4)],
  lockOpen: [noise('bandpass', 2600, 0, 0.04, 0.4), tone(660, 660, 0.08, 0.08), tone(990, 990, 0.16, 0.2)],
  blockSlide: [noise('bandpass', 700, 0, 0.3, 0.4)],
  fragileBreak: [noise('highpass', 900, 0, 0.18, 0.5), tone(240, 80, 0, 0.14, 'square', 0.2)],
  cloudFade: [noise('highpass', 3000, 0, 0.3, 0.12)],
  laserOn: [tone(1400, 700, 0, 0.14, 'sawtooth', 0.1)],

  // Nemici e boss
  enemyDefeated: [tone(420, 110, 0, 0.18, 'square', 0.3)],
  enemyShot: [tone(620, 260, 0, 0.12, 'square', 0.16)],
  armorBlocked: [tone(1500, 1450, 0, 0.12, 'triangle', 0.3), noise('highpass', 4000, 0, 0.05, 0.2)],
  bossAttack: [tone(140, 240, 0, 0.22, 'sawtooth', 0.22)],
  bossHit: [tone(500, 90, 0, 0.28, 'square', 0.32), noise('bandpass', 900, 0, 0.14, 0.4)],
  bossDefeated: [
    noise('lowpass', 700, 0, 0.7, 0.6), tone(400, 50, 0, 0.6, 'sawtooth', 0.25),
    tone(523, 523, 0.6, 0.12), tone(659, 659, 0.72, 0.12), tone(784, 784, 0.84, 0.12), tone(1047, 1047, 0.96, 0.45),
  ],

  // Fine del livello o della partita
  levelComplete: [
    tone(523, 523, 0, 0.12), tone(659, 659, 0.12, 0.12), tone(784, 784, 0.24, 0.12),
    tone(1047, 1047, 0.36, 0.2), tone(880, 880, 0.56, 0.12), tone(1047, 1047, 0.68, 0.45),
  ],
  gameOver: [
    tone(440, 440, 0, 0.18, 'triangle', 0.45), tone(392, 392, 0.2, 0.18, 'triangle', 0.45),
    tone(330, 330, 0.4, 0.18, 'triangle', 0.45), tone(262, 240, 0.6, 0.6, 'triangle', 0.45),
  ],

  // Interfaccia
  achievement: [tone(784, 784, 0, 0.09), tone(988, 988, 0.09, 0.09), tone(1175, 1175, 0.18, 0.28)],
  questComplete: [
    tone(659, 659, 0, 0.12), tone(784, 784, 0.12, 0.12), tone(988, 988, 0.24, 0.12),
    tone(1319, 1319, 0.36, 0.5), tone(1976, 1976, 0.36, 0.6, 'sine', 0.15),
  ],
  trialPenalty: [tone(240, 160, 0, 0.2, 'square', 0.25)],
  trialBonus: [tone(1319, 1319, 0, 0.06), tone(1760, 1760, 0.06, 0.12)],
  move: [tone(520, 520, 0, 0.04, 'square', 0.12)],
  confirm: [tone(520, 780, 0, 0.09, 'square', 0.18)],
};

/** Suoni di meccanismi e nemici: lontano dallo schermo non si sentono. */
export const SOUNDS_ONLY_IN_VIEW = new Set(['cloudFade', 'laserOn', 'enemyShot', 'bossAttack']);

/** Secondi minimi fra due ripetizioni, per gli eventi che possono arrivare a raffica. */
export const REPEAT_SECONDS = { blockPush: 0.18, armorBlocked: 0.15 };
