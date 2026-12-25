// La partita aperta: persona, corsa in corso, livello e salvataggio. Niente schermate e niente DOM.
//
// `run` e `world` sono ciò che si vede sullo schermo; `profile.progress.savedRun` è il punto da cui
// si riparte. Appena un livello finisce, bene o male, savedRun passa già alla tappa successiva:
// chi chiude la pagina sulla schermata dei risultati non rigioca il livello e non perde punti.
//
// Solo la partita principale (run.mode 'story') scrive savedRun e la classifica. Ripetizioni dalla mappa,
// prove a tempo e villaggio salvano pezzi, obiettivi, record e consegne, e lasciano savedRun com'è.

import {
  applyEvents, completeLevel, countCompletedQuests, deliverQuest, isBonusUnlocked, recordTrial, villageNpcStates,
} from '../core/progress.js';
import { setVillageNpcStates } from '../core/npc.js';
import {
  beginLevel, createRun, currentLevel, finishLevel, restartWorld,
} from '../core/run.js';
import { createSnapshot, restoreWorld } from '../core/snapshot.js';
import { createTrial, finishTrialLevel, isTrialComplete, trialTime } from '../core/timeTrial.js';
import { createWorld, stepWorld } from '../core/world.js';
import { checkAchievements } from '../data/achievements.js';
import { BONUS_LEVELS, LEVELS, levelLabel } from '../data/levels.js';
import { POWERS } from '../data/powers.js';
import { worldByNumber } from '../data/worlds.js';
import {
  createProfile, lastProfileId, loadProfile, recordScore, recordTrialTime, saveProfile, setLastProfileId,
} from '../ui/storage.js';

export function createSession() {
  let profile = null;
  let run = null;
  let world = null;
  let newPowers = []; // ottenuti con l'ultimo livello finito, ancora da presentare
  let trial = null; // prova a tempo in corso, o null
  // Una scheda dimenticata aperta non deve sovrascrivere i progressi fatti in un'altra:
  // si scrive solo se qui è cambiato qualcosa.
  let hasUnsavedChanges = false;
  let isSaved = true;

  function newRun(options = {}) {
    const { progress } = profile;
    return createRun(profile.heroId, {
      ...options, completedQuests: countCompletedQuests(progress), powers: [...progress.powers],
    });
  }

  // ---- Persona ----

  function openLastProfile() {
    const id = lastProfileId();
    profile = id === null ? null : loadProfile(id);
  }

  function openProfile(id) {
    setLastProfileId(id);
    profile = loadProfile(id);
  }

  /** Crea la partita e la prepara al primo livello. Restituisce false se non c'è posto. */
  function openNewProfile({ name, heroId }) {
    const created = createProfile({ name, heroId });
    if (!created) return false;
    profile = created;
    return true;
  }

  // ---- Salvataggio ----

  /** Restituisce false se il dispositivo non ha accettato il salvataggio. */
  function save() {
    if (!profile) return true;
    const isMainRunInLevel = run?.mode === 'story' && world?.status === 'playing';
    if (isMainRunInLevel) {
      profile.progress.savedRun = { run: structuredClone(run), worldSnapshot: createSnapshot(world) };
    }
    isSaved = saveProfile(profile);
    hasUnsavedChanges = false;
    return isSaved;
  }

  function saveIfChanged() {
    return hasUnsavedChanges ? save() : isSaved;
  }

  // ---- Inizio e ripresa ----

  /** Comincia la tappa indicata da `run`, da zero. */
  function beginCurrentLevel() {
    const { progress } = profile;
    beginLevel(run);
    // Un potere può essere arrivato dopo l'inizio di questa corsa.
    run.powers = [...progress.powers];
    world = createWorld(currentLevel(run), run, {
      ownedPieces: progress.pieces, npcStates: villageNpcStates(progress),
    });
    save();
  }

  function startNewRun() {
    run = newRun();
    beginCurrentLevel();
  }

  /**
   * Torna al punto salvato. Restituisce come proseguire:
   * 'level' (nel mezzo di un livello), 'upgrade' (carta da scegliere) o 'intro' (inizio della tappa).
   */
  function resumeSavedRun() {
    const { savedRun } = profile.progress;
    if (!savedRun) {
      startNewRun();
      return 'intro';
    }
    run = structuredClone(savedRun.run);
    world = savedRun.worldSnapshot ? restoreWorld(savedRun.worldSnapshot) : null;
    if (world) return 'level';
    if (run.isUpgradePending) return 'upgrade';
    beginCurrentLevel();
    return 'intro';
  }

  function startReplay(level) {
    const isBonus = BONUS_LEVELS.includes(level);
    const target = isBonus ? { bonusLevelId: level.id } : { levelIndex: LEVELS.indexOf(level) };
    run = newRun({ ...target, mode: 'replay' });
    beginCurrentLevel();
  }

  function startTrial(worldNumber) {
    trial = createTrial(worldNumber);
    run = newRun({ levelIndex: trial.levelIndex, mode: 'trial' });
    beginCurrentLevel();
  }

  function openVillage() {
    run = newRun({ mode: 'village' });
    beginCurrentLevel();
  }

  function chooseUpgrade(upgrade) {
    upgrade.apply(run);
    run.isUpgradePending = false;
    beginCurrentLevel();
  }

  function leaveLevel() {
    run = null;
    world = null;
    trial = null;
  }

  // ---- Durante il livello ----

  function step(commands) {
    stepWorld(world, run, commands);
  }

  /** `events`: quelli del passo; vuoto se si controlla solo ciò che dipende dai progressi. */
  function unlockAchievements(events = []) {
    const { progress, unlocked } = profile;
    const newAchievements = checkAchievements({ events, world, run, unlocked, progress });
    newAchievements.forEach((id) => unlocked.add(id));
    return newAchievements;
  }

  /** Registra pezzi, incontri e obiettivi del passo appena simulato. */
  function recordStep() {
    hasUnsavedChanges = true;
    const { newPieces, readyQuestIds, newNpcs } = applyEvents(profile.progress, world.events);
    // Gli obiettivi contano anche il livello appena finito: va segnato prima di controllarli.
    if (world.status === 'levelComplete') completeCurrentLevel();
    const newAchievements = unlockAchievements(world.events);
    if (newPieces.length + newNpcs.length + newAchievements.length > 0) save();
    return { newPieces, readyQuestIds, newAchievements };
  }

  // ---- Villaggio ----

  /** Restituisce il premio, gli obiettivi raggiunti e se con questa consegna si è aperto il livello bonus. */
  function deliver(questId) {
    const { reward } = deliverQuest(profile.progress, questId);
    setVillageNpcStates(world, villageNpcStates(profile.progress));
    const newAchievements = unlockAchievements();
    save();
    return { reward, newAchievements, hasUnlockedBonus: isBonusUnlocked(profile.progress) };
  }

  // ---- Fine del livello ----

  function completeCurrentLevel() {
    const unlockedIds = completeLevel(profile.progress, world.level).map(({ powerId }) => powerId);
    newPowers = POWERS.filter(({ id }) => unlockedIds.includes(id));
  }

  /** Assegna i punti e prepara la tappa successiva. */
  function concludeCompletedLevel() {
    const level = world.level;
    const bonus = finishLevel(run, world);
    const isLastLevel = level === LEVELS.at(-1);
    if (run.mode === 'story') {
      recordScore(profile, run.score, levelLabel(level));
      profile.progress.savedRun = isLastLevel ? null : {
        run: { ...structuredClone(run), levelIndex: run.levelIndex + 1, isUpgradePending: true },
        worldSnapshot: null,
      };
    }
    save();
    return { bonus, isLastLevel };
  }

  /**
   * Passa al livello seguente della prova e restituisce null; dopo l'ultimo, boss escluso,
   * registra il tempo e restituisce il risultato.
   */
  function concludeTrialLevel() {
    finishTrialLevel(trial, world, run);
    if (!isTrialComplete(trial)) {
      beginCurrentLevel();
      return null;
    }
    const { worldNumber } = trial;
    const seconds = trialTime(trial);
    const previousBest = profile.progress.trials[worldNumber]?.bestSeconds ?? null;
    const { medal } = recordTrial(profile.progress, worldNumber, seconds);
    const newAchievements = unlockAchievements();
    save();
    const position = recordTrialTime(profile, worldByNumber(worldNumber).id, seconds);
    return { worldNumber, seconds, medal, previousBest, position, newAchievements };
  }

  /** Si riparte dal primo livello del mondo, con i punti che si avevano entrandovi. */
  function concludeLostRun() {
    if (run.mode !== 'story') return;
    const level = world.level;
    recordScore(profile, run.score, levelLabel(level));
    const restarted = structuredClone(run);
    restartWorld(restarted, { completedQuests: countCompletedQuests(profile.progress) });
    profile.progress.savedRun = { run: restarted, worldSnapshot: null };
    save();
  }

  return {
    profile: () => profile,
    run: () => run,
    world: () => world,
    openLastProfile,
    openProfile,
    openNewProfile,
    save,
    saveIfChanged,
    isSaved: () => isSaved,
    startNewRun,
    resumeSavedRun,
    startReplay,
    startTrial,
    openVillage,
    /** Secondi della prova fino a questo istante, con penalità e premi; null fuori dalle prove. */
    trialSeconds: () => (trial ? trialTime(trial, run) : null),
    trialWorld: () => (trial ? worldByNumber(trial.worldNumber) : null),
    newPowers: () => newPowers,
    deliver,
    restartLevel: beginCurrentLevel,
    chooseUpgrade,
    leaveLevel,
    step,
    recordStep,
    concludeCompletedLevel,
    concludeTrialLevel,
    concludeLostRun,
  };
}
