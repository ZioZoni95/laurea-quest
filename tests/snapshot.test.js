import assert from 'node:assert/strict';
import test from 'node:test';
import { beginLevel, createRun } from '../src/core/run.js';
import { createSnapshot, restoreWorld } from '../src/core/snapshot.js';
import { createWorld, stepWorld } from '../src/core/world.js';
import { LEVELS } from '../src/data/levels.js';
import { createRandomPlayer } from './helpers/playground.js';

const throughJson = (value) => JSON.parse(JSON.stringify(value));

function playRandomly(world, run, nextInput, steps) {
  for (let step = 0; step < steps; step += 1) stepWorld(world, run, nextInput());
}

function startLevel(levelIndex) {
  const run = { ...createRun('ricci', { levelIndex }), lives: 1000 };
  beginLevel(run);
  return { run, world: createWorld(LEVELS[levelIndex], run) };
}

LEVELS.forEach((level, levelIndex) => {
  test(`${level.id}: una partita ripresa continua identica`, () => {
    const original = startLevel(levelIndex);
    const nextInput = createRandomPlayer(levelIndex + 1);
    playRandomly(original.world, original.run, nextInput, 900);

    // Come nel browser: il salvataggio passa per il testo JSON.
    const resumedRun = throughJson(original.run);
    const resumedWorld = restoreWorld(throughJson(createSnapshot(original.world)));
    assert.ok(resumedWorld);
    const sameInput = createRandomPlayer(99);
    const otherSameInput = createRandomPlayer(99);
    playRandomly(original.world, original.run, sameInput, 900);
    playRandomly(resumedWorld, resumedRun, otherSameInput, 900);
    assert.deepEqual(throughJson(resumedWorld), throughJson(original.world));
    assert.deepEqual(resumedRun, throughJson(original.run));
  });
});

test('lo snapshot non contiene la mappa e non resta legato al mondo', () => {
  const { world, run } = startLevel(0);
  const snapshot = createSnapshot(world);
  assert.equal(JSON.stringify(snapshot).includes(LEVELS[0].rows[9]), false);
  const { x } = snapshot.state.player;
  playRandomly(world, run, () => ({ right: true }), 60);
  assert.equal(snapshot.state.player.x, x);
});

test('se il livello è cambiato o i dati sono rovinati si riparte dall’inizio', () => {
  const snapshot = createSnapshot(startLevel(0).world);
  assert.ok(restoreWorld(snapshot));
  const corrupted = (change) => {
    const copy = structuredClone(snapshot);
    change(copy);
    return copy;
  };
  const cases = [
    undefined,
    null,
    {},
    'testo',
    corrupted((copy) => { copy.levelId = 'inesistente'; }),
    corrupted((copy) => { copy.levelFingerprint += 1; }),
    corrupted((copy) => { delete copy.state; }),
    corrupted((copy) => { delete copy.state.player; }),
    corrupted((copy) => { copy.state.player.x = null; }),
    corrupted((copy) => { copy.state.enemies.pop(); }),
    corrupted((copy) => { copy.state.pickups[0] = 3; }),
    corrupted((copy) => { copy.state.projectiles = [{}]; }),
  ];
  for (const broken of cases) assert.equal(restoreWorld(broken), null);
});
