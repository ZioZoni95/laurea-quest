// Modo di muoversi del livello: normale, in acqua o a bassa gravità.

import { HERO, LOW_GRAVITY_MOVEMENT, WATER_MOVEMENT } from '../data/constants.js';

const WATER = { ...HERO, ...WATER_MOVEMENT };
const LOW_GRAVITY = { ...HERO, ...LOW_GRAVITY_MOVEMENT };

export function movementFor(level) {
  if (level.water) return WATER;
  if (level.lowGravity) return LOW_GRAVITY;
  return HERO;
}
