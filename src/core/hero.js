// Movimento, salto e lancio dell'eroe.

import { CANNON, FLOWERS, HERO, STEP_SECONDS, TILE_SIZE, UPGRADE_EFFECTS, UPGRADE_IDS, WALL_JUMP } from '../data/constants.js';
import { pushBlock } from './blocks.js';
import { emitEvent } from './events.js';
import { breakFragileAhead } from './fragileCrates.js';
import { applyDashSpeed, finishSlam, startSlam, updateDash, updateWallContact, pushOffWall } from './movePowers.js';
import { movementFor } from './movement.js';
import { moveHorizontally, moveVertically } from './physics.js';
import { hasUpgrade } from './run.js';

const RUN_POSE_MIN_SPEED = 20;

/** tilePosition è l'angolo in alto a sinistra della casella su cui l'eroe sta in piedi. */
export function createHero(tilePosition, run) {
  return {
    ...standingPosition(tilePosition),
    w: HERO.width,
    h: HERO.height,
    vx: 0,
    vy: 0,
    facing: 1,
    onGround: true,
    pose: 'idle',
    animTime: 0,
    invulnerable: 0, // secondi rimasti
    shield: hasUpgrade(run, UPGRADE_IDS.shield) || hasUpgrade(run, UPGRADE_IDS.insurance),
    hasSpareShield: hasUpgrade(run, UPGRADE_IDS.insurance),
    spareShieldLeft: 0, // secondi all'arrivo dello scudo di riserva
    secondChance: hasUpgrade(run, UPGRADE_IDS.secondChance),
    parachute: hasUpgrade(run, UPGRADE_IDS.parachute),
    coyoteLeft: 0,
    jumpBufferLeft: 0,
    airJumpAvailable: false,
    extraJumpAvailable: false, // il terzo salto del doppio caffè
    cutJumpOnRelease: false,
    throwCooldownLeft: 0,
    throwPoseLeft: 0,
    pushTime: 0, // da quanto spinge contro un blocco
    cannonId: -1, // cannone da cui è partito, finché vola
    cannonTimeLeft: 0, // secondi ancora da passare dentro il cannone
    isCannonFlight: false,
    dashTime: 0, // secondi rimasti dello scatto
    dashCooldownLeft: 0,
    airDashAvailable: true,
    isSlamming: false,
    wallSide: 0, // -1 o 1: muro contro cui sta scivolando
    wallJumpLockLeft: 0,
    hasWallJumped: false, // fino al prossimo atterraggio
    wasDown: false,
    isDownUsed: false, // Giù ha già avuto effetto: va rilasciato prima di riusarlo
  };
}

export function stepHero(world, run, input) {
  const hero = world.player;
  updateTimers(hero);
  if (hero.cannonTimeLeft > 0) return;
  updateDash(world, run, input);
  startSlam(world, run, input);
  updateWallContact(world, run, input);
  if (hero.dashTime > 0) {
    applyDashSpeed(hero);
  } else {
    updateHorizontalSpeed(world, run, input);
    updateJump(world, run, input);
    applyGravity(world, run, input);
  }
  moveHero(world);
  pushBlock(world, input);
  if (input.throwPressed) throwFlower(world, run);
  updatePose(hero);
}

function updateTimers(hero) {
  hero.invulnerable = countDown(hero.invulnerable);
  hero.throwCooldownLeft = countDown(hero.throwCooldownLeft);
  hero.throwPoseLeft = countDown(hero.throwPoseLeft);
  hero.jumpBufferLeft = countDown(hero.jumpBufferLeft);
  hero.coyoteLeft = hero.onGround ? HERO.coyoteTime : countDown(hero.coyoteLeft);
}

function countDown(seconds) {
  return Math.max(0, seconds - STEP_SECONDS);
}

function updateHorizontalSpeed(world, run, input) {
  const hero = world.player;
  const direction = Number(Boolean(input.right)) - Number(Boolean(input.left));
  if (hero.isCannonFlight) {
    // Senza comandi la traiettoria resta quella del cannone; chi preme la accorcia o la allunga.
    if (direction !== 0) hero.vx = approach(hero.vx, direction * CANNON.speedX, CANNON.steering * STEP_SECONDS);
    return;
  }
  if (hero.wallJumpLockLeft > 0) return;
  const { acceleration, friction } = surfaceGrip(world, hero);

  if (direction === 0) {
    hero.vx = approach(hero.vx, 0, friction * STEP_SECONDS);
    return;
  }
  const shoes = hasUpgrade(run, UPGRADE_IDS.runningShoes) ? UPGRADE_EFFECTS.speedMultiplier : 1;
  // Chi cambia verso frena anche con l'attrito, così la svolta è pronta.
  const isTurning = hero.vx * direction < 0;
  const rate = isTurning ? acceleration + friction : acceleration;
  hero.vx = approach(hero.vx, direction * movementFor(world.level).maxSpeed * shoes, rate * STEP_SECONDS);
  hero.facing = direction;
}

function surfaceGrip(world, hero) {
  if (!hero.onGround) return { acceleration: movementFor(world.level).airAcceleration, friction: HERO.airFriction };
  if (world.level.ice) return { acceleration: HERO.iceAcceleration, friction: HERO.iceFriction };
  return { acceleration: HERO.groundAcceleration, friction: HERO.groundFriction };
}

function approach(value, target, maxChange) {
  if (value < target) return Math.min(value + maxChange, target);
  return Math.max(value - maxChange, target);
}

function updateJump(world, run, input) {
  const hero = world.player;
  const movement = movementFor(world.level);
  if (world.level.water) {
    // In acqua ogni pressione è una bracciata, anche lontano dal fondo.
    if (input.jumpPressed) startJump(world, movement.strokeSpeed, 'jump');
    return;
  }
  if (input.jumpPressed) hero.jumpBufferLeft = HERO.jumpBufferTime;

  const height = hasUpgrade(run, UPGRADE_IDS.chewingGum) ? UPGRADE_EFFECTS.jumpMultiplier : 1;
  if (hero.jumpBufferLeft > 0 && hero.coyoteLeft > 0) {
    startJump(world, movement.jumpSpeed * height, 'jump');
    hero.airJumpAvailable = canDoubleJump(world);
    hero.extraJumpAvailable = hasUpgrade(run, UPGRADE_IDS.doubleCoffee);
  } else if (input.jumpPressed && hero.wallSide !== 0) {
    pushOffWall(hero);
    startJump(world, movement.jumpSpeed * height, 'wallJump');
    hero.airJumpAvailable = canDoubleJump(world);
  } else if (input.jumpPressed && hero.airJumpAvailable) {
    startJump(world, movement.doubleJumpSpeed * height, 'doubleJump');
    hero.airJumpAvailable = false;
  } else if (input.jumpPressed && hero.extraJumpAvailable) {
    startJump(world, movement.doubleJumpSpeed * height, 'doubleJump');
    hero.extraJumpAvailable = false;
  }

  if (hero.cutJumpOnRelease && !input.jump) {
    hero.vy = Math.max(hero.vy, -movement.releasedJumpSpeed);
    hero.cutJumpOnRelease = false;
  }
}

function canDoubleJump(world) {
  return Boolean(world.level.doubleJump) && !world.level.water;
}

function startJump(world, speed, eventType) {
  const hero = world.player;
  hero.vy = -speed;
  hero.onGround = false;
  hero.coyoteLeft = 0;
  hero.jumpBufferLeft = 0;
  hero.isSlamming = false;
  hero.cutJumpOnRelease = true;
  emitEvent(world, eventType, hero);
}

function applyGravity(world, run, input) {
  const hero = world.player;
  if (hero.isSlamming) return; // velocità già massima
  const { gravity, maxFallSpeed } = movementFor(world.level);
  const isGliding = input.jump && hasUpgrade(run, UPGRADE_IDS.featherCape);
  const fallSpeed = isGliding ? Math.min(UPGRADE_EFFECTS.glideFallSpeed, maxFallSpeed) : maxFallSpeed;
  hero.vy = Math.min(hero.vy + gravity * STEP_SECONDS, fallSpeed);
  if (hero.wallSide !== 0) hero.vy = Math.min(hero.vy, WALL_JUMP.slideSpeed);
}

function moveHero(world) {
  const hero = world.player;
  if (hero.isCannonFlight || hero.dashTime > 0 || hero.isSlamming) breakFragileAhead(world, hero);
  if (moveHorizontally(world, hero, hero.vx * STEP_SECONDS)) {
    hero.vx = 0;
    hero.isCannonFlight = false;
    hero.dashTime = 0;
  }

  const contact = moveVertically(world, hero, hero.vy * STEP_SECONDS);
  if (contact !== null) hero.vy = 0;
  hero.onGround = contact === 'floor';
  if (hero.onGround) {
    if (hero.isSlamming) finishSlam(world);
    hero.isCannonFlight = false;
    hero.hasWallJumped = false;
    hero.airJumpAvailable = canDoubleJump(world);
    hero.extraJumpAvailable = false;
    hero.cutJumpOnRelease = false;
  }
  // In acqua la superficie è il bordo dello schermo. Coi salti a parete si potrebbe uscire dall'alto e
  // scavalcare i muri alti quanto la mappa: lo schermo fa da soffitto.
  if (world.level.water || hero.hasWallJumped) hero.y = Math.max(0, hero.y);
}

function throwFlower(world, run) {
  const hero = world.player;
  if (run.flowers <= 0 || hero.throwCooldownLeft > 0) return;

  const powered = hasUpgrade(run, UPGRADE_IDS.poweredFlowers);
  const size = powered ? FLOWERS.poweredSize : FLOWERS.size;
  const speed = powered ? FLOWERS.poweredSpeedX : FLOWERS.speedX;
  run.flowers -= 1;
  const angles = hasUpgrade(run, UPGRADE_IDS.flowerFan) ? UPGRADE_EFFECTS.fanAngles : [0];
  for (const angle of angles) {
    world.projectiles.push({
      x: hero.x + hero.w / 2 - size / 2,
      y: hero.y + FLOWERS.throwHeight - size / 2,
      w: size,
      h: size,
      vx: hero.facing * speed * Math.cos(angle),
      vy: speed * Math.sin(angle) - FLOWERS.speedY,
      powered,
      isIce: hasUpgrade(run, UPGRADE_IDS.iceFlowers),
      bouncesLeft: hasUpgrade(run, UPGRADE_IDS.bouncingFlowers) ? UPGRADE_EFFECTS.flowerBounces : 0,
    });
  }
  hero.throwCooldownLeft = HERO.throwCooldown;
  hero.throwPoseLeft = HERO.throwPoseTime;
  emitEvent(world, 'throw', hero);
}

function updatePose(hero) {
  const pose = currentPose(hero);
  hero.animTime = pose === hero.pose ? hero.animTime + STEP_SECONDS : 0;
  hero.pose = pose;
}

function currentPose(hero) {
  if (hero.throwPoseLeft > 0) return 'throw';
  if (!hero.onGround) return 'jump';
  return Math.abs(hero.vx) > RUN_POSE_MIN_SPEED ? 'run' : 'idle';
}

export function bounceOffEnemy(world, input) {
  const { stompBounceSpeed, stompHighBounceSpeed } = movementFor(world.level);
  launchUpwards(world, input.jump ? stompHighBounceSpeed : stompBounceSpeed);
}

/** Lancio verso l'alto non voluto dal giocatore: rilasciare il salto non lo accorcia. */
export function launchUpwards(world, speed) {
  const hero = world.player;
  hero.vy = -speed;
  hero.onGround = false;
  hero.isCannonFlight = false;
  hero.isSlamming = false;
  hero.dashTime = 0;
  hero.coyoteLeft = 0;
  hero.airJumpAvailable = canDoubleJump(world);
  hero.cutJumpOnRelease = false;
}

export function standingPosition(tilePosition) {
  return {
    x: tilePosition.x + (TILE_SIZE - HERO.width) / 2,
    y: tilePosition.y + TILE_SIZE - HERO.height,
  };
}
