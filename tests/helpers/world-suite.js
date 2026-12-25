// Prove comuni a tutti i livelli di un mondo. Ogni mondo ha il proprio file in tests/livelli/, così
// Node li esegue in parallelo e si può provarne uno solo.

import assert from 'node:assert/strict';
import test from 'node:test';
import { LIVES } from '../../src/data/constants.js';
import { levelLabel, LEVELS } from '../../src/data/levels.js';
import { describeFights, fightBossFromManyStarts } from './boss-bot.js';
import { checkReachability } from './item-check.js';
import { describePickup, findMapProblems } from './level-rules.js';
import { exploreLevel, findWayToGoal } from './level-search.js';
import { isCheckpointSafe, isStartSafe } from './safety.js';
import { playSolution, readSolution } from './solutions.js';

export function testWorld(worldNumber) {
  testLevels(LEVELS.filter((level) => level.world === worldNumber));
}

export function testLevels(levels) {
  for (const level of levels) {
    const title = `${levelLabel(level)} ${level.name}`;
    test(`${title}: mappa valida`, () => assert.deepEqual(findMapProblems(level), []));
    if (level.stage === 'boss') testBoss(level, title);
    else testNormalLevel(level, title);
  }
}

function testNormalLevel(level, title) {
  test(`${title}: partenza e checkpoint sono al sicuro`, () => {
    assert.ok(isStartSafe(level), 'partenza');
    assert.ok(isCheckpointSafe(level), 'checkpoint');
  });

  test(`${title}: si completa e ogni oggetto è raggiungibile`, (context) => {
    const solution = level.puzzle ? readSolution(level.id) : null;
    const exploration = exploreLevel(level, { solution });
    const isPartial = exploration.isTruncated ? ' (ricerca parziale)' : '';
    const { missingItems, deadEnds } = checkReachability(level, exploration, solution);
    assert.deepEqual(missingItems.map(describePickup), [], `oggetti irraggiungibili${isPartial}`);
    assert.deepEqual(deadEnds, [], 'punti da cui non si può più proseguire');
    if (level.puzzle) return;
    const way = findWayToGoal(level, exploration);
    assert.ok(way, 'nessun percorso trovato fino al traguardo');
    assert.equal(way.livesLost, 0, 'si completa solo perdendo vite');
    context.diagnostic(`percorso di ${way.seconds.toFixed(1)} s`);
  });

  if (level.puzzle) {
    test(`${title}: la soluzione registrata funziona`, () => {
      const solution = readSolution(level.id);
      assert.ok(solution, `manca tests/solutions/${level.id}.txt: vedi docs/05-guida-livelli.md`);
      const result = playSolution(level, solution);
      assert.ok(result.isComplete, 'la soluzione non arriva al traguardo');
      assert.equal(result.livesLost, 0);
    });
  }
}

function testBoss(level, title) {
  test(`${title}: fiori e traguardo sono raggiungibili`, () => {
    const exploration = exploreLevel(level);
    assert.ok(exploration.isGoalReachable);
    assert.deepEqual(exploration.unreachable.map(describePickup), []);
  });

  test(`${title}: un giocatore automatico semplice vince sempre con ${LIVES.initial} vite`, (context) => {
    const results = fightBossFromManyStarts(level);
    assert.deepEqual(results.filter(({ hasWon }) => !hasWon), []);
    context.diagnostic(describeFights(results));
  });
}
