// Caselle fisse del livello: terreno, piattaforme e casse. La lava è in lava.js, i tubi in devices.js.
//
// tiles-<tema> contiene 9 caselle affiancate: 3 di superficie, 3 di sottosuolo e
// le 3 di una piattaforma (sinistra, centro, destra).

import { TILE_SIZE, VIEW_HEIGHT, VIEW_WIDTH } from '../data/constants.js';
import { tileAt } from '../core/world.js';
import { drawConveyor } from './conveyors.js';
import { getSprite } from './spriteLookup.js';

const SURFACE = 0;
const SOIL = 3;
const PLATFORM = 6;
const VARIANTS = 3;
const EDGE_COLOUR = 'rgba(12, 8, 28, 0.6)';
const CLOUD_EDGE_COLOUR = 'rgba(84, 104, 184, 0.7)'; // un bordo quasi nero stonerebbe sulle nuvole
const EDGE_WIDTH = 3;
const PIT_TOP = 9 * TILE_SIZE; // il terreno di tutti i livelli occupa le ultime due righe
const PIT_COLOUR = '10, 8, 30';
const PIT_COLOURS = { nuvole: '22, 62, 150', abisso: '4, 18, 52', spazio: '4, 4, 18' };

export function drawTiles(ctx, sprites, world) {
  const tileset = getSprite(sprites, `tiles-${world.level.theme}`);
  const firstCol = Math.floor(world.camera.x / TILE_SIZE);
  const lastCol = Math.floor((world.camera.x + VIEW_WIDTH) / TILE_SIZE);
  const rowCount = world.level.rows.length;
  shadePits(ctx, world);
  ctx.save();
  // Senza interpolazione, altrimenti ai bordi affiora la casella vicina della striscia.
  ctx.imageSmoothingEnabled = false;
  for (let col = firstCol; col <= lastCol; col += 1) {
    for (let row = 0; row < rowCount; row += 1) {
      drawTile(ctx, sprites, tileset, world, col, row);
    }
    if (tileAt(world, col, rowCount - 1) === '#') fillBelowLevel(ctx, tileset, col, rowCount);
  }
  ctx.restore();
}

/**
 * I buchi si scuriscono verso il basso: devono sembrare vuoti in ogni tema, anche sulla neve.
 * Si scurisce tutta la fascia, perché dove c'è terreno le caselle la coprono subito dopo.
 */
function shadePits(ctx, world) {
  const colour = PIT_COLOURS[world.level.theme] ?? PIT_COLOUR;
  const shade = ctx.createLinearGradient(0, PIT_TOP, 0, VIEW_HEIGHT);
  shade.addColorStop(0, `rgba(${colour}, 0.15)`);
  shade.addColorStop(0.35, `rgba(${colour}, 0.75)`);
  shade.addColorStop(1, `rgba(${colour}, 0.96)`);
  ctx.fillStyle = shade;
  ctx.fillRect(world.camera.x, PIT_TOP, VIEW_WIDTH, VIEW_HEIGHT - PIT_TOP);
}

function drawTile(ctx, sprites, tileset, world, col, row) {
  switch (tileAt(world, col, row)) {
    case '#':
      drawGround(ctx, tileset, world, col, row);
      break;
    case '=':
      drawPlatform(ctx, tileset, world, col, row);
      break;
    case 'C':
      ctx.drawImage(getSprite(sprites, 'crate'), col * TILE_SIZE, row * TILE_SIZE, TILE_SIZE, TILE_SIZE);
      break;
    case '<':
      drawConveyor(ctx, sprites, col * TILE_SIZE, row * TILE_SIZE, -1, world.time);
      break;
    case '>':
      drawConveyor(ctx, sprites, col * TILE_SIZE, row * TILE_SIZE, 1, world.time);
      break;
    default:
  }
}

function drawGround(ctx, tileset, world, col, row) {
  // In cima allo schermo il terreno è un soffitto: niente erba. Nemmeno sotto a un nastro.
  const isSurface = row > 0 && !isGroundLike(tileAt(world, col, row - 1));
  copyTile(ctx, tileset, (isSurface ? SURFACE : SOIL) + (col % VARIANTS), col, row);

  ctx.fillStyle = world.level.theme === 'nuvole' ? CLOUD_EDGE_COLOUR : EDGE_COLOUR;
  const x = col * TILE_SIZE;
  const y = row * TILE_SIZE;
  if (!isGroundLike(tileAt(world, col - 1, row)) && col > 0) ctx.fillRect(x, y, EDGE_WIDTH, TILE_SIZE);
  if (!isGroundLike(tileAt(world, col + 1, row)) && col < world.level.rows[0].length - 1) {
    ctx.fillRect(x + TILE_SIZE - EDGE_WIDTH, y, EDGE_WIDTH, TILE_SIZE);
  }
  const isFloating = tileAt(world, col, row + 1) !== '#' && row < world.level.rows.length - 1;
  if (isFloating) ctx.fillRect(x, y + TILE_SIZE - EDGE_WIDTH, TILE_SIZE, EDGE_WIDTH);
}

/** I nastri sono incassati nel terreno: fra i due non c'è bordo. */
function isGroundLike(tile) {
  return tile === '#' || tile === '<' || tile === '>';
}

function drawPlatform(ctx, tileset, world, col, row) {
  const isFirst = tileAt(world, col - 1, row) !== '=';
  const isLast = tileAt(world, col + 1, row) !== '=';
  let part = 1;
  if (isFirst) part = 0;
  else if (isLast) part = 2;
  copyTile(ctx, tileset, PLATFORM + part, col, row);
}

function copyTile(ctx, tileset, index, col, row) {
  const size = tileset.height;
  // Mezzo pixel in più nasconde le fessure fra caselle quando la scala non è intera.
  const drawnSize = TILE_SIZE + 0.5;
  ctx.drawImage(tileset, index * size, 0, size, size, col * TILE_SIZE, row * TILE_SIZE, drawnSize, drawnSize);
}

/** La mappa è alta 528 px, la vista 540: si prolunga il sottosuolo fino al bordo. */
function fillBelowLevel(ctx, tileset, col, rowCount) {
  const y = rowCount * TILE_SIZE;
  const height = VIEW_HEIGHT - y;
  const size = tileset.height;
  const sourceX = (SOIL + (col % VARIANTS)) * size;
  const sourceHeight = (size * height) / TILE_SIZE;
  ctx.drawImage(tileset, sourceX, 0, size, sourceHeight, col * TILE_SIZE, y, TILE_SIZE + 0.5, height);
}
