// Prove a tempo: tutti i livelli di un mondo di seguito, boss escluso, con un cronometro solo.
//
// Ordine d'uso: createTrial -> createRun(heroId, { mode: 'trial', levelIndex: trial.levelIndex, powers })
// -> [beginLevel -> createWorld -> stepWorld... -> finishTrialLevel] finché isTrialComplete
// -> recordTrial (progress.js). Non si chiama finishLevel: niente punti e niente carte.

import { firstLevelIndexOf, LEVELS } from '../data/levels.js';
import { COINS_PER_BONUS_SECOND, LOST_LIFE_SECONDS, medalTimes } from '../data/timeTrials.js';

const MEDALS_FROM_BEST = ['oro', 'argento', 'bronzo'];

export function createTrial(worldNumber) {
  const levelIndex = firstLevelIndexOf(worldNumber);
  if (levelIndex === -1 || !isTrialLevel(LEVELS[levelIndex], worldNumber)) {
    throw new Error(`Il mondo ${worldNumber} non ha livelli per una prova a tempo`);
  }
  return {
    worldNumber,
    levelIndex, // livello in corso; dopo l'ultimo, quello del boss
    seconds: 0, // somma dei livelli finiti, senza penalità e sconti
    livesLost: 0,
    coins: 0,
  };
}

function isTrialLevel(level, worldNumber) {
  return level?.world === worldNumber && level.stage !== 'boss';
}

/**
 * Tempo ufficiale in secondi, con le penalità per le vite perse e lo sconto per le monete.
 * run: la partita in corso, per contare anche il livello non ancora finito.
 */
export function trialTime(trial, run = null) {
  const current = run?.stats ?? { levelTime: 0, livesLostInLevel: 0, coinsInLevel: 0 };
  const seconds = trial.seconds + current.levelTime;
  const penalty = (trial.livesLost + current.livesLostInLevel) * LOST_LIFE_SECONDS;
  const discount = Math.floor((trial.coins + current.coinsInLevel) / COINS_PER_BONUS_SECOND);
  return Math.max(0, seconds + penalty - discount);
}

/** Somma il livello appena completato e prepara il seguente, se c'è. */
export function finishTrialLevel(trial, world, run) {
  if (world.status !== 'levelComplete') throw new Error('Il livello della prova non è finito');
  const { levelTime, livesLostInLevel, coinsInLevel } = run.stats;
  trial.seconds += levelTime;
  trial.livesLost += livesLostInLevel;
  trial.coins += coinsInLevel;
  trial.levelIndex += 1;
  // Azzerati qui: finché non inizia il livello dopo, trialTime(trial, run) non li deve contare due volte.
  Object.assign(run.stats, { levelTime: 0, livesLostInLevel: 0, coinsInLevel: 0 });
  if (!isTrialComplete(trial)) run.levelIndex = trial.levelIndex;
}

export function isTrialComplete(trial) {
  return !isTrialLevel(LEVELS[trial.levelIndex], trial.worldNumber);
}

/** 'oro', 'argento', 'bronzo' oppure null. */
export function medalFor(worldNumber, seconds) {
  const times = medalTimes(worldNumber);
  return MEDALS_FROM_BEST.find((medal) => seconds <= times[medal]) ?? null;
}
