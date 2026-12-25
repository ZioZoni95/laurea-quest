// Lava animata: superficie ondulata, macchie luminose e riverbero.

import { LEVEL_ROWS, TILE_SIZE, VIEW_HEIGHT, VIEW_WIDTH } from '../data/constants.js';
import { tileAt } from '../core/world.js';

// Alcuni mondi hanno il proprio liquido mortale, ma sempre brillante: è un segnale di pericolo.
const LAVA = { glow: '#ff7a2a', crest: '#fff0a0', surface: '#ffb030', body: '#f0601c', depth: '#a82a1c' };
const LIQUIDS = {
  tubi: { glow: '#a0ff50', crest: '#f0ffb0', surface: '#b4f040', body: '#5cc02c', depth: '#1f7030' },
  ciber: { glow: '#ff50c0', crest: '#ffe0f8', surface: '#ff70d0', body: '#c82ca0', depth: '#641878' },
};
const COLUMN_WIDTH = 6;
const COLUMNS = TILE_SIZE / COLUMN_WIDTH;

export function drawLava(ctx, world) {
  const colours = LIQUIDS[world.level.theme] ?? LAVA;
  const firstCol = Math.floor(world.camera.x / TILE_SIZE);
  const lastCol = Math.floor((world.camera.x + VIEW_WIDTH) / TILE_SIZE);
  for (let col = firstCol; col <= lastCol; col += 1) {
    for (let row = 0; row < LEVEL_ROWS; row += 1) {
      if (tileAt(world, col, row) === 'V') drawLavaTile(ctx, world, col, row, colours);
    }
  }
}

function drawLavaTile(ctx, world, col, row, colours) {
  const x = col * TILE_SIZE;
  const y = row * TILE_SIZE;
  // Sotto la mappa restano pochi pixel di vista, da riempire con l'ultima riga.
  const bottom = row === LEVEL_ROWS - 1 ? VIEW_HEIGHT : y + TILE_SIZE;
  const isSurface = tileAt(world, col, row - 1) !== 'V';
  if (isSurface) {
    drawSurface(ctx, x, y, bottom, world.time, colours);
  } else {
    ctx.fillStyle = colours.depth;
    ctx.fillRect(x, y, TILE_SIZE, bottom - y);
  }
  drawBlobs(ctx, x, y, world.time, colours);
}

function drawSurface(ctx, x, y, bottom, time, colours) {
  ctx.save();
  ctx.fillStyle = colours.glow;
  ctx.globalAlpha = 0.3 + Math.sin(time * 2) * 0.08;
  ctx.fillRect(x, y - 6, TILE_SIZE, 20);
  ctx.restore();
  for (let column = 0; column < COLUMNS; column += 1) {
    const left = x + column * COLUMN_WIDTH;
    const wave = Math.sin(left * 0.045 + time * 2.4) * 3 + Math.sin(left * 0.11 - time * 1.7) * 2;
    const top = y + 8 + Math.round(wave);
    ctx.fillStyle = colours.depth;
    ctx.fillRect(left, top + 26, COLUMN_WIDTH, bottom - top - 26);
    ctx.fillStyle = colours.body;
    ctx.fillRect(left, top + 9, COLUMN_WIDTH, 17);
    ctx.fillStyle = colours.surface;
    ctx.fillRect(left, top + 3, COLUMN_WIDTH, 6);
    ctx.fillStyle = colours.crest;
    ctx.fillRect(left, top, COLUMN_WIDTH, 3);
  }
}

/** Bolle calde che salgono e svaniscono; posizione e ritmo dipendono solo dalla casella. */
function drawBlobs(ctx, x, y, time, colours) {
  ctx.fillStyle = colours.surface;
  for (let index = 0; index < 2; index += 1) {
    const seed = x * 0.37 + y * 0.11 + index * 2.6;
    const cycle = (time * 0.35 + Math.abs(Math.sin(seed))) % 1;
    const size = Math.round(Math.sin(cycle * Math.PI) * 7);
    if (size <= 1) continue;
    const left = x + ((Math.sin(seed * 3.1) + 1) / 2) * (TILE_SIZE - 14);
    ctx.fillRect(left, y + 40 - cycle * 18, size + 5, Math.ceil(size / 2));
  }
}
