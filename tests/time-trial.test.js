import assert from 'node:assert/strict';
import test from 'node:test';
import { hitHero } from '../src/core/heroDamage.js';
import { beginLevel, createRun, currentLevel } from '../src/core/run.js';
import { createTrial, finishTrialLevel, isTrialComplete, medalFor, trialTime } from '../src/core/timeTrial.js';
import { createWorld } from '../src/core/world.js';
import { LIVES } from '../src/data/constants.js';
import { LEVELS } from '../src/data/levels.js';
import { COINS_PER_BONUS_SECOND, LOST_LIFE_SECONDS, medalTimes } from '../src/data/timeTrials.js';
import { WORLDS } from '../src/data/worlds.js';

const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-6, `${actual} invece di ${expected}`);

function startTrial(worldNumber) {
  const trial = createTrial(worldNumber);
  const run = createRun('ricci', { mode: 'trial', levelIndex: trial.levelIndex });
  beginLevel(run);
  return { trial, run };
}

test('la prova percorre i livelli del mondo, boss escluso, sommando i tempi', () => {
  const { trial, run } = startTrial(1);
  const played = [];
  while (!isTrialComplete(trial)) {
    const level = currentLevel(run);
    played.push(level.id);
    beginLevel(run);
    const world = createWorld(level, run);
    Object.assign(run.stats, { levelTime: 20, livesLostInLevel: 1, coinsInLevel: 6 });
    world.status = 'levelComplete';
    const before = trialTime(trial, run);
    finishTrialLevel(trial, world, run);
    near(trialTime(trial, run), before);
  }
  assert.deepEqual(played, LEVELS.filter((level) => level.world === 1 && level.stage !== 'boss').map(({ id }) => id));
  const count = played.length;
  near(trialTime(trial), count * (20 + LOST_LIFE_SECONDS) - Math.floor((count * 6) / COINS_PER_BONUS_SECOND));
  assert.equal(run.score, 0);
});

test('un livello non finito non si può sommare', () => {
  const { trial, run } = startTrial(1);
  assert.throws(() => finishTrialLevel(trial, createWorld(currentLevel(run), run), run));
  assert.throws(() => createTrial(WORLDS.length + 1));
});

test('nelle prove le vite non finiscono: ogni errore costa secondi', () => {
  const { trial, run } = startTrial(1);
  const world = createWorld(currentLevel(run), run);
  for (let hit = 0; hit < 10; hit += 1) {
    world.player.invulnerable = 0;
    hitHero(world, run, 'enemy');
  }
  assert.deepEqual([run.lives, world.status], [LIVES.initial, 'playing']);
  near(trialTime(trial, run), 10 * LOST_LIFE_SECONDS);
});

test('ogni mondo ha tre medaglie, dalla più facile alla più difficile', () => {
  for (const { number } of WORLDS) {
    const { bronzo, argento, oro } = medalTimes(number);
    assert.ok(bronzo > argento && argento > oro && oro > 0, `mondo ${number}`);
    assert.deepEqual([oro, argento, bronzo, bronzo + 1].map((seconds) => medalFor(number, seconds)), ['oro', 'argento', 'bronzo', null]);
  }
});
