// Passaggi fuori dalla partita: menu, partite salvate, mappa, missioni, opzioni.

import { createProgress, isTrialUnlocked } from '../core/progress.js';
import { LEVELS } from '../data/levels.js';
import {
  MAX_PROFILES, clearScores, deleteProfile, listProfiles, loadScores, saveSettings, unreadableProfileIds,
} from '../ui/storage.js';

/**
 * `context`: { session, states, input, audio, settings, toggleFullscreen }.
 * `play`: le entrate nella partita, da createPlayFlow.
 */
export function createMenuFlow(context, play) {
  const { session, states, input, audio, settings, toggleFullscreen } = context;

  function openMenu() {
    const profile = session.profile();
    audio.startMusic('menu');
    states.change('menu', {
      profile,
      progress: profile?.progress ?? createProgress(),
      isSaved: session.isSaved(),
      onContinue: play.continueGame,
      onNewProfile: () => openNewProfile(openMenu),
      onProfiles: openProfiles,
      onMap: openMap,
      onVillage: play.openVillage,
      onTrials: () => openTrials(),
      onQuests: () => states.change('quests', {
        progress: profile.progress, onVillage: play.openVillage, onBack: openMenu,
      }),
      onPowers: () => states.change('powers', { powers: profile.progress.powers, onBack: openMenu }),
      onScores: openScores,
      onAchievements: () => states.change('achievements', { unlocked: profile.unlocked, onBack: openMenu }),
      onOptions: () => openOptions(openMenu),
      onHelp: () => states.change('help', { onBack: openMenu }),
    });
  }

  // ---- Partite ----

  function openProfiles() {
    states.change('profiles', {
      profiles: listProfiles(),
      currentId: session.profile()?.id ?? null,
      maximum: MAX_PROFILES,
      unreadableCount: unreadableProfileIds().length,
      onChoose: (id) => {
        session.openProfile(id);
        openMenu();
      },
      onCreate: () => openNewProfile(openProfiles),
      onDelete: openDeleteConfirmation,
      onDeleteUnreadable: openDeleteUnreadableConfirmation,
      onBack: openMenu,
    });
  }

  function openNewProfile(goBack) {
    states.change('newProfile', {
      initialName: settings.lastName,
      preferGrid: input.gamepadName() !== null || document.body.classList.contains('has-touch'),
      onSaveName: (name) => {
        settings.lastName = name;
        saveSettings(settings);
        openHeroChoice(name, goBack);
      },
      onBack: goBack,
    });
  }

  function openHeroChoice(name, goBack) {
    states.change('hero', {
      name,
      onChoose: (heroId) => {
        session.openNewProfile({ name, heroId });
        play.startNewGame();
      },
      onBack: () => openNewProfile(goBack),
    });
  }

  function openDeleteConfirmation(profile) {
    states.change('confirm', {
      title: `Eliminare ${profile.name}?`,
      message: 'Livelli, pezzi, missioni e obiettivi di questa partita andranno persi per sempre. Il punteggio in classifica resta.',
      confirmLabel: 'Sì, elimina',
      onConfirm: () => {
        deleteProfile(profile.id);
        session.openLastProfile();
        openProfiles();
      },
      onCancel: openProfiles,
    });
  }

  function openDeleteUnreadableConfirmation() {
    states.change('confirm', {
      title: 'Eliminare i dati rovinati?',
      message: 'Sono salvataggi che il gioco non riesce più a leggere. Le altre partite non vengono toccate.',
      confirmLabel: 'Sì, elimina',
      onConfirm: () => {
        unreadableProfileIds().forEach(deleteProfile);
        openProfiles();
      },
      onCancel: openProfiles,
    });
  }

  // ---- Mappa, classifica, opzioni ----

  function openMap() {
    audio.startMusic('menu');
    const { progress } = session.profile();
    const currentLevel = progress.savedRun ? LEVELS[progress.savedRun.run.levelIndex] : null;
    states.change('map', {
      progress,
      currentLevel,
      onVillage: play.openVillage,
      onChooseLevel: (level) => (level === currentLevel ? play.continueGame() : play.replayLevel(level)),
      onBack: openMenu,
    });
  }

  /** `selectedWorld`: quello della prova appena corsa, se ce n'è una. */
  function openTrials(selectedWorld = null) {
    const { progress, id } = session.profile();
    audio.startMusic('menu');
    states.change('trials', {
      progress,
      profileId: id,
      selectedWorld,
      isUnlocked: (worldNumber) => isTrialUnlocked(progress, worldNumber),
      onStart: play.startTrial,
      onBack: openMenu,
    });
  }

  function openScores() {
    states.change('scores', {
      scores: loadScores(), currentProfileId: session.profile()?.id ?? null, onBack: openMenu,
    });
  }

  /** `goBack` riporta al menu o alla pausa, da dove si sono aperte le opzioni. */
  function openOptions(goBack) {
    const reopen = () => openOptions(goBack);
    const isInGame = session.run() !== null;
    states.change('options', {
      settings,
      isFullscreenAvailable: Boolean(document.documentElement.requestFullscreen),
      onMusicChange: (volume) => changeVolume('music', volume),
      onEffectsChange: (volume) => changeVolume('effects', volume),
      onFullscreen: toggleFullscreen,
      onController: () => states.change('controller', { input, onBack: reopen }),
      onClearScores: isInGame ? null : () => openClearScoresConfirmation(reopen),
      onBack: () => goBack(),
    });
  }

  function changeVolume(name, volume) {
    settings[name] = volume;
    saveSettings(settings);
    audio.setVolumes(settings);
    if (name === 'effects') audio.playUi('coin');
  }

  function openClearScoresConfirmation(goBack) {
    states.change('confirm', {
      title: 'Azzerare le classifiche?',
      message: 'Punteggi e tempi delle prove saranno cancellati per sempre da questo dispositivo. Le partite salvate restano: si eliminano da “Partite”.',
      confirmLabel: 'Sì, azzera',
      onConfirm: () => {
        clearScores();
        goBack();
      },
      onCancel: goBack,
    });
  }

  const confirm = (question) => states.change('confirm', question);

  return { openMenu, openMap, openTrials, openOptions, confirm };
}
