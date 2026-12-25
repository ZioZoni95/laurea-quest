// Passaggi della partita: presentazione del livello, gioco, pausa, risultati, carta, game over.

import { currentLevel } from '../core/run.js';
import { LEVELS, levelLabel } from '../data/levels.js';
import { POWER_IDS } from '../data/powers.js';
import { QUESTS } from '../data/quests.js';
import { WORLDS, worldByNumber } from '../data/worlds.js';
import { pickUpgradeChoices } from '../data/upgrades.js';
import { needsDownButton } from '../ui/levelInfo.js';
import { achievementNotice, bonusNotice } from '../ui/notices.js';
import { countQuestsAt } from '../ui/questInfo.js';
import { createLevelRunner } from './levelRunner.js';

// Pausa fra la fine del livello e la schermata seguente, per vedere l'ultima azione.
const ENDING_SECONDS = 1.1;
const VICTORY_THEME = 'aperitivo';

function musicFor(level) {
  if (level.stage !== 'boss') return level.theme;
  return level.world === WORLDS.at(-1).number ? 'boss-finale' : 'boss';
}

// Potere → pulsante a schermo. Schianto e salto a parete usano Giù e SALTA.
const POWER_BUTTONS = { [POWER_IDS.dash]: 'dash', [POWER_IDS.hug]: 'hug', [POWER_IDS.calm]: 'calm' };

function optionalButtons(level, powers) {
  if (level.stage === 'village') return ['down'];
  const powerButtons = powers.map((id) => POWER_BUTTONS[id]).filter(Boolean);
  return needsDownButton(level, powers) ? ['down', ...powerButtons] : powerButtons;
}

function trialLevelCount(world) {
  return LEVELS.filter((level) => level.world === world.number && level.stage !== 'boss').length;
}

/**
 * `context`: { session, states, input, renderer, audio, hud }.
 * `menus`: { openMenu, openMap, openTrials(world), openOptions(goBack), confirm(question) }, le uscite dalla partita.
 */
export function createPlayFlow(context, menus) {
  const { session, states, input, audio, hud } = context;
  const runner = createLevelRunner(context);
  let endingSeconds = 0;
  let resultsOfLevel = null;

  // ---- Ingressi dal menu ----

  function continueGame() {
    const point = session.resumeSavedRun();
    if (point === 'level') openWelcomeBack();
    else if (point === 'upgrade') openUpgradeChoice();
    else openLevelIntro();
  }

  function startNewGame() {
    session.startNewRun();
    openLevelIntro();
  }

  function replayLevel(level) {
    session.startReplay(level);
    openLevelIntro();
  }

  function startTrial(world) {
    session.startTrial(world.number);
    startMusic();
    states.change('trialIntro', {
      world, levelCount: trialLevelCount(world), onStart: startLevel, onBack: leave,
    });
  }

  function openVillage() {
    session.openVillage();
    startLevel();
  }

  // ---- Livello ----

  function startMusic() {
    audio.startMusic(musicFor(session.world().level), { isTrial: session.run().mode === 'trial' });
  }

  function openLevelIntro() {
    const { level } = session.world();
    startMusic();
    states.change('levelIntro', {
      level, isReplay: session.run().mode === 'replay', onStart: startLevel, onBack: leave,
    });
  }

  function startLevel() {
    runner.reset();
    play();
  }

  function play() {
    input.showOptionalButtons(optionalButtons(session.world().level, session.run().powers));
    startMusic();
    states.change('playing');
  }

  /** Esce verso la schermata da cui si era entrati. La partita principale è già salvata. */
  function leave() {
    const { mode } = session.run();
    const trialWorld = session.trialWorld();
    session.leaveLevel();
    if (mode === 'story') menus.openMenu();
    else if (mode === 'trial') menus.openTrials(trialWorld);
    else menus.openMap();
  }

  function askToAbandonTrial() {
    menus.confirm({
      title: 'Abbandonare la prova?',
      message: 'Il tempo di questa corsa va perso. Record, medaglie e partita principale restano come sono.',
      confirmLabel: 'Sì, abbandona',
      onConfirm: leave,
      onCancel: () => openPause(),
    });
  }

  function openPause(reason = '') {
    audio.stopMusic();
    const isSaved = session.saveIfChanged();
    states.change('pause', {
      reason,
      isSaved,
      mode: session.run().mode,
      onResume: play,
      onOptions: () => menus.openOptions(openPause),
      onQuit: session.run().mode === 'trial' ? askToAbandonTrial : leave,
    });
  }

  function openWelcomeBack() {
    runner.reset();
    const level = session.world().level;
    openPause(`Bentornato, ${session.profile().name}! Riprendi da ${levelLabel(level)} – ${level.name}.`);
  }

  function pauseIfPlaying(reason) {
    if (states.current() === 'playing') openPause(reason);
  }

  // ---- Villaggio ----

  function questOfNpc(npcId) {
    return QUESTS.find((quest) => quest.npcId === npcId);
  }

  function openDialogue(npcId) {
    const quest = questOfNpc(npcId);
    const npcState = session.world().npcs.find((npc) => npc.id === npcId).state;
    states.change('dialogue', {
      quest,
      npcState,
      progress: session.profile().progress,
      onEnd: npcState === 'ready' ? () => openDelivery(quest) : play,
      onBack: play,
    });
  }

  function openDelivery(quest) {
    // Il salvataggio viene prima dell'animazione: chiudere la pagina adesso non perde la consegna.
    const { reward, newAchievements, hasUnlockedBonus } = session.deliver(quest.id);
    const finish = () => {
      if (hasUnlockedBonus) hud.notify(bonusNotice());
      announceAchievements(newAchievements);
      play();
    };
    audio.playUi('delivery');
    states.change('delivery', {
      quest,
      onDone: () => states.change('dialogue', {
        quest,
        npcState: 'thanks',
        reward,
        progress: session.profile().progress,
        onEnd: finish,
        onBack: finish,
      }),
    });
  }

  function announceAchievements(ids) {
    ids.forEach((id) => hud.notify(achievementNotice(id)));
  }

  // ---- Fine del livello ----

  function beginEnding() {
    audio.stopMusic();
    endingSeconds = 0;
    if (session.world().status === 'gameOver') session.concludeLostRun();
    else if (session.run().mode !== 'trial') resultsOfLevel = session.concludeCompletedLevel();
    states.change('ending');
  }

  function openLevelComplete() {
    const run = session.run();
    const { bonus, isLastLevel } = resultsOfLevel;
    const { level } = session.world();
    const isReplay = run.mode === 'replay';
    let proceed = continueGame;
    if (isReplay) proceed = leave;
    else if (isLastLevel) proceed = openVictory;
    const isAfterBoss = !isReplay && !isLastLevel && level.stage === 'boss';
    states.change('levelComplete', {
      level,
      coins: run.stats.coinsInLevel,
      bonus,
      score: run.score,
      isReplay,
      news: isAfterBoss ? newsAfterBoss(level) : [],
      onContinue: () => presentPowers(session.newPowers(), proceed),
      onVillage: isAfterBoss ? () => presentPowers(session.newPowers(), openVillage) : null,
    });
  }

  function newsAfterBoss({ world }) {
    const readyCount = countQuestsAt('ready', session.profile().progress);
    const readyText = readyCount === 1
      ? 'Al villaggio c’è un oggetto da consegnare.' : `Al villaggio ci sono ${readyCount} oggetti da consegnare.`;
    return [`Sbloccata la prova a tempo di ${worldByNumber(world).name}!`, ...(readyCount > 0 ? [readyText] : [])];
  }

  /** Una schermata per ogni potere appena ottenuto, poi `proceed`. */
  function presentPowers([power, ...others], proceed) {
    if (!power) {
      proceed();
      return;
    }
    audio.playUi('powerUnlocked');
    states.change('powerUnlocked', { power, onContinue: () => presentPowers(others, proceed) });
  }

  /** Fra un livello e l'altro della prova non ci sono schermate: il cronometro riparte subito. */
  function continueTrial() {
    const world = session.trialWorld();
    const result = session.concludeTrialLevel();
    if (!result) {
      startLevel();
      return;
    }
    announceAchievements(result.newAchievements);
    audio.playUi(result.medal ? 'achievement' : 'confirm');
    states.change('trialResult', { ...result, world, onRetry: () => startTrial(world), onLeave: leave });
  }

  function openUpgradeChoice() {
    const run = session.run();
    states.change('upgrade', {
      choices: pickUpgradeChoices(run, Math.random),
      nextLevelLabel: levelLabel(currentLevel(run)),
      onChoose: (upgrade) => {
        session.chooseUpgrade(upgrade);
        openLevelIntro();
      },
      onBack: leave,
    });
  }

  function openGameOver() {
    const { level } = session.world();
    const { mode, score } = session.run();
    const isReplay = mode === 'replay';
    states.change('gameOver', {
      level,
      score,
      isReplay,
      world: isReplay ? null : worldByNumber(level.world),
      restartScore: session.run().scoreAtWorldStart,
      onRetry: isReplay ? () => replayLevel(level) : continueGame,
      onLeave: leave,
    });
  }

  function openVictory() {
    const { score } = session.run();
    audio.startMusic(VICTORY_THEME);
    states.change('victory', { score, onMenu: leave });
  }

  // ---- Fotogrammi ----

  function updatePlaying(elapsedSeconds) {
    const outcome = runner.update(elapsedSeconds);
    switch (outcome.type) {
      case 'pause': openPause(); break;
      case 'ended': beginEnding(); break;
      case 'talk': openDialogue(outcome.npcId); break;
      case 'villageExit': leave(); break;
      default:
    }
  }

  function updateEnding(elapsedSeconds) {
    input.consumePressed(); // scarta le pressioni: non devono arrivare alla schermata seguente
    endingSeconds += elapsedSeconds;
    if (endingSeconds < ENDING_SECONDS) return;
    if (session.world().status === 'gameOver') openGameOver();
    else if (session.run().mode === 'trial') continueTrial();
    else openLevelComplete();
  }

  return {
    continueGame, startNewGame, replayLevel, startTrial, openVillage, resume: play, pauseIfPlaying, updatePlaying, updateEnding,
  };
}
