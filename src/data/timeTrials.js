// Regole delle prove a tempo. I tempi delle medaglie sono in medalTimes.js, scritto da tools/calcola-medaglie.js.

import { MEDAL_TIMES } from './medalTimes.js';

export const LOST_LIFE_SECONDS = 5;
export const COINS_PER_BONUS_SECOND = 10;

/** Tempi massimi in secondi: { bronzo, argento, oro }. */
export function medalTimes(worldNumber) {
  return MEDAL_TIMES[worldNumber];
}
