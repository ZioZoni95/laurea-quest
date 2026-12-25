// Blocchi da spingere.
//
// Un blocco si sposta sempre di una casella intera: così si allinea da solo a buchi e
// pulsanti, e ogni rompicapo ha un numero limitato di situazioni. Se qualcuno è in mezzo, il
// blocco aspetta: non schiaccia e non spinge nessuno. Per i blocchi il percorso delle piattaforme
// mobili, le nuvole e gli arcobaleni sono sempre pieni, anche quando non si vedono.
//
// Il blocco scivoloso, una volta spinto, prosegue casella dopo casella finché trova un ostacolo o un
// buco. Su un nastro ogni blocco avanza da solo, e non si può spingere controcorrente.

import { BLOCK, CONVEYOR, LAVA_DEPTH, SLIDING_BLOCK, STEP_SECONDS, TILE_SIZE } from '../data/constants.js';
import { conveyorUnder } from './conveyors.js';
import { emitEvent } from './events.js';
import { isLavaAt, penetrates, tileAt } from './physics.js';

const DEVICE_OBSTACLES = ['spring', 'cannon', 'lever'];
const PUSH_REACH = 3; // px fra eroe e blocco: lo segue mentre scivola
const BLOCK_TYPES = ['block', 'slidingBlock'];
const SAME_FLOOR_TOLERANCE = 2;

/** type: 'block' oppure 'slidingBlock'. */
export function createBlock(id, type, position) {
  return {
    id,
    type,
    ...position,
    w: BLOCK.size,
    h: BLOCK.size,
    vx: 0,
    vy: 0,
    active: true, // false solo finché la sua casella di partenza è occupata
    phase: 0,
    previousY: position.y,
    homeX: position.x,
    homeY: position.y,
    targetX: position.x,
    slideSpeed: BLOCK.pushSpeed,
    slideDirection: 0, // verso in cui continua a scivolare il blocco scivoloso
  };
}

export function isBlock(solid) {
  return BLOCK_TYPES.includes(solid.type);
}

export function hasMovedBlocks(world) {
  return world.solids.some((solid) => isBlock(solid) && (solid.x !== solid.homeX || solid.y !== solid.homeY));
}

// ---- Spinta ----

/** Da chiamare dopo il movimento dell'eroe: spinge il blocco che ha davanti. */
export function pushBlock(world, input) {
  const hero = world.player;
  const direction = Number(Boolean(input.right)) - Number(Boolean(input.left));
  const block = hero.onGround && direction !== 0 ? blockInFront(world, hero, direction) : null;
  if (!block) {
    hero.pushTime = 0;
    return;
  }
  hero.pushTime += STEP_SECONDS;
  if (hero.pushTime >= BLOCK.pushDelay) startSlide(world, block, direction);
  // Chi spinge avanza col blocco, invece di ripartire da fermo a ogni passo.
  if (block.vx * direction > 0) hero.vx = block.vx;
}

function blockInFront(world, hero, direction) {
  const reach = { x: direction > 0 ? hero.x + hero.w : hero.x - PUSH_REACH, y: hero.y, w: PUSH_REACH, h: hero.h };
  const isInFront = (solid) => (
    isBlock(solid) && solid.active && penetrates(reach, solid) &&
    Math.abs(solid.y + solid.h - hero.y - hero.h) <= SAME_FLOOR_TOLERANCE
  );
  return world.solids.find(isInFront) ?? null;
}

function startSlide(world, block, direction) {
  if (conveyorUnder(world, block) === -direction) return;
  const isSlippery = block.type === 'slidingBlock';
  const isSliding = block.x !== block.targetX;
  if (isSliding) {
    // Spinto dalla parte opposta torna alla casella da cui era partito.
    const slideDirection = Math.sign(block.targetX - block.x);
    if (slideDirection === direction) return;
    block.targetX += direction * TILE_SIZE;
    if (isSlippery) block.slideDirection = direction;
    return;
  }
  if (!enterNextCell(world, block, direction, isSlippery ? SLIDING_BLOCK.slideSpeed : BLOCK.pushSpeed)) return;
  if (isSlippery) block.slideDirection = direction;
  emitEvent(world, isSlippery ? 'blockSlide' : 'blockPush', block);
}

/** Avvia lo spostamento di una casella, se è possibile. */
function enterNextCell(world, block, direction, speed) {
  const destination = { x: block.x + direction * TILE_SIZE, y: block.y, w: block.w, h: block.h };
  // Sopra un buco non si prosegue: il blocco deve poter cadere, anche se è largo una casella sola.
  const hasFloor = floorBelow(world, block, block.y + block.h + 1) !== null;
  if (!hasFloor || !isFreeForBlock(world, block, destination)) return false;
  block.targetX = destination.x;
  block.slideSpeed = speed;
  return true;
}

function isFreeForBlock(world, block, area) {
  if (area.x < 0 || area.x + area.w > world.width) return false;
  return !isBlockFloor(tileAt(world, area.x / TILE_SIZE, Math.floor((area.y + 1) / TILE_SIZE)))
    && !obstaclesFor(world, block).some((obstacle) => penetrates(area, obstacle))
    && !isSomeoneIn(world, area);
}

function isBlockFloor(tile) {
  return tile !== '.' && tile !== 'V';
}

function obstaclesFor(world, block) {
  const otherSolids = world.solids
    .filter((solid) => solid !== block && (solid.active || solid.type === 'cloud' || solid.type === 'rainbow'))
    .map((solid) => (solid.type === 'movingPlatform' ? travelArea(solid) : solid));
  const devices = world.devices.filter((device) => DEVICE_OBSTACLES.includes(device.type));
  return [...otherSolids, ...devices, ...world.hazards];
}

function travelArea({ homeX, homeY, rangeX, rangeY, w, h }) {
  return { x: homeX, y: homeY - rangeY, w: w + rangeX, h: h + rangeY };
}

function isSomeoneIn(world, area) {
  if (penetrates(area, world.player)) return true;
  return world.enemies.some((enemy) => enemy.alive && penetrates(area, enemy));
}

// ---- Scivolata e caduta ----

export function stepBlock(world, block) {
  if (!block.active) {
    block.active = isFreeForBlock(world, block, block);
    return;
  }
  if (block.x === block.targetX) keepMoving(world, block);
  if (block.x !== block.targetX) slide(world, block);
  else fall(world, block);
}

/** Arrivato in una casella, il blocco può proseguire da solo: perché scivola o perché è su un nastro. */
function keepMoving(world, block) {
  if (block.slideDirection !== 0) {
    if (enterNextCell(world, block, block.slideDirection, SLIDING_BLOCK.slideSpeed)) return;
    block.slideDirection = 0;
  }
  const direction = conveyorUnder(world, block);
  if (direction !== 0) enterNextCell(world, block, direction, CONVEYOR.speed);
}

function slide(world, block) {
  const distance = Math.min(block.slideSpeed * STEP_SECONDS, Math.abs(block.targetX - block.x));
  const direction = Math.sign(block.targetX - block.x);
  const nextX = block.x + direction * distance;
  if (isSomeoneIn(world, { x: nextX, y: block.y, w: block.w, h: block.h })) {
    block.vx = 0;
    return;
  }
  block.x = nextX;
  block.vx = (direction * distance) / STEP_SECONDS;
}

function fall(world, block) {
  block.vx = 0;
  const speed = Math.min(block.vy + BLOCK.gravity * STEP_SECONDS, BLOCK.maxFallSpeed);
  const bottom = block.y + block.h;
  const floorY = floorBelow(world, block, bottom + speed * STEP_SECONDS);
  if (floorY !== null) {
    block.y = floorY - block.h;
    block.vy = 0;
    return;
  }
  block.vy = speed;
  block.y += speed * STEP_SECONDS;
  const isInLava = isLavaAt(world, block.x + block.w / 2, block.y + block.h - LAVA_DEPTH);
  if (isInLava || block.y > world.height) returnHome(world, block);
}

/** Primo appoggio fra il fondo del blocco e nextBottom, oppure null. */
function floorBelow(world, block, nextBottom) {
  const bottom = block.y + block.h;
  const row = Math.floor(nextBottom / TILE_SIZE);
  const tileFloorY = isBlockFloor(tileAt(world, block.x / TILE_SIZE, row)) ? row * TILE_SIZE : Infinity;
  // Di solito il blocco è fermo sul terreno: nessun altro corpo può reggerlo più in alto di così.
  if (tileFloorY <= bottom) return tileFloorY;
  const candidates = [tileFloorY];

  const fallArea = { x: block.x, y: bottom, w: block.w, h: nextBottom - bottom };
  const bodies = [...obstaclesFor(world, block), world.player, ...world.enemies.filter((enemy) => enemy.alive)];
  for (const body of bodies) {
    const isUnderneath = body.y >= bottom - 1 && overlapsColumn(fallArea, body) && body.y < nextBottom;
    if (isUnderneath) candidates.push(Math.max(bottom, body.y));
  }
  const floorY = Math.min(...candidates);
  return floorY === Infinity ? null : floorY;
}

function overlapsColumn(area, body) {
  return area.x < body.x + body.w - 1 && area.x + area.w > body.x + 1;
}

// ---- Ritorno alla partenza ----

function returnHome(world, block) {
  sendHome(block);
  block.active = isFreeForBlock(world, block, block);
  emitEvent(world, 'blocksReset', block);
}

function sendHome(block) {
  Object.assign(block, { x: block.homeX, y: block.homeY, previousY: block.homeY, targetX: block.homeX, slideDirection: 0, vx: 0, vy: 0, active: false });
}

/** Libera il posto a chi riappare (eroe alla partenza o al checkpoint). */
export function removeBlocksFrom(world, body) {
  for (const solid of world.solids) {
    if (isBlock(solid) && solid.active && penetrates(solid, body)) returnHome(world, solid);
  }
}

export function resetBlocks(world) {
  const blocks = world.solids.filter(isBlock);
  // Prima si tolgono tutti e poi si rimettono: uno può occupare la casella di partenza di un altro.
  blocks.forEach(sendHome);
  for (const block of blocks) block.active = isFreeForBlock(world, block, block);
}
