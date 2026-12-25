// Migliaia di passi con comandi casuali in un livello pieno di meccaniche: nessuno deve mai
// finire dentro un muro, e un mondo ripreso da un salvataggio deve continuare identico.

import assert from 'node:assert/strict';
import test from 'node:test';
import { isBlock } from '../src/core/blocks.js';
import { createRun } from '../src/core/run.js';
import { isAreaFree, penetrates } from '../src/core/physics.js';
import { createWorld, stepWorld } from '../src/core/world.js';
import { LEVELS } from '../src/data/levels.js';
import { POWERS } from '../src/data/powers.js';
import { cloneWorld } from './helpers/clone-world.js';
import { createRandomPlayer, createRandomPowerPlayer, PLAYGROUND, PUZZLE_PLAYGROUND } from './helpers/playground.js';

const STEPS = 60 * 90;
const MANY_LIVES = 1000;

for (let seed = 1; seed <= 24; seed += 1) {
  const level = seed % 2 === 0 ? PLAYGROUND : PUZZLE_PLAYGROUND;
  test(`nessuna compenetrazione con comandi casuali in "${level.name}" (seme ${seed})`, () => {
    const hasPowers = seed > 12;
    const run = { ...createRun('occhiali', { powers: hasPowers ? POWERS.map(({ id }) => id) : [] }), lives: MANY_LIVES };
    const world = createWorld(level, run);
    const nextInput = hasPowers ? createRandomPowerPlayer(seed) : createRandomPlayer(seed);
    // Ogni seme parte da un punto diverso, per visitare tutto il livello.
    world.player.x = ((seed * 5) % 58) * 48 + 7;
    world.player.y = 0;
    for (let step = 0; step < STEPS && world.status === 'playing'; step += 1) {
      stepWorld(world, run, nextInput());
      const where = `passo ${step}, x ${world.player.x}, y ${world.player.y}`;
      assert.ok(isAreaFree(world, world.player), `eroe dentro un corpo solido: ${where}`);
      assertBlocksAreApart(world, where);
    }
  });
}

function assertBlocksAreApart(world, where) {
  const blocks = world.solids.filter((solid) => isBlock(solid) && solid.active);
  blocks.forEach((block, index) => {
    assert.ok(!blocks.slice(index + 1).some((other) => penetrates(block, other)), `blocchi sovrapposti: ${where}`);
    assert.ok(isAreaFree({ ...world, solids: [] }, block), `blocco dentro il terreno: ${where}`);
    assert.ok(!world.enemies.some((enemy) => enemy.alive && penetrates(block, enemy)), `nemico dentro un blocco: ${where}`);
  });
}

test('il mondo contiene solo dati piatti, copiabili velocemente e con structuredClone', () => {
  for (const level of [PLAYGROUND, PUZZLE_PLAYGROUND, ...LEVELS]) {
    const world = createWorld(level, createRun('occhiali'));
    assert.deepEqual(cloneWorld(world), structuredClone(world));
    const bodies = Object.entries(world).filter(([key]) => key !== 'level').flatMap(([, value]) => value ?? []);
    for (const body of bodies) {
      if (typeof body !== 'object') continue;
      assert.ok(Object.values(body).every((value) => typeof value !== 'object' || value === null));
    }
  }
});
