// Colpi, cadute e ripartenza dell'eroe.

import { HERO, LAVA_DEPTH, STEP_SECONDS, UPGRADE_EFFECTS } from '../data/constants.js';
import { removeBlocksFrom } from './blocks.js';
import { emitEvent } from './events.js';
import { standingPosition } from './hero.js';
import { isLavaAt } from './physics.js';
import { gainLife, loseLife } from './run.js';

/** Vero se l'eroe sta scendendo sulla testa del corpo, invece di urtarlo di lato. */
export function isStomping(hero, body) {
  const depth = hero.y + hero.h - body.y;
  return hero.vy > 0 && depth <= HERO.stompTolerance + hero.vy * STEP_SECONDS;
}

/** Colpo da nemico, libri, laser o proiettile: lo scudo lo assorbe, altrimenti costa una vita. */
export function hitHero(world, run, cause) {
  const hero = world.player;
  const isProtected = hero.invulnerable > 0 || hero.cannonTimeLeft > 0 || hero.dashTime > 0;
  if (isProtected || world.status !== 'playing') return;

  hero.invulnerable = HERO.invulnerableTime;
  hero.vx = -hero.facing * HERO.knockbackSpeedX;
  hero.vy = -HERO.knockbackSpeedY;
  hero.onGround = false;
  hero.isCannonFlight = false;
  hero.isSlamming = false;
  hero.cutJumpOnRelease = false;
  if (hero.shield) {
    hero.shield = false;
    if (hero.hasSpareShield) hero.spareShieldLeft = UPGRADE_EFFECTS.spareShieldTime;
    hero.hasSpareShield = false;
    emitEvent(world, 'shieldBreak', hero);
    return;
  }
  takeLife(world, run, cause);
}

/** Lo scudo di riserva dell'assicurazione arriva qualche secondo dopo che il primo si è rotto. */
export function stepSpareShield(world) {
  const hero = world.player;
  if (hero.spareShieldLeft === 0) return;
  hero.spareShieldLeft = Math.max(0, hero.spareShieldLeft - STEP_SECONDS);
  if (hero.spareShieldLeft > 0) return;
  hero.shield = true;
  emitEvent(world, 'shieldReturn', hero);
}

/** Caduta e lava costano sempre una vita: non le evitano né lo scudo né l'invulnerabilità, solo il paracadute. */
export function handleFall(world, run) {
  const cause = fallCause(world);
  if (cause === null) return;

  const hero = world.player;
  if (hero.parachute) {
    hero.parachute = false;
    emitEvent(world, 'shieldBreak', hero);
  } else {
    takeLife(world, run, cause);
  }
  if (world.status === 'playing') respawnHero(world);
}

function fallCause(world) {
  const hero = world.player;
  if (hero.y > world.height) return 'fall';
  const feetY = hero.y + hero.h - LAVA_DEPTH;
  const touchesLava = [hero.x + LAVA_DEPTH / 2, hero.x + hero.w - LAVA_DEPTH / 2]
    .some((x) => isLavaAt(world, x, feetY) || isLavaAt(world, x, hero.y));
  return touchesLava ? 'lava' : null;
}

function takeLife(world, run, cause) {
  loseLife(run);
  emitEvent(world, 'hurt', world.player, { cause });
  if (run.lives <= 0 && world.player.secondChance) {
    world.player.secondChance = false;
    gainLife(run);
    emitEvent(world, 'secondChance', world.player);
  }
  if (run.lives <= 0) {
    world.status = 'gameOver';
    emitEvent(world, 'gameOver', world.player);
  }
}

function respawnHero(world) {
  const hero = world.player;
  const safePlace = world.checkpoint?.active ? world.checkpoint : world.start;
  Object.assign(hero, standingPosition(safePlace), {
    vx: 0,
    vy: 0,
    facing: 1,
    onGround: true,
    coyoteLeft: 0,
    jumpBufferLeft: 0,
    cutJumpOnRelease: false,
    pushTime: 0,
    isCannonFlight: false,
    cannonTimeLeft: 0,
    dashTime: 0,
    isSlamming: false,
    hasWallJumped: false,
    wallJumpLockLeft: 0,
    invulnerable: HERO.invulnerableTime,
  });
  removeBlocksFrom(world, hero);
}
