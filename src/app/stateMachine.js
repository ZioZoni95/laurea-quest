// Stati del gioco e passaggi ammessi. Ogni stato ha la schermata omonima, tranne
// "playing" (si gioca) ed "ending" (ultimi istanti dopo la fine del livello).

// Come può proseguire una partita salvata: metà livello, carta da scegliere, inizio della tappa.
const RESUME_STATES = ['pause', 'upgrade', 'levelIntro'];

// Il villaggio si apre già in gioco, senza presentazione.

const TRANSITIONS = {
  loading: ['menu'],
  menu: [
    'profiles', 'newProfile', 'map', 'quests', 'powers', 'trials', 'playing', 'scores', 'achievements', 'options', 'help', ...RESUME_STATES,
  ],
  profiles: ['menu', 'newProfile', 'confirm'],
  newProfile: ['menu', 'profiles', 'hero'],
  hero: ['newProfile', 'levelIntro'],
  map: ['menu', 'playing', ...RESUME_STATES],
  quests: ['menu', 'playing'],
  powers: ['menu'],
  trials: ['menu', 'trialIntro'],
  trialIntro: ['trials', 'playing'],
  trialResult: ['trials', 'trialIntro'],
  help: ['menu'],
  scores: ['menu'],
  achievements: ['menu'],
  options: ['menu', 'pause', 'controller', 'confirm'],
  controller: ['options'],
  confirm: ['options', 'profiles', 'pause', 'trials'],
  levelIntro: ['playing', 'menu', 'map'],
  playing: ['pause', 'ending', 'dialogue', 'map'],
  dialogue: ['playing', 'delivery'],
  delivery: ['dialogue'],
  pause: ['playing', 'options', 'menu', 'map', 'confirm'],
  ending: ['levelComplete', 'gameOver', 'playing', 'trialResult'],
  levelComplete: ['powerUnlocked', 'upgrade', 'victory', 'map', 'playing'],
  powerUnlocked: ['upgrade', 'victory', 'map', 'playing'],
  upgrade: ['levelIntro', 'menu'],
  gameOver: ['levelIntro', 'menu', 'map'],
  victory: ['menu'],
};

/** `onEnter(state, props)` è chiamata a ogni passaggio. */
export function createStateMachine(onEnter) {
  let state = 'loading';
  return {
    current: () => state,
    change(nextState, props = {}) {
      if (!TRANSITIONS[state].includes(nextState)) {
        throw new Error(`Passaggio non previsto: ${state} → ${nextState}`);
      }
      state = nextState;
      onEnter(state, props);
    },
  };
}
