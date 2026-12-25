// Poteri di movimento: scatto, schianto e salto a parete.

import { DASH, HERO, SLAM, STEP_SECONDS, WALL_JUMP } from '../data/constants.js';
import { POWER_IDS } from '../data/powers.js';
import { emitEvent } from './events.js';
import { isAreaFree } from './physics.js';
import { hasPower } from './run.js';

// ---- Scatto ----

export function updateDash(world, run, input) {
  const hero = world.player;
  hero.dashTime = Math.max(0, hero.dashTime - STEP_SECONDS);
  hero.dashCooldownLeft = Math.max(0, hero.dashCooldownLeft - STEP_SECONDS);
  if (hero.onGround) hero.airDashAvailable = true;

  const canDash = hero.airDashAvailable && hero.dashCooldownLeft === 0;
  if (!input.dashPressed || !canDash || !hasPower(run, POWER_IDS.dash)) return;
  Object.assign(hero, {
    dashTime: DASH.duration,
    dashCooldownLeft: DASH.cooldown,
    airDashAvailable: false,
    isCannonFlight: false,
    isSlamming: false,
    cutJumpOnRelease: false,
  });
  emitEvent(world, 'dash', hero);
}

/** Durante lo scatto la velocità è fissa e non si cade. */
export function applyDashSpeed(hero) {
  hero.vx = hero.facing * DASH.speed;
  hero.vy = 0;
}

// ---- Schianto ----

export function startSlam(world, run, input) {
  const hero = world.player;
  const isDownPressed = Boolean(input.down) && !hero.wasDown;
  hero.wasDown = Boolean(input.down);
  if (!isDownPressed || hero.onGround || hero.isSlamming || world.level.water || !hasPower(run, POWER_IDS.slam)) return;
  Object.assign(hero, { isSlamming: true, isCannonFlight: false, dashTime: 0, cutJumpOnRelease: false });
  hero.vy = Math.max(hero.vy, SLAM.speed);
}

export function finishSlam(world) {
  const hero = world.player;
  hero.isSlamming = false;
  hero.isDownUsed = true; // chi atterra tenendo Giù non entra subito in un tubo
  emitEvent(world, 'slam', hero);
}

// ---- Salto a parete ----

/** wallSide: -1 o 1 se l'eroe in aria preme contro un muro, altrimenti 0. */
export function updateWallContact(world, run, input) {
  const hero = world.player;
  hero.wallJumpLockLeft = Math.max(0, hero.wallJumpLockLeft - STEP_SECONDS);
  const direction = Number(Boolean(input.right)) - Number(Boolean(input.left));
  const canCling = direction !== 0 && !hero.onGround && !world.level.water && hero.dashTime === 0
    && !hero.isSlamming && !hero.isCannonFlight && hasPower(run, POWER_IDS.wallJump);
  hero.wallSide = canCling && isWallBeside(world, hero, direction) ? direction : 0;
}

/** Il muro deve esserci all'altezza del busto: uno spigolo sotto i piedi non basta. */
function isWallBeside(world, hero, direction) {
  const x = direction > 0 ? hero.x + hero.w : hero.x - WALL_JUMP.reach;
  return !isAreaFree(world, { x, y: hero.y + HERO.height / 4, w: WALL_JUMP.reach, h: HERO.height / 2 });
}

export function pushOffWall(hero) {
  hero.vx = -hero.wallSide * WALL_JUMP.speedX;
  hero.facing = -hero.wallSide;
  hero.wallJumpLockLeft = WALL_JUMP.lockTime;
  hero.wallSide = 0;
  hero.hasWallJumped = true;
}
