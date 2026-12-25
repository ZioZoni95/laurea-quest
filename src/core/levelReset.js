// Tenendo premuto Giù si rimettono a posto blocchi, leve e chiavi non usate: un enigma non blocca mai la partita.

import { BLOCK, STEP_SECONDS } from '../data/constants.js';
import { hasMovedBlocks, isBlock, resetBlocks } from './blocks.js';
import { emitEvent } from './events.js';
import { returnKeys } from './locks.js';
import { setLevers } from './toggleWalls.js';

function isResettable(world) {
  return world.solids.some(isBlock)
    || world.devices.some((device) => device.type === 'lever')
    || world.pickups.some((pickup) => pickup.type === 'key');
}

/** Vero se il ripristino cambierebbe qualcosa. */
export function hasSomethingToReset(world) {
  return world.keys > 0 || world.isLeverPulled || hasMovedBlocks(world);
}

export function stepLevelReset(world, input) {
  const hero = world.player;
  if (!input.down || hero.isDownUsed || !isResettable(world)) {
    world.resetProgress = 0;
    return;
  }
  world.resetProgress = Math.min(1, world.resetProgress + STEP_SECONDS / BLOCK.resetHoldTime);
  if (world.resetProgress < 1) return;

  resetBlocks(world);
  setLevers(world, false);
  returnKeys(world);
  world.resetProgress = 0;
  hero.isDownUsed = true;
  emitEvent(world, 'blocksReset', hero);
}
