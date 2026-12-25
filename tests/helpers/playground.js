// Livello inventato con quasi tutte le meccaniche insieme, per prove con comandi casuali.

export const PLAYGROUND = {
  id: 'prova-meccaniche',
  name: 'Prova delle meccaniche',
  world: 9,
  stage: 1,
  theme: 'deserto',
  difficulty: 1,
  objective: 'Prova.',
  doubleJump: true,
  rows: [
    '............................................................',
    '............................................................',
    '..............................b.............................',
    '...........nn....................xyx.................g......',
    '........m..............................e...........====.....',
    '...o..........M..............M..............l...............',
    '......====..=====.........====....2.........l...............',
    '.....................M..M.....................j.............',
    '..P.MN...S..M..1..MM....u.k..M.D..q.......1.l......2..r...T.',
    '################..######.#######VV###.######################',
    '################..##############################.###########',
  ],
};

/** Come sopra, con le meccaniche della versione 3. */
export const PUZZLE_PLAYGROUND = {
  ...PLAYGROUND,
  id: 'prova-enigmi',
  name: 'Prova degli enigmi',
  rows: [
    '............................................................',
    '...................FF.......................................',
    '............................X....b..........................',
    '.......o....................X.......Y.......................',
    '..........M.....a...I.......X.......Y.........F.............',
    '........====...=========....X.......Y.........F.............',
    '......................................................K.....',
    '.........................M.......a....................K.....',
    '..P.I..M...i...A...r..I..M.IiX.j.M..I...i..A..q..K..M..K..T.',
    '#######>>>>>####<<<<<####.###<<>>.#<<<##.#>>>>>#############',
    '#######>>>>>####<<<<<########<<>>##<<<##.#>>>>>#############',
  ],
};

/** Sequenza ripetibile di numeri in [0, 1) (generatore congruenziale lineare). */
export function seededRandom(seed) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 2 ** 32;
    return state / 2 ** 32;
  };
}

/** Comandi casuali ma tenuti premuti per un po', come farebbe un giocatore. */
/** Come createRandomPlayer, ma usa anche i poteri. */
export function createRandomPowerPlayer(seed) {
  const nextInput = createRandomPlayer(seed);
  const random = seededRandom(seed + 1000);
  return () => ({
    ...nextInput(),
    jumpPressed: random() < 0.05,
    dashPressed: random() < 0.04,
    hugPressed: random() < 0.01,
    calmPressed: random() < 0.01,
  });
}

export function createRandomPlayer(seed) {
  const random = seededRandom(seed);
  let held = {};
  let stepsLeft = 0;
  return () => {
    if (stepsLeft > 0) {
      stepsLeft -= 1;
      return { ...held, jumpPressed: false, throwPressed: false };
    }
    stepsLeft = 3 + Math.floor(random() * 40);
    const direction = random();
    held = { left: direction < 0.35, right: direction > 0.45, down: random() < 0.15, jump: random() < 0.45 };
    return { ...held, jumpPressed: held.jump, throwPressed: random() < 0.1 };
  };
}
