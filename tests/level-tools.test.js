// Prove degli strumenti di chi scrive i livelli: se sbagliano loro, i livelli sembrano a posto e non lo sono.

import assert from 'node:assert/strict';
import test from 'node:test';
import { buildLevel, GROUND } from './helpers/fixtures.js';
import { findMapProblems } from './helpers/level-rules.js';
import { exploreLevel, findWayToGoal } from './helpers/level-search.js';
import { formatSolution, parseSolution } from './helpers/moves.js';
import { solvePuzzle } from './helpers/puzzle-search.js';
import { playSolution } from './helpers/solutions.js';

const describe = (exploration) => exploration.unreachable.map(({ type }) => type);

/** Esplora, attraversa e rigioca la soluzione trovata. */
function solve(rows, options) {
  const level = buildLevel(rows, { doubleJump: true, ...options });
  const exploration = exploreLevel(level);
  const way = exploration.isGoalReachable ? findWayToGoal(level, exploration) : null;
  if (way) assert.ok(playSolution(level, way.solution).isComplete, 'la soluzione rigiocata deve funzionare');
  return { exploration, way };
}

test('le mosse si scrivono e si rileggono uguali', () => {
  const text = 'R40 RJ25 .j3 L10 .J8 .T1 D61';
  assert.equal(formatSolution(parseSolution(`${text} # commento`)), text);
  assert.throws(() => parseSolution('R40 X3'), /Mossa non valida/);
  assert.equal(formatSolution([{ right: true, steps: 8 }, { right: true, steps: 8 }]), 'R16');
});

test('trova un muro invalicabile e un oggetto irraggiungibile', () => {
  const wall = Array.from({ length: 9 }, () => `${'.'.repeat(12)}#`);
  wall[8] = `.P..........#${'.'.repeat(16)}T`;
  assert.equal(solve([...wall, GROUND]).exploration.isGoalReachable, false);
  const closed = solve(['.P..D..................u.....T', GROUND]);
  assert.equal(closed.exploration.isGoalReachable, true, 'una porta bassa si scavalca');
  const coin = solve(['.', '#####', '#.o.#', '#####', '.', '.P...........................T', GROUND]);
  assert.deepEqual(describe(coin.exploration), ['coin']);
});

test('scopre i punti senza uscita', () => {
  const well = ['.P...........................T', '#####..#######################', '#####..#######################'];
  const deep = [well[0], ...Array.from({ length: 7 }, () => well[1]), '##############################', GROUND];
  const { exploration } = solve(deep);
  assert.ok(exploration.isGoalReachable);
  assert.ok(exploration.deadEnds.length > 0);
});

test('attraversa piattaforme, tubi, nuvole, arcobaleni, laser e molle', () => {
  const cases = {
    piattaforma: [['.P...........................T', '#####m.........###############', '#####..........###############'], {}],
    tubi: [[...Array.from({ length: 8 }, () => '............#.................'), '.P....1.....#.....1..........T', GROUND, GROUND], {}],
    arcobaleni: [['.', '....x..y..x..y..x..y..........', '.P...........................T', '####...................#######'], {}],
    nuvole: [['.P...........................T', '####..nn..nn..nn..nn...#######', '####...................#######'], {}],
    laser: [['....l...l...l', '....l...l...l', '....l...l...l', '....l...l...l', '.P..l...l...l................T', GROUND], { doubleJump: false }],
    acqua: [['.P...........................T', '####...................#######', '####...................#######'], { water: true }],
    gravita: [['.P...........................T', '########............##########', '########............##########'], { lowGravity: true }],
  };
  for (const [name, [rows, options]] of Object.entries(cases)) {
    const { way } = solve(rows, options);
    assert.ok(way, name);
    assert.equal(way.livesLost, 0, name);
  }
});

test('risolve un rompicapo con blocchi, pulsante e porta', () => {
  const door = '..............D...............';
  const rows = [...Array.from({ length: 8 }, () => door), '.P....M....u..D..............T', GROUND, GROUND];
  const level = buildLevel(rows, { doubleJump: true, puzzle: true });
  const { solution } = solvePuzzle(level, 'M1@11 D T');
  assert.ok(playSolution(level, solution).isComplete);
  assert.ok(exploreLevel(level, { solution }).isGoalReachable);
  assert.equal(solvePuzzle(level, 'E@20,4', { maxStates: 3000 }).failedStage, 'E@20,4', 'lassù non si sta in piedi');
  assert.throws(() => solvePuzzle(level, 'X3'), /Tappa non valida/);
});

test('un enigma senza soluzione non passa', () => {
  // La porta arriva fino in cima e il muro ferma il blocco prima del pulsante.
  const door = '..............D...............';
  const rows = [...Array.from({ length: 8 }, () => door), '.P....M.#..u..D..............T', GROUND, GROUND];
  const level = buildLevel(rows, { doubleJump: true, puzzle: true });
  assert.equal(solvePuzzle(level, 'M1@11 D T', { maxStates: 3000 }).failedStage, 'M1@11');
  const attempt = 'R300';
  assert.equal(playSolution(level, attempt).isComplete, false);
  assert.equal(exploreLevel(level, { solution: attempt }).isGoalReachable, false);
});

test('in un rompicapo trova un oggetto irraggiungibile anche se il traguardo si raggiunge', () => {
  const rows = ['.', '#####', '#.o.#', '#####', '.', '.P....M................o.....T', GROUND, GROUND];
  const level = buildLevel(rows, { doubleJump: true, puzzle: true });
  const exploration = exploreLevel(level, { solution: 'R16' });
  assert.ok(exploration.isGoalReachable);
  assert.deepEqual(describe(exploration), ['coin']);
});

test('in acqua non dà per irraggiungibile ciò che dipende dalla rincorsa', () => {
  const maps = [
    ['....#....o....................', '.', '.....#........................', '.P...........................T'],
    ['......o.#.....................', '.', '.P.......#...................T'],
  ];
  for (const rows of maps) {
    const { exploration } = solve([...rows, GROUND], { water: true });
    assert.deepEqual(describe(exploration), []);
    assert.deepEqual(exploration.deadEnds, []);
  }
});

test('una tappa "i" riaziona davvero la leva, senza passare dal ripristino', () => {
  const rows = ['.P...i.......................T', GROUND, GROUND];
  const level = buildLevel(rows, { puzzle: true });
  const { solution } = solvePuzzle(level, 'i E@12,8 i T');
  assert.ok(playSolution(level, solution).isComplete);
  assert.doesNotMatch(solution, /D/);
});

test('le regole della mappa segnalano gli errori comuni', () => {
  const problemsOf = (rows, options) => findMapProblems(buildLevel(rows, options)).join('\n');
  const valid = ['.P.N...k..g..................T', GROUND, GROUND];
  assert.equal(problemsOf(valid).replace('manca il campo objective', ''), '');
  assert.match(problemsOf(['.P.N...k..g...s..............T', GROUND]), /non ha il nemico "s"/);
  assert.match(problemsOf(['.P.N...k..g...1..............T', GROUND]), /tubo 1/);
  assert.match(problemsOf(['.P.N...k..g...D..............T', GROUND]), /nessun pulsante/);
  assert.match(problemsOf(['.P.N...k..g..................T', GROUND.replace('#', '.').replace('.#', '..')]), /manca il pavimento/);
  assert.match(problemsOf(['.P.....k.....................T', GROUND]), /"g" compare 0 volte/);
  assert.match(problemsOf(['.P.N...k..g..z...............T', GROUND]), /carattere sconosciuto "z"/);
  assert.match(problemsOf(valid, { puzzle: true }), /livello di logica/);
});
