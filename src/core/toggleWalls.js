// Leve e muri alternati: ogni tocco della leva scambia i muri "X" con quelli "Y".

import { TOGGLE_WALL } from '../data/constants.js';
import { isBlock } from './blocks.js';
import { emitEvent } from './events.js';
import { overlaps, penetrates } from './physics.js';

/** group: 'X' chiuso all'inizio, 'Y' aperto all'inizio. */
export function createToggleWall(id, group, position) {
  return {
    id, type: 'toggleWall', group, ...position, w: TOGGLE_WALL.width, h: TOGGLE_WALL.height,
    vx: 0, vy: 0, active: group === 'X', phase: 0, previousY: position.y,
  };
}

export function stepToggleWall(world, wall) {
  const shouldBeClosed = (wall.group === 'X') !== world.isLeverPulled;
  // Non si chiude addosso a nessuno: aspetta che la casella sia libera.
  wall.active = shouldBeClosed && (wall.active || !isOccupied(world, wall));
  wall.phase = shouldBeClosed && !wall.active ? 1 : 0;
}

function isOccupied(world, wall) {
  const blocks = world.solids.filter((solid) => solid.active && isBlock(solid));
  const enemies = world.enemies.filter((enemy) => enemy.alive);
  return [world.player, ...enemies, ...blocks].some((body) => penetrates(wall, body));
}

/** Scatta all'inizio del contatto: per usarla di nuovo bisogna allontanarsi. */
export function stepLevers(world) {
  for (const lever of world.devices) {
    if (lever.type !== 'lever') continue;
    const isTouched = overlaps(world.player, lever);
    if (isTouched && !lever.isTouched) {
      world.isLeverPulled = !world.isLeverPulled;
      emitEvent(world, 'lever', lever);
    }
    lever.isTouched = isTouched;
  }
  setLevers(world, world.isLeverPulled);
}

export function setLevers(world, isPulled) {
  world.isLeverPulled = isPulled;
  for (const device of world.devices) if (device.type === 'lever') device.active = isPulled;
}
