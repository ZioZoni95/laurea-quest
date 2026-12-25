// Piattaforme mobili, nuvole e arcobaleni, e trasporto dell'eroe che ci sta sopra.
//
// Piattaforme e arcobaleni dipendono solo da world.time, con un periodo comune.

import {
  CLOUD, MOVING_PLATFORM, RAINBOW, STEP_SECONDS, TILE_SIZE, TIMED_CYCLE_SECONDS,
} from '../data/constants.js';
import { stepBlock } from './blocks.js';
import { emitEvent } from './events.js';
import { moveHorizontally, moveVertically, supportingSolid, tileAt } from './physics.js';
import { stepToggleWall } from './toggleWalls.js';

const WALL_CHARS = 'DKXYF'; // corpi solidi fermi, che la piattaforma non può attraversare
const SOLID_BASE = { vx: 0, vy: 0, active: true, phase: 0 };

/**
 * La piattaforma parte dalla casella della mappa e va verso destra ("m") o verso l'alto ("e").
 * Se incontra un ostacolo prima della corsa massima, torna indietro da lì.
 */
export function createMovingPlatform(world, id, char, position) {
  const isVertical = char === 'e';
  const maximum = (isVertical ? MOVING_PLATFORM.verticalRange : MOVING_PLATFORM.horizontalRange) / TILE_SIZE;
  let tiles = 0;
  while (tiles < maximum && canTravelTo(world, position, isVertical, tiles + 1)) tiles += 1;
  return {
    ...SOLID_BASE,
    id,
    type: 'movingPlatform',
    x: position.x,
    y: position.y,
    w: MOVING_PLATFORM.width,
    h: MOVING_PLATFORM.height,
    previousY: position.y,
    homeX: position.x,
    homeY: position.y,
    rangeX: isVertical ? 0 : tiles * TILE_SIZE,
    rangeY: isVertical ? tiles * TILE_SIZE : 0,
  };
}

function canTravelTo(world, position, isVertical, tiles) {
  const col = position.x / TILE_SIZE;
  const row = position.y / TILE_SIZE;
  if (!isVertical) return isOpen(world, col + 1 + tiles, row);
  // Salendo deve restare lo spazio per l'eroe in piedi: due caselle libere sopra la piattaforma.
  const cells = [col, col + 1].flatMap((c) => [0, 1, 2].map((above) => [c, row - tiles - above]));
  return row - tiles >= 1 && cells.every(([c, r]) => isOpen(world, c, r));
}

function isOpen(world, col, row) {
  if (row < 0) return true;
  const isInside = col >= 0 && col < world.level.rows[0].length;
  return isInside && tileAt(world, col, row) === '.' && !WALL_CHARS.includes(world.level.rows[row][col]);
}

export function createCloud(id, position) {
  const { width, height } = CLOUD;
  // timer: secondi trascorsi da quando è stata toccata oppure da quando è svanita.
  return { ...SOLID_BASE, id, type: 'cloud', ...position, w: width, h: height, previousY: position.y, timer: 0, isTouched: false };
}

/** group 0 = "x", accesa per prima; group 1 = "y". */
export function createRainbow(id, char, position) {
  const { width, height } = RAINBOW;
  const group = char === 'x' ? 0 : 1;
  return { ...SOLID_BASE, id, type: 'rainbow', ...position, w: width, h: height, previousY: position.y, group };
}

export function stepSolids(world) {
  if (world.solids.length === 0) return;
  const hero = world.player;
  const support = hero.onGround ? supportingSolid(world, hero) : null;
  for (const solid of world.solids) {
    solid.previousY = solid.y;
    stepSolid(world, solid, solid === support);
  }
  if (support) carryHero(world, support);
}

function stepSolid(world, solid, isRidden) {
  switch (solid.type) {
    case 'movingPlatform':
      stepMovingPlatform(world, solid);
      break;
    case 'cloud':
      stepCloud(world, solid, isRidden);
      break;
    case 'rainbow':
      stepRainbow(world, solid);
      break;
    case 'block':
    case 'slidingBlock':
      stepBlock(world, solid);
      break;
    case 'toggleWall':
      stepToggleWall(world, solid);
      break;
    case 'door': // la aprono i pulsanti, in devices.js
    case 'lock': // la aprono le chiavi, in locks.js
    case 'fragile':
      break;
    default:
      throw new Error(`Corpo solido sconosciuto: ${solid.type}`);
  }
}

function stepMovingPlatform(world, platform) {
  const cycle = (world.time / TIMED_CYCLE_SECONDS) * 2 * Math.PI;
  const travelled = (1 - Math.cos(cycle)) / 2; // rallenta agli estremi
  const x = platform.homeX + platform.rangeX * travelled;
  const y = platform.homeY - platform.rangeY * travelled;
  platform.vx = (x - platform.x) / STEP_SECONDS;
  platform.vy = (y - platform.y) / STEP_SECONDS;
  platform.x = x;
  platform.y = y;
}

function stepCloud(world, cloud, isRidden) {
  if (isRidden) cloud.isTouched = true;
  if (cloud.active && !cloud.isTouched) return;

  cloud.timer += STEP_SECONDS;
  const duration = cloud.active ? CLOUD.fadeTime : CLOUD.returnTime;
  cloud.phase = Math.min(1, cloud.timer / duration);
  if (cloud.timer < duration) return;

  if (cloud.active) emitEvent(world, 'cloudFade', cloud);
  cloud.active = !cloud.active;
  cloud.isTouched = false;
  cloud.timer = 0;
  cloud.phase = 0;
}

function stepRainbow(world, rainbow) {
  const half = TIMED_CYCLE_SECONDS / 2;
  const onTime = half + RAINBOW.overlapTime;
  const elapsed = (world.time + rainbow.group * half) % TIMED_CYCLE_SECONDS;
  rainbow.active = elapsed < onTime;
  const secondsToChange = (rainbow.active ? onTime : TIMED_CYCLE_SECONDS) - elapsed;
  rainbow.phase = Math.max(0, 1 - secondsToChange / RAINBOW.warningTime);
}

function carryHero(world, support) {
  const hero = world.player;
  if (support.vx !== 0) moveHorizontally(world, hero, support.vx * STEP_SECONDS);
  if (support.vy !== 0) moveVertically(world, hero, support.vy * STEP_SECONDS);
}
