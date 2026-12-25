// Oggetti irraggiungibili e punti senza uscita, tenendo conto delle casse fragili.

import { exploreLevel, hasFragileCrates, isNeededWithoutPowers } from './level-search.js';

/**
 * Dietro le casse fragili può stare solo roba facoltativa: pezzi di missione e chiavi devono essere
 * raggiungibili senza poteri, tutto il resto almeno con le casse rotte. Chi le rompe, poi, non
 * deve restare chiuso dentro. Restituisce { missingItems, deadEnds }.
 */
export function checkReachability(level, exploration, solution = null) {
  const { unreachable, deadEnds } = exploration;
  if (!hasFragileCrates(level)) return { missingItems: unreachable, deadEnds };

  const withPowers = exploreLevel(level, { solution, isFragileBroken: true });
  const isMissingEvenWithPowers = (pickup) => withPowers.unreachable.some(({ id }) => id === pickup.id);
  return {
    missingItems: unreachable.filter((pickup) => isNeededWithoutPowers(pickup) || isMissingEvenWithPowers(pickup)),
    deadEnds: deadEnds.length > 0 ? deadEnds : withPowers.deadEnds,
  };
}
