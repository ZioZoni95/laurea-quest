// Fiori lanciati dall'eroe.

import { FLOWERS, STEP_SECONDS, UPGRADE_EFFECTS } from '../data/constants.js';
import { hasLanded, moveProjectile } from './ballistics.js';
import { hitBoss, isBossHittable } from './boss.js';
import { defeatEnemy, freezeEnemy } from './enemies.js';
import { isSolidAt, overlaps } from './physics.js';

export function stepProjectiles(world, run) {
  world.projectiles = world.projectiles.filter((flower) => {
    moveProjectile(flower, FLOWERS.gravity);
    const hasHit = hitTarget(world, run, flower);
    // I fiori potenziati attraversano i nemici e proseguono.
    if (hasHit && !flower.powered) return false;
    return !hasLanded(world, flower) || bounce(world, flower);
  });
}

function hitTarget(world, run, flower) {
  const enemy = world.enemies.find((candidate) => candidate.alive && overlaps(flower, candidate));
  if (enemy) {
    // Un nemico già congelato si sconfigge con il fiore successivo.
    if (flower.isIce && enemy.frozenLeft === 0) freezeEnemy(world, enemy);
    else defeatEnemy(world, run, enemy, 'flower');
    return true;
  }
  if (!world.boss || !isBossHittable(world.boss) || !overlaps(flower, world.boss)) return false;
  hitBoss(world, run);
  return true;
}

/** Fa rimbalzare il fiore finito contro qualcosa. Restituisce false se non può più rimbalzare. */
function bounce(world, flower) {
  const isInside = flower.x + flower.w >= 0 && flower.x <= world.width && flower.y <= world.height;
  if (!isInside || flower.bouncesLeft === 0) return false;
  flower.bouncesLeft -= 1;
  flower.x -= flower.vx * STEP_SECONDS;
  flower.y -= flower.vy * STEP_SECONDS;
  const centreX = flower.x + flower.w / 2;
  const nextCentreY = flower.y + flower.h / 2 + flower.vy * STEP_SECONDS;
  if (isSolidAt(world, centreX, nextCentreY)) flower.vy = flower.vy > 0 ? -UPGRADE_EFFECTS.bounceSpeed : 0;
  else flower.vx = -flower.vx;
  return true;
}
