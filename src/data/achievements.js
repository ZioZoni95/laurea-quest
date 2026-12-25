// Obiettivi. checkAchievements va chiamata dopo ogni passo di simulazione, con il progresso già
// aggiornato (applyEvents e, a fine livello, completeLevel) ma prima di finishLevel e
// dell'avanzamento di run.levelIndex. Va richiamata anche dopo deliverQuest e recordTrial, con events: [].

import { countCompletedQuests, createProgress } from '../core/progress.js';
import { currentLevel } from '../core/run.js';
import { LIVES } from './constants.js';
import { LEVELS } from './levels.js';
import { POWERS } from './powers.js';
import { PIECES_PER_QUEST, QUESTS } from './quests.js';
import { WORLDS } from './worlds.js';

const STOMPS_GOAL = 10;
const COINS_GOAL = 100;
const FAST_LEVEL_SECONDS = 45;
const HALF_COURSE_WORLD = WORLDS.length / 2;
const SOME_PUZZLES = 5;
const HUG_GROUP = 3;

// isReached è separata dai dati mostrati a schermo, ma vicina: una voce, una regola.
const DEFINITIONS = [
  {
    id: 'matricola',
    name: 'Matricola',
    description: 'Completa il primo livello.',
    icon: 'sign',
    isReached: ({ events, run }) => hasCompletedLevel(events, run, (level) => level === LEVELS[0]),
  },
  {
    id: 'riccio-per-capello',
    name: 'Un riccio per capello',
    description: 'Sconfiggi un riccio saltandoci sopra.',
    icon: 'hedgehog',
    isReached: ({ events }) => hasDefeated(events, { enemyType: 'hedgehog', method: 'stomp' }),
  },
  {
    id: 'dillo-con-un-fiore',
    name: 'Dillo con un fiore',
    description: 'Sconfiggi un nemico lanciando un fiore.',
    icon: 'flower',
    isReached: ({ events }) => hasDefeated(events, { method: 'flower' }),
  },
  {
    id: 'pipistrello-bocciato',
    name: 'Pipistrello bocciato',
    description: 'Sconfiggi un pipistrello.',
    icon: 'bat',
    isReached: ({ events }) => hasDefeated(events, { enemyType: 'bat' }),
  },
  {
    id: 'suole-consumate',
    name: 'Suole consumate',
    description: `Salta in testa a ${STOMPS_GOAL} nemici nella stessa partita.`,
    icon: 'crate',
    isReached: ({ run }) => run.stats.stomps >= STOMPS_GOAL,
  },
  {
    id: 'borsa-di-studio',
    name: 'Borsa di studio',
    description: `Raccogli ${LIVES.coinsPerExtraLife} monete in una partita.`,
    icon: 'coin',
    isReached: ({ run }) => run.coins >= LIVES.coinsPerExtraLife,
  },
  {
    id: 'paperone-fuori-corso',
    name: 'Paperone fuori corso',
    description: `Raccogli ${COINS_GOAL} monete in una partita.`,
    icon: 'coin',
    isReached: ({ run }) => run.coins >= COINS_GOAL,
  },
  {
    id: 'trenta-e-lode',
    name: 'Trenta e lode',
    description: 'Finisci un livello con tutte le sue monete.',
    icon: 'books',
    isReached: ({ events, world }) => hasEvent(events, 'levelComplete') && hasCollectedAll(world, 'coin'),
  },
  {
    id: 'promosso-al-primo-appello',
    name: 'Promosso al primo appello',
    description: 'Finisci un livello senza perdere vite.',
    icon: 'university',
    isReached: ({ events, run }) => hasEvent(events, 'levelComplete') && run.stats.livesLostInLevel === 0,
  },
  {
    id: 'cuore-d-oro',
    name: 'Cuore d’oro',
    description: `Arriva a ${LIVES.max} vite.`,
    icon: 'heart',
    isReached: ({ run }) => run.lives >= LIVES.max,
  },
  {
    id: 'due-salti-in-corridoio',
    name: 'Due salti in corridoio',
    description: 'Fai il tuo primo doppio salto.',
    icon: 'platform',
    isReached: ({ events }) => hasEvent(events, 'doubleJump'),
  },
  {
    id: 'sessione-lampo',
    name: 'Sessione lampo',
    description: `Finisci un livello in meno di ${FAST_LEVEL_SECONDS} secondi.`,
    icon: 'lamp',
    isReached: ({ events, run }) =>
      hasEvent(events, 'levelComplete') && run.stats.levelTime < FAST_LEVEL_SECONDS,
  },
  {
    id: 'cin-cin',
    name: 'Cin cin!',
    description: 'Raccogli tutti i calici dell’aperitivo in terrazza.',
    icon: 'glass',
    isReached: ({ events, world, run }) =>
      hasEvent(events, 'glass') && currentLevel(run).stage === 'bonus' && hasCollectedAll(world, 'glass'),
  },
  {
    id: 'dottore-dottore',
    name: 'Dottore! Dottore!',
    description: 'Completa tutti i livelli e brinda alla laurea.',
    icon: 'goal',
    isReached: ({ events, run }) => hasCompletedGame(events, run),
  },
  {
    id: 'centodieci-e-lode',
    name: 'Centodieci e lode',
    description: 'Completa il gioco senza perdere nemmeno una vita.',
    icon: 'logo',
    isReached: ({ events, run }) => hasCompletedGame(events, run) && run.stats.livesLost === 0,
  },

  // ---- Meccaniche dei mondi ----
  {
    id: 'traslocatore',
    name: 'Traslocatore',
    description: 'Sposta il tuo primo blocco.',
    icon: 'block',
    isReached: ({ events }) => hasEvent(events, 'blockPush'),
  },
  {
    id: 'apriti-sesamo',
    name: 'Apriti sesamo',
    description: 'Apri una porta premendo tutti i pulsanti.',
    icon: 'door',
    isReached: ({ events }) => hasEvent(events, 'doorOpen'),
  },
  {
    id: 'logica-applicata',
    name: 'Logica applicata',
    description: `Risolvi ${SOME_PUZZLES} livelli di logica.`,
    icon: 'button-down',
    isReached: ({ progress }) => countCompletedLevels(progress, (level) => level.puzzle) >= SOME_PUZZLES,
  },
  {
    id: 'molla-tutto',
    name: 'Molla tutto',
    description: 'Fatti lanciare in aria da una molla.',
    icon: 'spring',
    isReached: ({ events }) => hasEvent(events, 'spring'),
  },
  {
    id: 'via-del-tubo',
    name: 'Per la via del tubo',
    description: 'Viaggia dentro un tubo.',
    icon: 'pipe',
    isReached: ({ events }) => hasEvent(events, 'pipe'),
  },
  {
    id: 'corazza-inutile',
    name: 'Corazza inutile',
    description: 'Sconfiggi un nemico corazzato: saltargli in testa non basta.',
    icon: 'armadillo',
    isReached: ({ events }) => hasDefeated(events, { behavior: 'armored' }),
  },
  {
    id: 'laurea-in-apnea',
    name: 'Laurea in apnea',
    description: 'Completa un livello sott’acqua.',
    icon: 'jellyfish',
    isReached: ({ events, run }) => hasCompletedLevel(events, run, (level) => level.water),
  },
  {
    id: 'piccolo-passo',
    name: 'Un piccolo passo',
    description: 'Completa un livello a bassa gravità.',
    icon: 'saucer',
    isReached: ({ events, run }) => hasCompletedLevel(events, run, (level) => level.lowGravity),
  },

  // ---- Boss e mondi ----
  {
    id: 'fine-della-lezione',
    name: 'Fine della lezione',
    description: 'Sconfiggi il Professor Gufo.',
    icon: 'boss-gufo-idle',
    isReached: ({ events }) => events.some((event) => event.type === 'bossDefeated' && event.bossId === 'gufo'),
  },
  {
    id: 'esame-senza-macchia',
    name: 'Esame senza macchia',
    description: 'Sconfiggi un boss senza perdere vite.',
    icon: 'university',
    isReached: ({ events, run }) => hasEvent(events, 'bossDefeated') && run.stats.livesLostInLevel === 0,
  },
  {
    id: 'meta-del-corso',
    name: 'Metà del corso',
    description: `Sconfiggi il boss del mondo ${HALF_COURSE_WORLD}.`,
    icon: `boss-${WORLDS[HALF_COURSE_WORLD - 1].boss.id}-idle`,
    isReached: ({ events, run }) =>
      hasCompletedLevel(events, run, (level) => level.stage === 'boss' && level.world === HALF_COURSE_WORLD),
  },
  {
    id: 'collegio-docenti',
    name: 'Collegio docenti',
    description: `Sconfiggi tutti i ${WORLDS.length} boss.`,
    icon: `boss-${WORLDS.at(-1).boss.id}-idle`,
    isReached: ({ progress }) => countCompletedLevels(progress, (level) => level.stage === 'boss') === WORLDS.length,
  },

  // ---- Missioni ----
  {
    id: 'primo-indizio',
    name: 'Primo indizio',
    description: 'Trova un pezzo di una missione.',
    icon: 'piece-campanella-1',
    isReached: ({ progress }) => progress.pieces.size > 0,
  },
  {
    id: 'missione-compiuta',
    name: 'Missione compiuta',
    description: 'Riconsegna il primo oggetto al villaggio.',
    icon: 'quest-campanella',
    isReached: ({ progress }) => countCompletedQuests(progress) > 0,
  },
  {
    id: 'amico-di-tutti',
    name: 'Amico di tutti',
    description: `Incontra tutti i ${QUESTS.length} personaggi.`,
    icon: 'npc-pina',
    isReached: ({ progress }) => progress.metNpcs.size === QUESTS.length,
  },
  {
    id: 'oggetti-smarriti',
    name: 'Ufficio oggetti smarriti',
    description: `Ritrova tutti i ${QUESTS.length * PIECES_PER_QUEST} pezzi.`,
    icon: 'quest-nucleo',
    isReached: ({ progress }) => progress.pieces.size === QUESTS.length * PIECES_PER_QUEST,
  },
  {
    id: 'offro-io',
    name: 'Offro io!',
    description: 'Completa il livello bonus in terrazza.',
    icon: 'glass',
    isReached: ({ events, run }) => hasCompletedLevel(events, run, (level) => level.stage === 'bonus'),
  },
  {
    id: 'quattro-chiacchiere',
    name: 'Quattro chiacchiere',
    description: 'Parla con qualcuno al villaggio.',
    icon: 'npc-celeste',
    isReached: ({ events }) => hasEvent(events, 'talk'),
  },
  {
    id: 'villaggio-in-festa',
    name: 'Villaggio in festa',
    description: `Riconsegna tutti i ${QUESTS.length} oggetti.`,
    icon: 'quest-torta',
    isReached: ({ progress }) => countCompletedQuests(progress) === QUESTS.length,
  },

  // ---- Enigmi ----
  {
    id: 'palla-di-cannone',
    name: 'Palla di cannone',
    description: 'Fatti sparare da un cannone.',
    icon: 'cannon',
    isReached: ({ events }) => hasEvent(events, 'cannon'),
  },
  {
    id: 'chiavi-in-mano',
    name: 'Chiavi in mano',
    description: 'Apri una serratura.',
    icon: 'key',
    isReached: ({ events }) => hasEvent(events, 'lockOpen'),
  },
  {
    id: 'questione-di-leva',
    name: 'Questione di leva',
    description: 'Aziona una leva e scambia i muri.',
    icon: 'lever-right',
    isReached: ({ events }) => hasEvent(events, 'lever'),
  },
  {
    id: 'rompiscatole',
    name: 'Rompiscatole',
    description: 'Manda in pezzi una cassa fragile.',
    icon: 'fragile',
    isReached: ({ events }) => hasEvent(events, 'fragileBreak'),
  },

  // ---- Poteri ----
  {
    id: 'primo-potere',
    name: 'Laurea in superpoteri',
    description: 'Sblocca il tuo primo potere.',
    icon: 'power-abbraccio',
    isReached: ({ progress }) => progress.powers.size > 0,
  },
  {
    id: 'curriculum-completo',
    name: 'Curriculum completo',
    description: `Sblocca tutti i ${POWERS.length} poteri.`,
    icon: 'power-parete',
    isReached: ({ progress }) => progress.powers.size === POWERS.length,
  },
  {
    id: 'abbraccio-di-gruppo',
    name: 'Abbraccio di gruppo',
    description: `Sconfiggi ${HUG_GROUP} nemici con un solo abbraccio.`,
    icon: 'power-abbraccio',
    isReached: ({ events }) => events.filter((event) => event.type === 'enemyDefeated' && event.method === 'hug').length >= HUG_GROUP,
  },
  {
    id: 'argomento-pesante',
    name: 'Argomento pesante',
    description: 'Sconfiggi un nemico corazzato con lo schianto.',
    icon: 'power-schianto',
    isReached: ({ events }) => hasDefeated(events, { behavior: 'armored', method: 'slam' }),
  },
  {
    id: 'un-bel-respiro',
    name: 'Un bel respiro',
    description: 'Usa la Calma da esame.',
    icon: 'power-calma',
    isReached: ({ events }) => hasEvent(events, 'calmStart'),
  },

  // ---- Prove a tempo ----
  {
    id: 'contro-il-tempo',
    name: 'Contro il tempo',
    description: 'Finisci una prova a tempo.',
    icon: 'medal-bronzo',
    isReached: ({ progress }) => Object.keys(progress.trials).length > 0,
  },
  {
    id: 'oro-colato',
    name: 'Oro colato',
    description: 'Vinci una medaglia d’oro in una prova a tempo.',
    icon: 'medal-oro',
    isReached: ({ progress }) => Object.values(progress.trials).some(({ medal }) => medal === 'oro'),
  },
  {
    id: 'medagliere',
    name: 'Medagliere pieno',
    description: 'Vinci una medaglia nella prova a tempo di ogni mondo.',
    icon: 'medal-argento',
    isReached: ({ progress }) => WORLDS.every(({ number }) => Boolean(progress.trials[number]?.medal)),
  },
];

export const ACHIEVEMENTS = DEFINITIONS.map(({ id, name, description, icon }) => ({ id, name, description, icon }));

/** Restituisce gli id appena raggiunti, senza modificare nulla. */
export function checkAchievements({ events, world, run, unlocked, progress = createProgress() }) {
  const situation = { events, world, run, progress };
  return DEFINITIONS
    .filter((achievement) => !unlocked.has(achievement.id) && achievement.isReached(situation))
    .map((achievement) => achievement.id);
}

function hasEvent(events, type) {
  return events.some((event) => event.type === type);
}

/** wanted: proprietà che l'evento deve avere, per esempio { enemyType, method }. */
function hasDefeated(events, wanted) {
  return events.some((event) => (
    event.type === 'enemyDefeated' && Object.entries(wanted).every(([key, value]) => event[key] === value)
  ));
}

function hasCollectedAll(world, pickupType) {
  return world.pickups.every((pickup) => pickup.type !== pickupType || pickup.taken);
}

function hasCompletedLevel(events, run, isWanted) {
  return hasEvent(events, 'levelComplete') && Boolean(isWanted(currentLevel(run)));
}

function countCompletedLevels(progress, isWanted) {
  return LEVELS.filter((level) => progress.completedLevels.has(level.id) && isWanted(level)).length;
}

/** L'allenamento dalla mappa non vale: conta la partita principale arrivata all'ultima tappa. */
function hasCompletedGame(events, run) {
  return run.mode === 'story' && hasCompletedLevel(events, run, (level) => level === LEVELS.at(-1));
}
