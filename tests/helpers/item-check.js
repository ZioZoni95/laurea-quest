// Oggetti irraggiungibili e punti senza uscita, tenendo conto delle casse fragili.

import { exploreLevel } from './level-search.js';

const NEEDED_WITHOUT_POWERS = ['piece', 'key'];

/**
 * Dietro le casse fragili può stare solo roba facoltativa: pezzi di missione e chiavi devono essere
 * raggiungibili senza poteri, tutto il resto almeno con le casse rotte. Chi le rompe, poi, non
 * deve restare chiuso dentro. Restituisce { missingItems, deadEnds }.
 */
export function checkReachability(level, exploration, solution = null) {
  const { unreachable, deadEnds } = exploration;
  const hasFragile = level.rows.some((row) => row.includes('F'));
  if (!hasFragile) return { missingItems: unreachable, deadEnds };

  const withPowers = exploreLevel(level, { solution, isFragileBroken: true });
  const isMissingEvenWithPowers = (pickup) => withPowers.unreachable.some(({ id }) => id === pickup.id);
  return {
    missingItems: unreachable.filter((pickup) => NEEDED_WITHOUT_POWERS.includes(pickup.type) || isMissingEvenWithPowers(pickup)),
    deadEnds: deadEnds.length > 0 ? deadEnds : withPowers.deadEnds,
  };
}
