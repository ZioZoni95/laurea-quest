// Effetti e musica sintetizzati con WebAudio: nessun file da scaricare.

import { VIEW_WIDTH } from '../data/constants.js';
import { trialVersionOf } from './music.js';
import { createMusicPlayer } from './musicPlayer.js';
import { SONGS } from './songs.js';
import { REPEAT_SECONDS, SOUNDS, SOUNDS_ONLY_IN_VIEW } from './sounds.js';
import { playSoundLayers } from './synth.js';

export const MUSIC_LEVEL = 0.45; // la musica sta sotto agli effetti anche a pari volume
const SCHEDULER_INTERVAL_MS = 60;
const SCHEDULE_AHEAD_SECONDS = 0.25;
// Lo stesso suono due volte nello stesso istante sarebbe solo più forte.
const MINIMUM_REPEAT_SECONDS = 0.04;

export function createAudio(settings) {
  const volumes = { music: settings.music, effects: settings.effects };
  let context = null; // creato al primo gesto: prima i browser lo terrebbero bloccato
  let musicOutput = null;
  let effectsOutput = null;
  let wantedTheme = null;
  let isTrialVersion = false;
  let player = null;
  let schedulerTimer = null;
  const lastPlayedAt = new Map();

  function applyVolumes() {
    if (!context) return;
    musicOutput.gain.value = volumes.music * MUSIC_LEVEL;
    effectsOutput.gain.value = volumes.effects;
  }

  function createContext() {
    const AudioContextClass = window.AudioContext ?? window.webkitAudioContext;
    if (!AudioContextClass) return;
    context = new AudioContextClass();
    const limiter = context.createDynamicsCompressor(); // evita distorsione con molti suoni insieme
    limiter.connect(context.destination);
    musicOutput = context.createGain();
    effectsOutput = context.createGain();
    musicOutput.connect(limiter);
    effectsOutput.connect(limiter);
    applyVolumes();
  }

  function playSound(name) {
    if (context?.state !== 'running' || !SOUNDS[name]) return;
    const now = context.currentTime;
    const minimumGap = REPEAT_SECONDS[name] ?? MINIMUM_REPEAT_SECONDS;
    if (now - (lastPlayedAt.get(name) ?? -Infinity) < minimumGap) return;
    lastPlayedAt.set(name, now);
    playSoundLayers(context, SOUNDS[name], now, effectsOutput);
  }

  function isAudible(event, cameraX) {
    if (!SOUNDS_ONLY_IN_VIEW.has(event.type)) return true;
    return event.x >= cameraX && event.x <= cameraX + VIEW_WIDTH;
  }

  function stopPlayer() {
    clearInterval(schedulerTimer);
    player?.stop();
    player = null;
  }

  function startPlayer() {
    const song = SONGS[wantedTheme];
    if (!context || player || !song) return;
    player = createMusicPlayer(context, isTrialVersion ? trialVersionOf(song) : song, musicOutput);
    schedulerTimer = setInterval(
      () => player.scheduleUntil(context.currentTime + SCHEDULE_AHEAD_SECONDS),
      SCHEDULER_INTERVAL_MS,
    );
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) context?.suspend();
    else context?.resume();
  });

  return {
    /** Da chiamare a ogni gesto dell'utente: su iPhone l'audio può essere sospeso di nuovo. */
    unlock() {
      if (!context) createContext();
      if (context && context.state !== 'running') context.resume();
      startPlayer();
    },
    playEvents(events, cameraX) {
      for (const event of events) {
        if (isAudible(event, cameraX)) playSound(event.type);
      }
    },
    playUi: playSound,
    /** `isTrial`: versione accelerata per la prova a tempo. */
    startMusic(theme, { isTrial = false } = {}) {
      if (theme === wantedTheme && isTrial === isTrialVersion) return;
      stopPlayer();
      wantedTheme = theme;
      isTrialVersion = isTrial;
      startPlayer();
    },
    stopMusic() {
      wantedTheme = null;
      stopPlayer();
    },
    setVolumes({ music, effects }) {
      volumes.music = music;
      volumes.effects = effects;
      applyVolumes();
    },
  };
}
