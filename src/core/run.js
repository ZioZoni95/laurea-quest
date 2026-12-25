// Dati della partita che sopravvivono da un livello all'altro.
//
// Ordine d'uso: createRun -> [beginLevel -> createWorld -> stepWorld... -> finishLevel
// -> scelta del potenziamento -> run.levelIndex += 1] e di nuovo da beginLevel.
// Chi gestisce le schermate avanza levelIndex: qui non si sa se la scelta è stata fatta.
// Dopo un game over: restartWorld e di nuovo beginLevel.

import { FLOWERS, HUG, LIVES, SCORE, TIME_BONUS_LIMIT, UPGRADE_EFFECTS, UPGRADE_IDS } from '../data/constants.js';
import { POWER_IDS } from '../data/powers.js';
import { firstLevelIndexOf, levelById, LEVELS, VILLAGE_LEVEL } from '../data/levels.js';
import { QUEST_REWARD_SCORE } from '../data/quests.js';

export const RUN_MODES = ['story', 'replay', 'trial', 'village'];

/**
 * bonusLevelId: si gioca il livello bonus invece di quello in levelIndex.
 * powers: id dei poteri sbloccati (progress.powers).
 * mode: 'story' la partita principale; 'replay' allenamento dalla mappa; 'trial' prova a tempo;
 *       'village' visita al villaggio. Solo 'story' cambia la partita principale.
 */
export function createRun(heroId, {
  levelIndex = 0, bonusLevelId = null, completedQuests = 0, powers = [], mode = 'story',
} = {}) {
  if (!RUN_MODES.includes(mode)) throw new Error(`Modalità sconosciuta: ${mode}`);
  return {
    heroId,
    levelIndex,
    bonusLevelId,
    mode,
    lives: LIVES.initial,
    score: 0,
    scoreAtWorldStart: 0,
    coins: 0,
    flowers: initialFlowers(completedQuests),
    upgrades: [],
    powers: [...powers],
    hugCharge: 0, // da 0 a 1
    stats: {
      enemiesDefeated: 0,
      stomps: 0,
      livesLost: 0,
      livesLostInLevel: 0,
      coinsInLevel: 0,
      levelTime: 0,
    },
  };
}

function initialFlowers(completedQuests) {
  return FLOWERS.initial + completedQuests * FLOWERS.perCompletedQuest;
}

export function currentLevel(run) {
  if (run.mode === 'village') return VILLAGE_LEVEL;
  return run.bonusLevelId ? levelById(run.bonusLevelId) : LEVELS[run.levelIndex];
}

export function beginLevel(run) {
  run.stats.livesLostInLevel = 0;
  run.stats.coinsInLevel = 0;
  run.stats.levelTime = 0;
  if (currentLevel(run).stage === 1) run.scoreAtWorldStart = run.score;
}

/** Dopo un game over: di nuovo dal primo livello del mondo, con le vite iniziali e i punti di allora. */
export function restartWorld(run, { completedQuests = 0 } = {}) {
  // In allenamento e nel bonus si riprova lo stesso livello.
  if (run.mode === 'story' && !run.bonusLevelId) run.levelIndex = firstLevelIndexOf(currentLevel(run).world);
  run.lives = LIVES.initial;
  run.score = run.scoreAtWorldStart;
  run.flowers = Math.max(run.flowers, initialFlowers(completedQuests));
  run.upgrades = [];
}

/** Premio per ogni missione consegnata al villaggio. */
export function rewardQuest(run) {
  run.score += QUEST_REWARD_SCORE;
  run.flowers += FLOWERS.perCompletedQuest;
}

/** Assegna i bonus di fine livello e fa scadere i potenziamenti usati nel livello. */
export function finishLevel(run, world) {
  const secondsSaved = Math.max(0, TIME_BONUS_LIMIT - world.time);
  const multiplier = hasUpgrade(run, UPGRADE_IDS.quickReview) ? UPGRADE_EFFECTS.timeBonusMultiplier : 1;
  const timeBonus = Math.floor(secondsSaved) * SCORE.perSecondSaved * multiplier;
  const livesBonus = run.lives * SCORE.perLifeAtLevelEnd;
  const total = timeBonus + livesBonus;
  run.score += total;
  run.upgrades = [];
  return { timeBonus, livesBonus, total };
}

export function hasPower(run, powerId) {
  return run.powers.includes(powerId);
}

export function hasUpgrade(run, upgradeId) {
  return run.upgrades.includes(upgradeId);
}

/** Aggiunge una vita; se sono già al massimo dà punti. Restituisce true se la vita è stata aggiunta. */
export function gainLife(run) {
  if (run.lives >= LIVES.max) {
    run.score += SCORE.lifeAtMaximum;
    return false;
  }
  run.lives += 1;
  return true;
}

export function loseLife(run) {
  // Nelle prove a tempo le vite sono infinite: ogni errore costa secondi (timeTrial.js).
  if (run.mode !== 'trial') run.lives -= 1;
  run.stats.livesLost += 1;
  run.stats.livesLostInLevel += 1;
}

/** Registra una moneta raccolta nella mappa. Restituisce true se ha fatto guadagnare una vita. */
export function collectCoin(run) {
  // Conta i pezzi raccolti, non il valore: si confronta con le monete della mappa.
  run.stats.coinsInLevel += 1;
  return earnCoin(run);
}

/** Moneta che non viene dalla mappa: vale come le altre, ma non fra quelle del livello. */
export function earnCoin(run) {
  const value = hasUpgrade(run, UPGRADE_IDS.doubleCoins) ? UPGRADE_EFFECTS.coinMultiplier : 1;
  const rewardsBefore = Math.floor(run.coins / LIVES.coinsPerExtraLife);
  run.coins += value;
  run.score += SCORE.coin * value;
  const rewardsAfter = Math.floor(run.coins / LIVES.coinsPerExtraLife);
  return rewardsAfter > rewardsBefore && gainLife(run);
}

export function recordEnemyDefeated(run, method) {
  const multiplier = hasUpgrade(run, UPGRADE_IDS.chainToast) ? UPGRADE_EFFECTS.enemyScoreMultiplier : 1;
  run.score += SCORE.enemy * multiplier;
  run.stats.enemiesDefeated += 1;
  if (method === 'stomp') run.stats.stomps += 1;
  // Chi viene sconfitto dall'abbraccio non ricarica quello dopo.
  if (method !== 'hug') chargeHug(run);
}

function chargeHug(run) {
  if (!hasPower(run, POWER_IDS.hug)) return;
  const multiplier = hasUpgrade(run, UPGRADE_IDS.greetingCard) ? UPGRADE_EFFECTS.hugChargeMultiplier : 1;
  run.hugCharge = Math.min(1, run.hugCharge + multiplier / HUG.enemiesToCharge);
}

export function recordBossDefeated(run) {
  run.score += SCORE.boss;
}
