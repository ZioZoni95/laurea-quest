// Chiavi e serrature. Le chiavi sono tutte uguali e valgono solo nel livello.

import { LOCK } from '../data/constants.js';
import { emitEvent } from './events.js';
import { overlaps } from './physics.js';

const TOUCH_REACH = 2;

export function createLock(id, position) {
  return {
    id, type: 'lock', ...position, w: LOCK.width, h: LOCK.height, vx: 0, vy: 0, active: true, phase: 0, previousY: position.y, group: id,
  };
}

/** Le serrature attaccate formano un gruppo solo, che si apre con una chiave. */
export function groupLocks(world) {
  const locks = world.solids.filter((solid) => solid.type === 'lock');
  const areAdjacent = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y) === LOCK.width;
  const spreadFrom = (lock) => {
    for (const other of locks) {
      if (other.group === lock.group || !areAdjacent(lock, other)) continue;
      other.group = lock.group;
      spreadFrom(other);
    }
  };
  locks.forEach(spreadFrom);
}

export function openTouchedLock(world) {
  if (world.keys === 0) return;
  const { x, y, w, h } = world.player;
  const reach = { x: x - TOUCH_REACH, y: y - TOUCH_REACH, w: w + 2 * TOUCH_REACH, h: h + 2 * TOUCH_REACH };
  const touched = world.solids.find((solid) => solid.type === 'lock' && solid.active && overlaps(reach, solid));
  if (!touched) return;
  for (const solid of world.solids) {
    if (solid.type === 'lock' && solid.group === touched.group) solid.active = false;
  }
  world.keys -= 1;
  heldKeys(world)[0].isSpent = true;
  emitEvent(world, 'lockOpen', touched);
}

function heldKeys(world) {
  return world.pickups.filter((pickup) => pickup.type === 'key' && pickup.taken && !pickup.isSpent);
}

/** Le chiavi raccolte e non usate tornano al loro posto. */
export function returnKeys(world) {
  for (const key of heldKeys(world)) key.taken = false;
  world.keys = 0;
}
