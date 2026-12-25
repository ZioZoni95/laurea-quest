// Arredi senza effetto sul gioco: lampioni e cartello di partenza.

import { TILE_SIZE } from '../data/constants.js';
import { getSprite } from './spriteLookup.js';
import { drawGlow, drawStanding, isInView } from './view.js';

const LAMP_WIDTH = 25;
const LAMP_SPACING = 11; // caselle fra un tentativo e l'altro
const LAMP_CLEARANCE = 4; // caselle vuote richieste sopra il terreno
const LAMP_LIGHT_HEIGHT = 124;
const LAMP_THEMES = { campus: 0.25, tramonto: 0.5, neve: 0.45, notte: 0.75, aperitivo: 0.6, spettrale: 0.7, circo: 0.65 };
const SIGN_WIDTH = 88;

/** Posti liberi sul terreno piano, sempre gli stessi per lo stesso livello. */
export function findLampPositions(world) {
  const { rows, theme } = world.level;
  if (!(theme in LAMP_THEMES)) return [];
  const positions = [];
  for (let col = LAMP_SPACING; col < rows[0].length - 3; col += LAMP_SPACING) {
    const groundRow = rows.findIndex((row) => row[col] === '#');
    if (groundRow >= LAMP_CLEARANCE && isColumnFree(rows, col, groundRow)) {
      positions.push({ x: (col + 0.5) * TILE_SIZE, y: groundRow * TILE_SIZE });
    }
  }
  return positions;
}

function isColumnFree(rows, col, groundRow) {
  for (let row = groundRow - LAMP_CLEARANCE; row < groundRow; row += 1) {
    if (rows[row][col] !== '.') return false;
  }
  // Il lampione non va sull'orlo di un buco.
  return rows[groundRow][col - 1] === '#' && rows[groundRow][col + 1] === '#';
}

export function drawLamps(ctx, sprites, world, positions) {
  const glow = LAMP_THEMES[world.level.theme];
  for (const { x, y } of positions) {
    if (!isInView(world.camera.x, x, 0, 120)) continue;
    drawStanding(ctx, getSprite(sprites, 'lamp'), x, y, LAMP_WIDTH);
    drawGlow(ctx, x, y - LAMP_LIGHT_HEIGHT, 70, 'rgba(255, 196, 92, 0.8)', glow);
  }
}

export function drawStartSign(ctx, sprites, world) {
  const x = world.start.x - 52;
  if (!isInView(world.camera.x, x, SIGN_WIDTH)) return;
  drawStanding(ctx, getSprite(sprites, 'sign'), x, world.start.y + TILE_SIZE, SIGN_WIDTH);
}
