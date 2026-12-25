// Calcola i tempi delle medaglie delle prove a tempo e riscrive src/data/medalTimes.js:
//   node tools/calcola-medaglie.js
//
// Per ogni livello parte dal tempo della ricerca automatica (o dalla soluzione registrata, nei livelli
// di logica), somma i livelli del mondo e moltiplica. Va rilanciato quando cambiano i livelli.

import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { levelLabel, LEVELS } from '../src/data/levels.js';
import { WORLDS } from '../src/data/worlds.js';
import { exploreLevel, findWayToGoal } from '../tests/helpers/level-search.js';
import { playSolution, readSolution } from '../tests/helpers/solutions.js';

const OUTPUT_PATH = fileURLToPath(new URL('../src/data/medalTimes.js', import.meta.url));
// La ricerca corre sempre e non esita mai: una persona brava ci mette circa la metà in più. Con il
// bronzo si può anche sbagliare strada e perdere qualche vita.
const FACTORS = { bronzo: 3.5, argento: 2.2, oro: 1.6 };
const ROUNDING_SECONDS = 5;
const MISSING_LEVEL_SECONDS = 25; // stima per i livelli non ancora scritti o senza percorso

function searchSeconds(level) {
  if (level.puzzle) {
    const solution = readSolution(level.id);
    const result = solution && playSolution(level, solution);
    return result?.isComplete ? result.seconds : null;
  }
  return findWayToGoal(level, exploreLevel(level))?.seconds ?? null;
}

function worldSeconds(world) {
  let total = 0;
  for (let stage = 1; stage <= world.levelCount; stage += 1) {
    const level = LEVELS.find((candidate) => candidate.world === world.number && candidate.stage === stage);
    const seconds = level ? searchSeconds(level) : null;
    const name = level ? `${levelLabel(level)} ${level.name}` : `${stage}-${world.number}`;
    console.log(seconds === null ? `${name}: STIMA ${MISSING_LEVEL_SECONDS} s` : `${name}: ${seconds.toFixed(1)} s`);
    total += seconds ?? MISSING_LEVEL_SECONDS;
  }
  return total;
}

function medalLine(world) {
  const seconds = worldSeconds(world);
  const times = Object.entries(FACTORS)
    .map(([medal, factor]) => `${medal}: ${Math.ceil((seconds * factor) / ROUNDING_SECONDS) * ROUNDING_SECONDS}`);
  return `  ${world.number}: { ${times.join(', ')} },`;
}

const lines = WORLDS.map(medalLine);
writeFileSync(OUTPUT_PATH, `// File scritto da tools/calcola-medaglie.js: non modificarlo a mano.
// Per ogni mondo, tempo massimo in secondi per ogni medaglia.

export const MEDAL_TIMES = {
${lines.join('\n')}
};
`);
console.log(`Scritto ${OUTPUT_PATH}`);
