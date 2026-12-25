// Casse fragili: le rompe solo chi arriva con molta forza (cannone, scatto, schianto).

import { FRAGILE, STEP_SECONDS } from '../data/constants.js';
import { emitEvent } from './events.js';
import { penetrates } from './physics.js';

export function createFragile(id, position) {
  return {
    id, type: 'fragile', ...position, w: FRAGILE.width, h: FRAGILE.height, vx: 0, vy: 0, active: true, phase: 0, previousY: position.y,
  };
}

/** Rompe le casse che il corpo incontrerebbe in questo passo; va chiamata prima di muoverlo. */
export function breakFragileAhead(world, body) {
  const x = Math.min(body.x, body.x + body.vx * STEP_SECONDS);
  const y = Math.min(body.y, body.y + body.vy * STEP_SECONDS);
  const swept = { x, y, w: body.w + Math.abs(body.vx) * STEP_SECONDS, h: body.h + Math.abs(body.vy) * STEP_SECONDS };
  for (const crate of world.solids) {
    if (crate.type !== 'fragile' || !crate.active || !penetrates(swept, crate)) continue;
    crate.active = false;
    emitEvent(world, 'fragileBreak', crate);
  }
}
