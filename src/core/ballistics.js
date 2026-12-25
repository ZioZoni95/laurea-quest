// Volo comune a fiori e colpi dei nemici.

import { STEP_SECONDS } from '../data/constants.js';
import { isSolidAt } from './physics.js';

export function moveProjectile(projectile, gravity) {
  projectile.vy += gravity * STEP_SECONDS;
  projectile.x += projectile.vx * STEP_SECONDS;
  projectile.y += projectile.vy * STEP_SECONDS;
}

export function hasLanded(world, projectile) {
  const isOutside = projectile.y > world.height || projectile.x + projectile.w < 0 || projectile.x > world.width;
  return isOutside || isSolidAt(world, projectile.x + projectile.w / 2, projectile.y + projectile.h / 2);
}
