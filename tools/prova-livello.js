// Prova un livello senza aprire il gioco: node tools/prova-livello.js <idLivello> [--tappe "M1@48 T"]
//
// Controlla la mappa, cerca un percorso fino al traguardo con la vera fisica e verifica che ogni
// oggetto si possa prendere. Nei livelli di logica --tappe trova i movimenti esatti e li registra come
// soluzione del livello (formato delle tappe in tests/helpers/puzzle-search.js).

import { BONUS_LEVELS, levelById, levelLabel, LEVELS } from '../src/data/levels.js';
import { LIVES } from '../src/data/constants.js';
import { isBlock } from '../src/core/blocks.js';
import { createRun } from '../src/core/run.js';
import { createWorld } from '../src/core/world.js';
import { describeFights, fightBossFromManyStarts } from '../tests/helpers/boss-bot.js';
import { checkReachability } from '../tests/helpers/item-check.js';
import { describePickup, findMapProblems } from '../tests/helpers/level-rules.js';
import { exploreLevel, findWayToGoal } from '../tests/helpers/level-search.js';
import { isCheckpointSafe, isStartSafe } from '../tests/helpers/safety.js';
import { solvePuzzle } from '../tests/helpers/puzzle-search.js';
import { playSolution, readSolution, solutionPath, writeSolution } from '../tests/helpers/solutions.js';

let problemCount = 0;

function report(isOk, okText, problemText) {
  if (!isOk) problemCount += 1;
  console.log(isOk ? `  OK   ${okText}` : `  NO   ${problemText}`);
}

function note(text) {
  console.log(`       ${text}`);
}

function checkLevel(level, stages) {
  console.log(`${levelLabel(level)} "${level.name}" (${level.id}), ${level.rows[0].length} colonne`);
  const mapProblems = findMapProblems(level);
  report(mapProblems.length === 0, 'mappa valida', `mappa: ${mapProblems.join('\n       ')}`);
  if (mapProblems.length > 0) return;
  if (level.stage === 'boss') checkBoss(level);
  else if (level.puzzle) checkPuzzle(level, stages);
  else checkNormalLevel(level);
}

function checkSafety(level) {
  report(isStartSafe(level), 'partenza al sicuro', 'un nemico, un colpo o un laser raggiunge chi sta fermo alla partenza');
  report(isCheckpointSafe(level), 'checkpoint al sicuro', 'un nemico, un colpo o un laser raggiunge chi sta fermo al checkpoint');
}

function checkNormalLevel(level) {
  checkSafety(level);
  const exploration = checkGeometry(level);
  if (exploration.isGoalReachable) checkWay(level, exploration);
}

function checkPuzzle(level, stages) {
  checkSafety(level);
  const blocks = createWorld(level, createRun('occhiali')).solids.filter(isBlock);
  note(`blocchi: ${blocks.map((block, index) => `M${index + 1}${block.type === 'slidingBlock' ? ' (scivoloso)' : ''} a colonna ${block.x / 48}, riga ${block.y / 48}`).join('; ')}`);
  if (stages) recordSolution(level, stages);
  if (checkSolution(level)) checkGeometry(level, readSolution(level.id));
}

function recordSolution(level, stages) {
  const { solution, failedStage, situations } = solvePuzzle(level, stages);
  report(solution !== undefined, 'tutte le tappe sono possibili', `tappa ${failedStage} non raggiunta dopo ${situations} situazioni`);
  if (solution === undefined) return;
  writeSolution(level, solution);
  note(`soluzione salvata in ${solutionPath(level.id)}`);
}

function checkGeometry(level, solution = null) {
  const exploration = exploreLevel(level, { solution });
  if (exploration.isTruncated) {
    note(`ricerca interrotta dopo ${exploration.situations} situazioni: gli esiti "NO" qui sotto possono essere falsi allarmi`);
  }
  report(exploration.isGoalReachable, 'traguardo raggiungibile', 'traguardo irraggiungibile, anche senza nemici');
  const { missingItems, deadEnds } = checkReachability(level, exploration, solution);
  report(missingItems.length === 0, 'pezzo e oggetti tutti raggiungibili', `irraggiungibili: ${missingItems.map(describePickup).join('; ')}`);
  if (level.puzzle) {
    note('punti senza uscita: nei livelli di logica controllali a mano');
    return exploration;
  }
  const places = deadEnds.slice(0, 8).map(({ col, row }) => `riga ${row} colonna ${col}`).join('; ');
  report(deadEnds.length === 0, 'nessun punto senza uscita', `da qui non si arriva più al traguardo: ${places}`);
  return exploration;
}

function checkWay(level, exploration) {
  const way = findWayToGoal(level, exploration);
  if (!way) {
    report(false, '', 'con i nemici non trovo un percorso: forse sono troppi o troppo vicini');
    return;
  }
  report(way.livesLost === 0, `percorso trovato: ${way.seconds.toFixed(1)} s senza perdere vite`, `il percorso trovato costa ${way.livesLost} vite`);
}

function checkSolution(level) {
  const solution = readSolution(level.id);
  if (!solution) {
    report(false, '', `manca la soluzione registrata: indica le tappe con --tappe (vedi docs/05-guida-livelli.md)`);
    return false;
  }
  const { isComplete, livesLost, seconds, world } = playSolution(level, solution);
  const heroCell = `riga ${Math.floor((world.player.y + world.player.h - 1) / 48)}, colonna ${Math.floor(world.player.x / 48)}`;
  report(
    isComplete && livesLost === 0,
    `la soluzione registrata funziona (${seconds.toFixed(1)} s)`,
    `la soluzione registrata non funziona: vite perse ${livesLost}, eroe fermo alla ${heroCell}`,
  );
  return isComplete;
}

function checkBoss(level) {
  checkGeometry(level);
  const results = fightBossFromManyStarts(level);
  const summary = `giocatore automatico con ${LIVES.initial} vite: ${describeFights(results)}`;
  report(results.every(({ hasWon }) => hasWon), summary, summary);
}

const [levelId, option, stages] = process.argv.slice(2);
const level = levelById(levelId);
const isUsageValid = level && (option === undefined || (option === '--tappe' && stages));
if (!isUsageValid) {
  console.log('Uso: node tools/prova-livello.js <idLivello> [--tappe "M1@48 D T"]\nLivelli:');
  for (const known of [...LEVELS, ...BONUS_LEVELS]) console.log(`  ${levelLabel(known).padEnd(8)} ${known.id}`);
  process.exitCode = 2;
} else {
  checkLevel(level, stages);
  console.log(problemCount === 0 ? 'Tutto a posto.' : `Problemi trovati: ${problemCount}.`);
  process.exitCode = problemCount === 0 ? 0 : 1;
}
