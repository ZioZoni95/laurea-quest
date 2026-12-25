// Progresso permanente di una partita salvata: tappe raggiunte, pezzi, personaggi, poteri, prove a tempo
// e partita in corso. La forma salvata su disco è in progressStorage.js.

import { FLOWERS } from '../data/constants.js';
import { LEVELS } from '../data/levels.js';
import { POWERS } from '../data/powers.js';
import { isQuestComplete, pieceIdsOf, QUEST_REWARD_SCORE, QUESTS } from '../data/quests.js';
import { rewardQuest } from './run.js';
import { medalFor } from './timeTrial.js';

export { deserializeProgress, serializeProgress } from './progressStorage.js';

export function createProgress() {
  return {
    highestLevelIndex: 0,
    completedLevels: new Set(),
    pieces: new Set(),
    metNpcs: new Set(),
    deliveredQuests: new Set(),
    powers: new Set(), // sempre ricavabili dai boss battuti: vedi powersFor
    trials: {}, // { [numero del mondo]: { bestSeconds, medal } }
    savedRun: null, // { run, worldSnapshot|null }
  };
}

/**
 * Registra pezzi e incontri appena avvenuti; restituisce solo le novità.
 * readyQuestIds: missioni di cui ora si hanno tutti i pezzi, da consegnare al villaggio.
 */
export function applyEvents(progress, events) {
  const news = { newPieces: [], readyQuestIds: [], newNpcs: [] };
  for (const event of events) {
    if (event.type === 'piece' && !progress.pieces.has(event.pieceId)) {
      progress.pieces.add(event.pieceId);
      news.newPieces.push(event.pieceId);
      const quest = QUESTS.find(({ id }) => pieceIdsOf(id).includes(event.pieceId));
      if (isQuestComplete(quest.id, progress.pieces)) news.readyQuestIds.push(quest.id);
    }
    if (event.type === 'npcMet' && !progress.metNpcs.has(event.npcId)) {
      progress.metNpcs.add(event.npcId);
      news.newNpcs.push(event.npcId);
    }
  }
  return news;
}

/**
 * Segna il livello come completato e apre la tappa seguente. Restituisce gli eventi che ne nascono:
 * [{ type: 'powerUnlocked', powerId }] se il boss battuto dà un potere nuovo.
 */
export function completeLevel(progress, level) {
  progress.completedLevels.add(level.id);
  const index = LEVELS.findIndex(({ id }) => id === level.id);
  if (index !== -1) { // il livello bonus non è una tappa
    progress.highestLevelIndex = Math.max(progress.highestLevelIndex, Math.min(index + 1, LEVELS.length - 1));
  }
  const newPowerIds = [...powersFor(progress.completedLevels)].filter((id) => !progress.powers.has(id));
  newPowerIds.forEach((id) => progress.powers.add(id));
  return newPowerIds.map((powerId) => ({ type: 'powerUnlocked', powerId }));
}

// ---- Boss e poteri ----

export function isBossDefeated(completedLevels, worldNumber) {
  return LEVELS.some((level) => level.stage === 'boss' && level.world === worldNumber && completedLevels.has(level.id));
}

/** Poteri che spettano a chi ha completato questi livelli. */
export function powersFor(completedLevels) {
  return new Set(POWERS.filter(({ unlockWorld }) => isBossDefeated(completedLevels, unlockWorld)).map(({ id }) => id));
}

// ---- Missioni ----

export function questStatus(progress) {
  return QUESTS.map((quest) => {
    const pieces = pieceIdsOf(quest.id).map((id) => progress.pieces.has(id));
    const isKnown = progress.metNpcs.has(quest.npcId) || pieces.includes(true);
    return {
      quest,
      pieces,
      isKnown,
      isReady: pieces.every(Boolean) && !progress.deliveredQuests.has(quest.id), // da consegnare
      isComplete: progress.deliveredQuests.has(quest.id),
    };
  });
}

/** Le missioni si completano alla consegna, non quando si trova l'ultimo pezzo. */
export function countCompletedQuests(progress) {
  return progress.deliveredQuests.size;
}

export function isBonusUnlocked(progress) {
  return countCompletedQuests(progress) === QUESTS.length;
}

/** Stato di ogni personaggio del villaggio, da passare a createWorld o setVillageNpcStates. */
export function villageNpcStates(progress) {
  return Object.fromEntries(questStatus(progress).map(({ quest, isReady, isComplete }) => {
    if (isComplete) return [quest.npcId, 'done'];
    if (isReady) return [quest.npcId, 'ready'];
    return [quest.npcId, progress.metNpcs.has(quest.npcId) ? 'waiting' : 'away'];
  }));
}

/**
 * Consegna una missione. Il premio va subito alla partita principale, se ce n'è una in corso; dalle
 * partite seguenti i fiori in più ci sono dall'inizio. Restituisce null se non si può consegnare.
 */
export function deliverQuest(progress, questId) {
  const status = questStatus(progress).find(({ quest }) => quest.id === questId);
  if (!status?.isReady) return null;
  progress.deliveredQuests.add(questId);
  if (progress.savedRun) rewardQuest(progress.savedRun.run);
  return { reward: { score: QUEST_REWARD_SCORE, flowers: FLOWERS.perCompletedQuest } };
}

// ---- Prove a tempo ----

export function isTrialUnlocked(progress, worldNumber) {
  return isBossDefeated(progress.completedLevels, worldNumber);
}

/** Registra una prova finita. Restituisce { medal, isRecord }: la medaglia di questa prova e se è il tempo migliore. */
export function recordTrial(progress, worldNumber, seconds) {
  const medal = medalFor(worldNumber, seconds);
  const best = progress.trials[worldNumber];
  const isRecord = best === undefined || seconds < best.bestSeconds;
  if (isRecord) progress.trials[worldNumber] = { bestSeconds: seconds, medal };
  return { medal, isRecord };
}
