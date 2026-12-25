// Chi sta fermo alla partenza o al checkpoint non deve essere colpito.

import { createRun } from '../../src/core/run.js';
import { createWorld, stepWorld } from '../../src/core/world.js';

const IDLE_STEPS = 30 * 60;

export function isStartSafe(level) {
  return isSafeAt(level, () => {});
}

export function isCheckpointSafe(level) {
  return isSafeAt(level, (world) => {
    world.player.x += world.checkpoint.x - world.start.x;
    world.player.y += world.checkpoint.y - world.start.y;
  });
}

function isSafeAt(level, placeHero) {
  const run = createRun('occhiali');
  const world = createWorld(level, run);
  placeHero(world);
  for (let step = 0; step < IDLE_STEPS; step += 1) stepWorld(world, run, {});
  return run.stats.livesLost === 0;
}
