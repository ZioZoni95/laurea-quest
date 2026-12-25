// Buio con aloni di luce attorno all'eroe e a ciò che conta.
//
// La maschera è un piccolo canvas, un quarto della vista per lato: si riempie di nero, si
// bucano le luci e lo si ingrandisce una volta sola. Costa poco anche sui telefoni e i bordi
// delle luci vengono già morbidi.

import { LEVEL_ROWS, TILE_SIZE, VIEW_HEIGHT, VIEW_WIDTH } from '../data/constants.js';
import { tileAt } from '../core/world.js';
import { createCanvas } from './spriteLookup.js';
import { centreOf, isInView } from './view.js';

const MASK_SCALE = 0.25;
const DARK_COLOUR = 'rgba(6, 5, 22, 0.78)'; // non pieno: il terreno resta appena leggibile
const HERO_LIGHT_RADIUS = 215;
const LIGHT_MARGIN = 220;

const PICKUP_LIGHTS = { coin: 44, flower: 60, heart: 70, glass: 60, key: 84, piece: 95 };
const DEVICE_LIGHTS = { button: 72, spring: 72, laser: 66, pipe: 84, cannon: 90, lever: 80 };
const SOLID_LIGHTS = { block: 66, door: 66, movingPlatform: 80, cloud: 60, rainbow: 60, slidingBlock: 66, lock: 72, toggleWall: 60, fragile: 66 };
const ENEMY_LIGHT = 70;

export function createDarkness() {
  const mask = createCanvas(VIEW_WIDTH * MASK_SCALE, VIEW_HEIGHT * MASK_SCALE);
  const maskCtx = mask.getContext('2d');
  const light = createLightTexture();

  function draw(ctx, world) {
    maskCtx.globalCompositeOperation = 'source-over';
    maskCtx.clearRect(0, 0, mask.width, mask.height);
    maskCtx.fillStyle = DARK_COLOUR;
    maskCtx.fillRect(0, 0, mask.width, mask.height);
    maskCtx.globalCompositeOperation = 'destination-out';
    for (const { x, y, radius, strength = 1 } of collectLights(world)) {
      if (!isInView(world.camera.x, x, 0, LIGHT_MARGIN)) continue;
      const size = radius * 2 * MASK_SCALE;
      maskCtx.globalAlpha = strength;
      maskCtx.drawImage(light, (x - world.camera.x - radius) * MASK_SCALE, (y - radius) * MASK_SCALE, size, size);
    }
    maskCtx.globalAlpha = 1;
    ctx.drawImage(mask, 0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  }

  return { draw };
}

/** Piena al centro e poi sfumata: attorno all'eroe si deve vedere bene, non solo intravedere. */
function createLightTexture() {
  const size = 128;
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, 'rgba(0, 0, 0, 1)');
  gradient.addColorStop(0.55, 'rgba(0, 0, 0, 0.85)');
  gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  return canvas;
}

function collectLights(world) {
  const flicker = Math.sin(world.time * 7) * 3 + Math.sin(world.time * 11) * 2;
  const lights = [{ ...centreOf(world.player), radius: HERO_LIGHT_RADIUS + flicker }];
  const add = (body, radius, strength = 1) => lights.push({ ...centreOf(body), radius, strength });

  world.pickups.forEach((pickup) => { if (!pickup.taken) add(pickup, PICKUP_LIGHTS[pickup.type], 0.85); });
  world.enemies.forEach((enemy) => { if (enemy.alive) add(enemy, ENEMY_LIGHT, 0.8); });
  world.hazards.forEach((hazard) => add(hazard, ENEMY_LIGHT, 0.7));
  world.projectiles.forEach((flower) => add(flower, 70));
  world.enemyShots.forEach((shot) => add(shot, 60));
  world.solids.forEach((solid) => { if (solid.active) add(solid, SOLID_LIGHTS[solid.type], 0.7); });
  world.devices.forEach((device) => add(device, DEVICE_LIGHTS[device.type], 0.8));
  if (world.checkpoint) lights.push({ x: world.checkpoint.x + 24, y: world.checkpoint.y - 10, radius: world.checkpoint.active ? 130 : 80 });
  if (world.goal.active !== false) add(world.goal, 150);
  if (world.npc) add(world.npc, 130);
  if (world.boss?.alive) add(world.boss, 190);
  addLavaLights(world, lights);
  return lights;
}

/** La lava si illumina da sola: è un pericolo e non deve mai sorprendere. */
function addLavaLights(world, lights) {
  const firstCol = Math.floor(world.camera.x / TILE_SIZE) - 1;
  const lastCol = firstCol + VIEW_WIDTH / TILE_SIZE + 2;
  for (let col = firstCol; col <= lastCol; col += 1) {
    for (let row = 0; row < LEVEL_ROWS; row += 1) {
      const isSurface = tileAt(world, col, row) === 'V' && tileAt(world, col, row - 1) !== 'V';
      if (isSurface) lights.push({ x: (col + 0.5) * TILE_SIZE, y: row * TILE_SIZE + 16, radius: 78, strength: 0.6 });
    }
  }
}
