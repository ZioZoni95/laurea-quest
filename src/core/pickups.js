// Oggetti da raccogliere.

import { FLOWERS, PICKUP, SCORE, STEP_SECONDS, TILE_SIZE, UPGRADE_IDS } from '../data/constants.js';
import { emitEvent } from './events.js';
import { overlaps } from './physics.js';
import { collectCoin, gainLife, hasUpgrade } from './run.js';

export function createPickup(id, type, tilePosition) {
  const margin = (TILE_SIZE - PICKUP.size) / 2;
  return {
    id,
    type,
    x: tilePosition.x + margin,
    y: tilePosition.y + margin,
    w: PICKUP.size,
    h: PICKUP.size,
    taken: false,
    isSpent: false, // solo per le chiavi: già usata in una serratura
    returnLeft: 0, // secondi al ritorno, solo per i fiori nell'arena di un boss
  };
}

export function stepPickups(world, run) {
  if (world.boss?.alive) returnBossFlowers(world, run);
  if (hasUpgrade(run, UPGRADE_IDS.coinMagnet)) attractCoins(world);
  for (const pickup of world.pickups) {
    if (pickup.taken || !overlaps(world.player, pickup)) continue;
    pickup.taken = true;
    pickup.returnLeft = PICKUP.bossFlowerReturnTime;
    emitEvent(world, pickup.type, pickup, pickup.type === 'piece' ? { pieceId: pickup.pieceId, isGhost: pickup.isGhost } : {});
    applyPickup(world, run, pickup);
  }
}

function applyPickup(world, run, pickup) {
  switch (pickup.type) {
    case 'coin':
      if (collectCoin(run)) emitEvent(world, 'extraLife', pickup);
      break;
    case 'flower':
      run.flowers += FLOWERS.perPickup;
      break;
    case 'key':
      world.keys += 1;
      break;
    case 'heart':
      gainLife(run);
      break;
    case 'glass':
      run.score += SCORE.glass;
      break;
    case 'piece':
      if (!pickup.isGhost) run.score += SCORE.piece;
      break;
    default:
      throw new Error(`Oggetto sconosciuto: ${pickup.type}`);
  }
}

/** Contro un boss i fiori ricompaiono, ma solo per chi ne ha pochi: non se ne può fare scorta. */
function returnBossFlowers(world, run) {
  if (run.flowers >= FLOWERS.initial) return;
  for (const pickup of world.pickups) {
    if (pickup.type !== 'flower' || !pickup.taken) continue;
    pickup.returnLeft -= STEP_SECONDS;
    if (pickup.returnLeft <= 0) pickup.taken = false;
  }
}

function attractCoins(world) {
  const { player } = world;
  for (const coin of world.pickups) {
    if (coin.type !== 'coin' || coin.taken) continue;
    const distanceX = player.x + player.w / 2 - coin.x - coin.w / 2;
    const distanceY = player.y + player.h / 2 - coin.y - coin.h / 2;
    const distance = Math.hypot(distanceX, distanceY);
    if (distance > PICKUP.magnetDistance || distance === 0) continue;
    const travelled = Math.min(distance, PICKUP.magnetSpeed * STEP_SECONDS);
    coin.x += (distanceX / distance) * travelled;
    coin.y += (distanceY / distance) * travelled;
  }
}
