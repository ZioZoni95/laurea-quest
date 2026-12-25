// I cinque modi di combattere dei boss, scelti da `pattern` in worlds.js.
//
// Ogni schema è una sequenza di azioni a tempo. Prima di ogni attacco c'è un'azione "aim":
// il boss si ferma, `phase` sale da 0 a 1 e il bersaglio non cambia più, quindi chi si sposta è
// salvo. Dopo ogni attacco c'è una sosta in cui è facile colpirlo.
// `intensity` (da 1 a BOSS.maxIntensity) accorcia i preavvisi e aumenta le velocità nei mondi alti;
// le soste dopo l'attacco invece durano sempre uguale, così c'è sempre il tempo di colpire.

import { ENEMY_SHOT, STEP_SECONDS } from '../data/constants.js';
import { addEnemyShot } from './enemyShots.js';
import { emitEvent } from './events.js';

const FLYER = { hoverTime: 2.2, aimTime: 1, restTime: 1.9, hoverHeight: 200, hoverSpeed: 130, diveSpeed: 390, riseSpeed: 220 };
const TELEPORTER = { restTime: 2.6, vanishTime: 0.5, appearTime: 0.6, aimTime: 0.8, shotSpeed: 220, minHeroDistance: 220, places: 5, doubleShotIntensity: 1.2 };
const THROWER = { walkTime: 1.5, aimTime: 1.1, restTime: 1.7, walkSpeed: 60, flightTime: 1.35, gravity: 700, maxShotSpeed: 700, spread: 180, manyShotsIntensity: 1.15, wideVolleyEvery: 3 };
const CHARGER = { idleTime: 1.2, aimTime: 0.9, restTime: 1.6, speed: 390, waterSpeed: 260 };
const JUMPER = { restTime: 1.2, aimTime: 0.75, flightTime: 0.95, gravity: 1600, maxDistance: 380 };

const PATTERNS = {
  flyer: { first: 'hover', afterHit: 'rise', step: stepFlyer },
  teleporter: { first: 'rest', afterHit: 'vanish', step: stepTeleporter },
  thrower: { first: 'walk', afterHit: 'walk', step: stepThrower },
  charger: { first: 'idle', afterHit: 'rest', step: stepCharger },
  jumper: { first: 'rest', afterHit: null, step: stepJumper }, // finisce il salto in corso
};

export function firstAction(pattern) {
  return PATTERNS[pattern].first;
}

/** Fa avanzare il boss. Restituisce true mentre prepara o esegue un attacco. */
export function stepPattern(world, boss) {
  boss.timer = Math.max(0, boss.timer - STEP_SECONDS);
  return PATTERNS[boss.pattern].step(world, boss);
}

export function afterBossHit(boss) {
  const { afterHit } = PATTERNS[boss.pattern];
  const seconds = { rise: 0, vanish: TELEPORTER.vanishTime, walk: THROWER.walkTime, rest: CHARGER.idleTime };
  if (afterHit) startAction(boss, afterHit, seconds[afterHit]);
}

// Le azioni che i mondi alti accorciano.
const HURRIED_ACTIONS = ['hover', 'walk', 'idle', 'aim', 'vanish', 'appear'];

function startAction(boss, action, seconds) {
  boss.action = action;
  boss.timer = HURRIED_ACTIONS.includes(action) ? seconds / boss.intensity : seconds;
  boss.phase = 0;
}

/** Prepara l'attacco; quando il tempo è finito restituisce true. */
function isAimComplete(boss, aimTime) {
  boss.phase = 1 - boss.timer / (aimTime / boss.intensity);
  return boss.timer === 0;
}

function beginAttack(world, boss, action, seconds = 0) {
  startAction(boss, action, seconds);
  boss.attackCount += 1;
  emitEvent(world, 'bossAttack', boss);
}

function faceHero(world, boss) {
  boss.facing = heroOffset(world, boss) < 0 ? -1 : 1;
}

function heroOffset(world, boss) {
  const { player } = world;
  return player.x + player.w / 2 - boss.x - boss.w / 2;
}

function clampToArena(boss, x) {
  return Math.max(boss.minX, Math.min(x, boss.maxX));
}

// ---- flyer: vola, poi si tuffa dove si trovava l'eroe ----

function stepFlyer(world, boss) {
  const hoverY = boss.floorY - FLYER.hoverHeight;
  switch (boss.action) {
    case 'hover':
      hover(world, boss, hoverY);
      if (boss.timer === 0) {
        startAction(boss, 'aim', FLYER.aimTime);
        boss.targetX = clampToArena(boss, boss.x + heroOffset(world, boss));
        faceHero(world, boss);
      }
      return false;
    case 'aim':
      if (isAimComplete(boss, FLYER.aimTime)) beginAttack(world, boss, 'dive');
      return true;
    case 'dive':
      if (dive(boss)) startAction(boss, 'rest', FLYER.restTime);
      return true;
    case 'rest':
      if (boss.timer === 0) startAction(boss, 'rise', 0);
      return false;
    default: // rise
      boss.y = Math.max(hoverY, boss.y - FLYER.riseSpeed * STEP_SECONDS);
      if (boss.y === hoverY) startAction(boss, 'hover', FLYER.hoverTime);
      return false;
  }
}

function hover(world, boss, hoverY) {
  if (boss.x <= boss.minX) boss.facing = 1;
  if (boss.x >= boss.maxX) boss.facing = -1;
  boss.x += boss.facing * FLYER.hoverSpeed * boss.intensity * STEP_SECONDS;
  // All'inizio della sfida sale da terra senza scatti.
  boss.y = Math.max(hoverY, boss.y - FLYER.riseSpeed * STEP_SECONDS);
}

/** Scende in linea retta verso il bersaglio; restituisce true all'arrivo. */
function dive(boss) {
  const distanceX = boss.targetX - boss.x;
  const distanceY = boss.floorY - boss.y;
  const distance = Math.hypot(distanceX, distanceY);
  const travelled = FLYER.diveSpeed * boss.intensity * STEP_SECONDS;
  if (distance <= travelled) {
    boss.x = boss.targetX;
    boss.y = boss.floorY;
    return true;
  }
  boss.x += (distanceX / distance) * travelled;
  boss.y += (distanceY / distance) * travelled;
  return false;
}

// ---- teleporter: svanisce, riappare lontano dall'eroe e spara raso terra ----

function stepTeleporter(world, boss) {
  switch (boss.action) {
    case 'rest':
      faceHero(world, boss);
      if (boss.timer === 0) startAction(boss, 'vanish', TELEPORTER.vanishTime);
      return false;
    case 'vanish':
      boss.fade = Math.min(1, 1 - boss.timer / (TELEPORTER.vanishTime / boss.intensity) + STEP_SECONDS);
      if (boss.timer === 0) {
        boss.x = chooseTeleportX(world, boss);
        startAction(boss, 'appear', TELEPORTER.appearTime);
      }
      return false;
    case 'appear':
      faceHero(world, boss);
      boss.fade = boss.timer / (TELEPORTER.appearTime / boss.intensity);
      if (boss.timer === 0) startAction(boss, 'aim', TELEPORTER.aimTime);
      return false;
    default: // aim
      if (isAimComplete(boss, TELEPORTER.aimTime)) {
        beginAttack(world, boss, 'rest', TELEPORTER.restTime);
        shootAlongFloor(world, boss, boss.facing);
        if (boss.intensity >= TELEPORTER.doubleShotIntensity) shootAlongFloor(world, boss, -boss.facing);
      }
      return true;
  }
}

/** Posti fissi in ordine ripetibile, saltando quelli troppo vicini all'eroe. */
function chooseTeleportX(world, boss) {
  const spacing = (boss.maxX - boss.minX) / (TELEPORTER.places - 1);
  const heroX = world.player.x + world.player.w / 2 - boss.w / 2;
  const places = Array.from({ length: TELEPORTER.places }, (_, index) => {
    const place = (index + 1) * 2 + boss.attackCount * 3;
    return boss.minX + (place % TELEPORTER.places) * spacing;
  });
  return places.find((x) => Math.abs(x - heroX) >= TELEPORTER.minHeroDistance) ?? places[0];
}

function shootAlongFloor(world, boss, direction) {
  addEnemyShot(world, {
    centreX: boss.x + boss.w / 2 + (direction * boss.w) / 2,
    centreY: boss.floorY + boss.h - ENEMY_SHOT.heightFromFloor,
    vx: direction * TELEPORTER.shotSpeed * boss.intensity,
  });
}

// ---- thrower: avanza piano e lancia ad arco verso l'eroe ----

function stepThrower(world, boss) {
  switch (boss.action) {
    case 'walk':
      faceHero(world, boss);
      if (Math.abs(heroOffset(world, boss)) > boss.w) boss.x += boss.facing * THROWER.walkSpeed * boss.intensity * STEP_SECONDS;
      if (boss.timer === 0) {
        startAction(boss, 'aim', THROWER.aimTime);
        boss.targetX = world.player.x + world.player.w / 2;
      }
      return false;
    case 'aim':
      if (isAimComplete(boss, THROWER.aimTime)) {
        beginAttack(world, boss, 'rest', THROWER.restTime);
        throwVolley(world, boss);
      }
      return true;
    default: // rest
      if (boss.timer === 0) startAction(boss, 'walk', THROWER.walkTime);
      return false;
  }
}

/** Un colpo sul bersaglio; nei mondi alti, un lancio su tre, anche uno prima e uno dopo. */
function throwVolley(world, boss) {
  const isWide = boss.intensity >= THROWER.manyShotsIntensity && boss.attackCount % THROWER.wideVolleyEvery === 0;
  const offsets = isWide ? [-THROWER.spread, 0, THROWER.spread] : [0];
  for (const offset of offsets) {
    const centreX = boss.x + boss.w / 2;
    const speed = (boss.targetX + offset - centreX) / THROWER.flightTime;
    addEnemyShot(world, {
      centreX,
      centreY: boss.y + ENEMY_SHOT.size,
      vx: Math.max(-THROWER.maxShotSpeed, Math.min(speed, THROWER.maxShotSpeed)),
      vy: (-THROWER.gravity * THROWER.flightTime) / 2,
      gravity: THROWER.gravity,
    });
  }
}

// ---- charger: carica fino in fondo all'arena, poi riprende fiato ----

function stepCharger(world, boss) {
  switch (boss.action) {
    case 'idle':
      faceHero(world, boss);
      if (boss.timer === 0) startAction(boss, 'aim', CHARGER.aimTime);
      return false;
    case 'aim':
      if (isAimComplete(boss, CHARGER.aimTime)) beginAttack(world, boss, 'charge');
      return true;
    case 'charge': {
      const speed = world.level.water ? CHARGER.waterSpeed : CHARGER.speed;
      boss.x = clampToArena(boss, boss.x + boss.facing * speed * boss.intensity * STEP_SECONDS);
      const end = boss.facing > 0 ? boss.maxX : boss.minX;
      if (boss.x === end) startAction(boss, 'rest', CHARGER.restTime);
      return true;
    }
    default: // rest
      if (boss.timer === 0) startAction(boss, 'idle', CHARGER.idleTime);
      return false;
  }
}

// ---- jumper: salta verso l'eroe; un salto su tre fa partire due onde raso terra ----

function stepJumper(world, boss) {
  switch (boss.action) {
    case 'rest':
      faceHero(world, boss);
      if (boss.timer === 0) startAction(boss, 'aim', JUMPER.aimTime);
      return false;
    case 'aim':
      if (isAimComplete(boss, JUMPER.aimTime)) {
        beginAttack(world, boss, 'jump', JUMPER.flightTime);
        const distance = Math.max(-JUMPER.maxDistance, Math.min(heroOffset(world, boss), JUMPER.maxDistance));
        boss.targetX = clampToArena(boss, boss.x + distance);
      }
      return true;
    default: { // jump
      const elapsed = JUMPER.flightTime - boss.timer;
      boss.y = boss.floorY - (JUMPER.gravity / 2) * elapsed * boss.timer;
      const stepsLeft = Math.max(1, Math.round(boss.timer / STEP_SECONDS) + 1);
      boss.x += (boss.targetX - boss.x) / stepsLeft;
      if (boss.timer > 0) return true;
      startAction(boss, 'rest', JUMPER.restTime);
      if (boss.attackCount % 3 === 0) {
        shootAlongFloor(world, boss, 1);
        shootAlongFloor(world, boss, -1);
      }
      return false;
    }
  }
}
