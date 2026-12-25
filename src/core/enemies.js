// Nemici: ogni carattere della mappa è un comportamento, il nome lo decide il mondo.

import { ENEMY_BEHAVIORS, ENEMY_SHOT, STEP_SECONDS, TILE_SIZE, UPGRADE_EFFECTS, UPGRADE_IDS } from '../data/constants.js';
import { worldByNumber } from '../data/worlds.js';
import { addEnemyShot } from './enemyShots.js';
import { emitEvent } from './events.js';
import { bounceOffEnemy } from './hero.js';
import { hitHero, isStomping } from './heroDamage.js';
import { isFloorAt, isSolidAt, moveHorizontally, moveVertically, overlaps } from './physics.js';
import { earnCoin, hasUpgrade, recordEnemyDefeated } from './run.js';

const BEHAVIOR_BY_CHAR = { r: 'walker', b: 'flyer', j: 'jumper', s: 'shooter', q: 'armored' };
const DEFAULT_WORLD = 1; // per il livello bonus, che non appartiene a un mondo

export function isEnemyChar(char) {
  return char in BEHAVIOR_BY_CHAR;
}

export function createEnemy(world, id, char, position) {
  const behavior = BEHAVIOR_BY_CHAR[char];
  const type = worldByNumber(world.level.world ?? DEFAULT_WORLD).enemies[char];
  if (!type) throw new Error(`Il mondo ${world.level.world} non ha nemici "${char}"`);

  const { width, height, speed } = ENEMY_BEHAVIORS[behavior];
  const x = position.x + (TILE_SIZE - width) / 2;
  const y = position.y + (behavior === 'flyer' ? (TILE_SIZE - height) / 2 : TILE_SIZE - height);
  return {
    id, type, behavior, x, y, w: width, h: height, vx: -speed, vy: 0, facing: -1, alive: true, homeX: x, homeY: y,
    timer: 0, // attesa prima della prossima azione (chi salta e chi spara)
    frozenLeft: 0, // secondi rimasti di ghiaccio: è fermo, innocuo e ci si può salire (physics.js)
    phase: 0, // 0-1: preavviso dell'azione, da mostrare a video
  };
}

export function stepEnemies(world) {
  for (const enemy of world.enemies) {
    if (!enemy.alive) continue;
    if (enemy.frozenLeft > 0) {
      enemy.frozenLeft = Math.max(0, enemy.frozenLeft - STEP_SECONDS);
      continue;
    }
    switch (enemy.behavior) {
      case 'walker':
      case 'armored':
        patrol(world, enemy);
        break;
      case 'flyer':
        patrol(world, enemy);
        enemy.y = flyingHeight(world, enemy);
        break;
      case 'jumper':
        stepJumper(world, enemy);
        break;
      case 'shooter':
        stepShooter(world, enemy);
        break;
      default:
        throw new Error(`Comportamento sconosciuto: ${enemy.behavior}`);
    }
  }
}

// ---- Chi cammina e chi vola ----

function patrol(world, enemy) {
  if (mustTurnBack(world, enemy)) enemy.vx = -enemy.vx;
  enemy.facing = Math.sign(enemy.vx);
  // Fra un blocco e un muro può non esserci posto né avanti né indietro: allora chi cammina aspetta.
  // Chi vola no, altrimenti resterebbe fermo quando l'onda lo porta a sfiorare il terreno.
  if (enemy.behavior !== 'flyer' && isWallAhead(world, enemy)) return;
  enemy.x += enemy.vx * STEP_SECONDS;
}

function mustTurnBack(world, enemy) {
  // Il raggio limitato rende i nemici prevedibili e li tiene lontani da partenza e checkpoint.
  const distanceFromHome = enemy.x - enemy.homeX;
  const isLeaving = distanceFromHome * enemy.vx > 0;
  if (isLeaving && Math.abs(distanceFromHome) >= ENEMY_BEHAVIORS[enemy.behavior].patrolDistance) return true;

  if (isWallAhead(world, enemy)) return true;
  if (enemy.behavior === 'flyer') return false;

  const hasFloorAhead = isFloorAt(world, frontX(enemy), enemy.y + enemy.h + 1);
  return !hasFloorAhead || isWalkingIntoBooks(world, enemy);
}

function isWallAhead(world, enemy) {
  return isSolidAt(world, frontX(enemy), enemy.y + enemy.h / 2);
}

function frontX(enemy) {
  return enemy.vx > 0 ? enemy.x + enemy.w + 1 : enemy.x - 1;
}

function isWalkingIntoBooks(world, enemy) {
  return world.hazards.some((hazard) => {
    const isAhead = (hazard.x - enemy.x) * enemy.vx > 0;
    return isAhead && overlaps(enemy, hazard);
  });
}

function flyingHeight(world, enemy) {
  const { waveFrequency, waveHeight } = ENEMY_BEHAVIORS.flyer;
  // L'id sfasa l'onda, così i nemici vicini non si muovono all'unisono.
  return enemy.homeY + Math.sin(world.time * waveFrequency + enemy.id) * waveHeight;
}

// ---- Chi salta ----

function stepJumper(world, enemy) {
  const { gravity, jumpSpeed, restTime, warningTime } = ENEMY_BEHAVIORS.jumper;
  if (enemy.timer > 0) {
    enemy.timer = Math.max(0, enemy.timer - STEP_SECONDS);
    enemy.phase = Math.max(0, 1 - enemy.timer / warningTime);
    if (enemy.timer > 0) return;
    enemy.vx = chooseJumpSpeed(world, enemy);
    enemy.facing = Math.sign(enemy.vx) || enemy.facing;
    enemy.vy = -jumpSpeed;
    enemy.phase = 0;
  }
  enemy.vy += gravity * STEP_SECONDS;
  if (moveHorizontally(world, enemy, enemy.vx * STEP_SECONDS)) enemy.vx = 0;
  const contact = moveVertically(world, enemy, enemy.vy * STEP_SECONDS);
  if (contact !== null) enemy.vy = 0;
  if (contact === 'floor') {
    enemy.vx = 0;
    enemy.timer = restTime;
  }
  if (enemy.y > world.height) enemy.alive = false;
}

/** Balza dove atterrerà in piano; se non può né avanti né indietro, salta sul posto. */
function chooseJumpSpeed(world, enemy) {
  const { speed } = ENEMY_BEHAVIORS.jumper;
  const directions = [enemy.facing, -enemy.facing];
  const safeDirection = directions.find((direction) => canLandAfterJump(world, enemy, direction));
  return safeDirection === undefined ? 0 : safeDirection * speed;
}

function canLandAfterJump(world, enemy, direction) {
  const { gravity, jumpSpeed, patrolDistance, speed } = ENEMY_BEHAVIORS.jumper;
  const landingX = enemy.x + direction * speed * ((2 * jumpSpeed) / gravity);
  if (Math.abs(landingX - enemy.homeX) > patrolDistance) return false;
  const landing = { x: landingX, y: enemy.y, w: enemy.w, h: enemy.h };
  const corners = [landing.x, landing.x + landing.w];
  return corners.every((x) => isFloorAt(world, x, enemy.y + enemy.h + 1) && !isSolidAt(world, x, enemy.y + enemy.h / 2))
    && !world.hazards.some((hazard) => overlaps(landing, hazard));
}

// ---- Chi spara ----

function stepShooter(world, enemy) {
  const { range, verticalRange, reloadTime, warningTime } = ENEMY_BEHAVIORS.shooter;
  const hero = world.player;
  const distanceX = hero.x + hero.w / 2 - enemy.x - enemy.w / 2;
  const distanceY = hero.y + hero.h - enemy.y - enemy.h;
  if (Math.abs(distanceX) > range || Math.abs(distanceY) > verticalRange) {
    // Chi arriva ha sempre tutto il preavviso prima del primo colpo.
    enemy.timer = 2 * warningTime;
    enemy.phase = 0;
    return;
  }
  // Durante il preavviso non si gira più: aggirandolo si evita il colpo.
  if (enemy.phase === 0) enemy.facing = Math.sign(distanceX) || enemy.facing;
  enemy.timer -= STEP_SECONDS;
  enemy.phase = Math.min(1, Math.max(0, 1 - enemy.timer / warningTime));
  if (enemy.timer > 0) return;

  enemy.timer = reloadTime;
  enemy.phase = 0;
  addEnemyShot(world, {
    centreX: enemy.x + enemy.w / 2 + (enemy.facing * enemy.w) / 2,
    centreY: enemy.y + enemy.h - ENEMY_SHOT.heightFromFloor,
    vx: enemy.facing * ENEMY_SHOT.speed,
  });
}

// ---- Contatto con l'eroe ----

export function handleEnemyContact(world, run, input) {
  const hero = world.player;
  for (const enemy of world.enemies) {
    if (!enemy.alive || !overlaps(hero, enemy)) continue;
    if (enemy.frozenLeft > 0 && !hero.isSlamming) continue;
    if (hero.isSlamming) {
      defeatEnemy(world, run, enemy, 'slam'); // e prosegue la discesa
      continue;
    }
    if (isStomping(hero, enemy)) stompEnemy(world, run, enemy, input);
    else hitHero(world, run, 'enemy');
    // Un solo contatto per passo: dopo un rimbalzo la velocità non vale più per altri nemici.
    return;
  }
}

function stompEnemy(world, run, enemy, input) {
  const isProtected = enemy.behavior === 'armored' && !hasUpgrade(run, UPGRADE_IDS.spikedSoles);
  if (isProtected) emitEvent(world, 'armorBlocked', enemy);
  else defeatEnemy(world, run, enemy, 'stomp');
  bounceOffEnemy(world, input);
}

export function defeatEnemy(world, run, enemy, method) {
  enemy.alive = false;
  enemy.frozenLeft = 0;
  recordEnemyDefeated(run, method);
  emitEvent(world, 'enemyDefeated', enemy, { enemyType: enemy.type, behavior: enemy.behavior, method });
  if (hasUpgrade(run, UPGRADE_IDS.coinRain)) dropCoins(world, run, enemy);
}

function dropCoins(world, run, enemy) {
  for (let coin = 0; coin < UPGRADE_EFFECTS.coinsPerEnemy; coin += 1) {
    emitEvent(world, 'coin', enemy);
    if (earnCoin(run)) emitEvent(world, 'extraLife', enemy);
  }
}

export function freezeEnemy(world, enemy) {
  Object.assign(enemy, { frozenLeft: UPGRADE_EFFECTS.freezeTime, phase: 0 });
  emitEvent(world, 'enemyFrozen', enemy);
}
