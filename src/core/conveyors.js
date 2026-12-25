// Nastri trasportatori: caselle piene che spostano chi ci sta sopra.

import { CONVEYOR, STEP_SECONDS, TILE_SIZE } from '../data/constants.js';
import { isFloorAt, moveHorizontally, tileAt } from './physics.js';

const DIRECTIONS = { '<': -1, '>': 1 };

/** Verso del nastro sotto il corpo: -1, 1, oppure 0 se non ce n'è. */
export function conveyorUnder(world, body) {
  const row = Math.round((body.y + body.h) / TILE_SIZE);
  // Prima il centro: a cavallo di due nastri opposti decide quello che regge più peso.
  for (const x of [body.x + body.w / 2, body.x, body.x + body.w - 1]) {
    const direction = DIRECTIONS[tileAt(world, Math.floor(x / TILE_SIZE), row)];
    if (direction) return direction;
  }
  return 0;
}

export function carryOnConveyors(world) {
  const hero = world.player;
  if (hero.onGround && isTouchingRowTop(hero)) {
    const direction = conveyorUnder(world, hero);
    if (direction !== 0) moveHorizontally(world, hero, direction * CONVEYOR.speed * STEP_SECONDS);
  }
  for (const enemy of world.enemies) {
    const isGrounded = enemy.behavior !== 'flyer' && isTouchingRowTop(enemy);
    if (enemy.alive && enemy.frozenLeft === 0 && isGrounded) carryEnemy(world, enemy);
  }
}

function isTouchingRowTop(body) {
  const bottom = body.y + body.h;
  return Math.abs(bottom - Math.round(bottom / TILE_SIZE) * TILE_SIZE) < 0.01;
}

/** Il nastro non butta i nemici giù dai bordi né dentro i muri: arrivati in fondo si fermano. */
function carryEnemy(world, enemy) {
  const direction = conveyorUnder(world, enemy);
  if (direction === 0) return;
  const frontX = direction > 0 ? enemy.x + enemy.w + 2 : enemy.x - 2;
  if (!isFloorAt(world, frontX, enemy.y + enemy.h + 1)) return;
  moveHorizontally(world, enemy, direction * CONVEYOR.speed * STEP_SECONDS);
}
