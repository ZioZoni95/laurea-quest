// Il progresso in una forma adatta a JSON, e ritorno. La scrittura su disco è in src/ui/storage.js.
//
// I salvataggi delle versioni precedenti restano validi:
// - accanto agli indici delle tappe c'è l'id: se si aggiungono livelli in mezzo si resta alla tappa giusta;
// - i poteri si ricavano dai boss battuti, quindi chi li aveva già battuti li trova;
// - le missioni completate prima del villaggio risultano pronte da consegnare: i pezzi ci sono tutti;
// - run.mode si ricava dal vecchio run.isReplay.

import { levelById, LEVELS } from '../data/levels.js';
import { isQuestComplete, pieceIdsOf, QUESTS } from '../data/quests.js';
import { WORLDS } from '../data/worlds.js';
import { createProgress, powersFor } from './progress.js';
import { createRun, RUN_MODES } from './run.js';
import { medalFor } from './timeTrial.js';

const ALL_PIECE_IDS = QUESTS.flatMap((quest) => pieceIdsOf(quest.id));
const ALL_NPC_IDS = QUESTS.map((quest) => quest.npcId);

export function serializeProgress(progress) {
  const { highestLevelIndex, completedLevels, pieces, metNpcs, deliveredQuests, trials, savedRun } = progress;
  return {
    highestLevelIndex,
    highestLevelId: LEVELS[highestLevelIndex].id,
    completedLevels: [...completedLevels],
    pieces: [...pieces],
    metNpcs: [...metNpcs],
    deliveredQuests: [...deliveredQuests],
    trials: structuredClone(trials),
    savedRun: savedRun && { ...structuredClone(savedRun), levelId: LEVELS[savedRun.run.levelIndex].id },
  };
}

/** Accetta qualunque cosa: ciò che manca o non ha senso torna al valore iniziale. */
export function deserializeProgress(data) {
  const progress = createProgress();
  if (!isObject(data)) return progress;
  progress.highestLevelIndex = restoreLevelIndex(data.highestLevelIndex, data.highestLevelId);
  progress.completedLevels = keepKnown(data.completedLevels, (id) => levelById(id) !== null);
  progress.pieces = keepKnown(data.pieces, (id) => ALL_PIECE_IDS.includes(id));
  progress.metNpcs = keepKnown(data.metNpcs, (id) => ALL_NPC_IDS.includes(id));
  progress.deliveredQuests = keepKnown(data.deliveredQuests, (id) => (
    QUESTS.some((quest) => quest.id === id) && isQuestComplete(id, progress.pieces)
  ));
  progress.powers = powersFor(progress.completedLevels);
  progress.trials = restoreTrials(data.trials);
  progress.savedRun = restoreSavedRun(data.savedRun, progress.powers);
  return progress;
}

function isObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function keepKnown(values, isKnown) {
  return new Set(Array.isArray(values) ? values.filter(isKnown) : []);
}

function restoreLevelIndex(index, id) {
  const indexById = LEVELS.findIndex((level) => level.id === id);
  if (indexById !== -1) return indexById;
  return Number.isInteger(index) ? Math.max(0, Math.min(index, LEVELS.length - 1)) : 0;
}

/** La medaglia si ricalcola: i tempi richiesti possono cambiare fra una versione e l'altra. */
function restoreTrials(trials) {
  const restored = {};
  for (const { number } of WORLDS) {
    const bestSeconds = isObject(trials) ? trials[number]?.bestSeconds : undefined;
    if (Number.isFinite(bestSeconds) && bestSeconds >= 0) {
      restored[number] = { bestSeconds, medal: medalFor(number, bestSeconds) };
    }
  }
  return restored;
}

/** Una partita in corso incompleta è inutilizzabile: meglio ripartire dalla tappa raggiunta. */
function restoreSavedRun(savedRun, powers) {
  if (!isObject(savedRun) || !isObject(savedRun.run)) return null;
  const run = {
    ...addMissingFields(structuredClone(savedRun.run), powers),
    levelIndex: restoreLevelIndex(savedRun.run.levelIndex, savedRun.levelId),
  };
  if (!hasValidRunData(run)) return null;
  const worldSnapshot = isObject(savedRun.worldSnapshot) ? structuredClone(savedRun.worldSnapshot) : null;
  return { run, worldSnapshot };
}

/** Campi nati con la versione 3. I poteri si aggiornano sempre: si possono sbloccare anche dalla mappa. */
function addMissingFields(run, powers) {
  return { mode: run.isReplay === true ? 'replay' : 'story', hugCharge: 0, ...run, powers: [...powers] };
}

function hasValidRunData(run) {
  const model = createRun('occhiali');
  const isCount = (value) => Number.isFinite(value) && value >= 0;
  const numericFields = Object.keys(model).filter((key) => typeof model[key] === 'number');
  return ['occhiali', 'ricci'].includes(run.heroId)
    && numericFields.every((key) => isCount(run[key]))
    && run.lives > 0
    && RUN_MODES.includes(run.mode)
    && (run.bonusLevelId === null || levelById(run.bonusLevelId) !== null)
    && Array.isArray(run.upgrades) && run.upgrades.every((id) => typeof id === 'string')
    && isObject(run.stats) && Object.keys(model.stats).every((key) => isCount(run.stats[key]));
}
