// Collisioni fra rettangoli, con le caselle della mappa e con i corpi solidi mobili.
//
// I corpi solidi sono di due specie: blocchi, porte e muri sono pieni; piattaforme mobili, nuvole e
// arcobaleni, come le piattaforme "=", reggono solo chi arriva da sopra. Così una
// piattaforma in movimento non può mai schiacciare nessuno.

import { TILE_SIZE } from '../data/constants.js';

const SOLID_TILES = '#C1234<>';
const FIXED_TILES = `${SOLID_TILES}=V`;
const ONE_WAY_TILE = '=';
const LAVA_TILE = 'V';
const FULL_SOLID_TYPES = new Set(['block', 'slidingBlock', 'door', 'lock', 'toggleWall', 'fragile']);
// Evita che un corpo appoggiato esattamente a un bordo conti come sovrapposto.
const EDGE_MARGIN = 0.001;

/** Casella fissa della mappa ('#', 'C', '=', 'V', un nastro '<' '>' o un tubo '1'-'4'); tutto il resto risulta vuoto, '.'. */
export function tileAt(world, col, row) {
  const tile = world.level.rows[row]?.[col];
  return tile !== undefined && FIXED_TILES.includes(tile) ? tile : '.';
}

export function isSolidTile(tile) {
  return SOLID_TILES.includes(tile);
}

export function isSolidAt(world, x, y) {
  if (isSolidTile(tileAt(world, toTile(x), toTile(y)))) return true;
  return world.solids.some((solid) => (
    isFullSolid(solid) && x >= solid.x && x < solid.x + solid.w && y >= solid.y && y < solid.y + solid.h
  ));
}

/** Vero se nel punto si può camminare: terreno, cassa, piattaforma, tubo, nastro o blocco. */
export function isFloorAt(world, x, y) {
  return tileAt(world, toTile(x), toTile(y)) === ONE_WAY_TILE || isSolidAt(world, x, y);
}

export function isLavaAt(world, x, y) {
  return tileAt(world, toTile(x), toTile(y)) === LAVA_TILE;
}

function isFullSolid(solid) {
  return solid.active && FULL_SOLID_TYPES.has(solid.type);
}

export function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

/** Come overlaps, ma due corpi appena a contatto non contano come sovrapposti. */
export function penetrates(a, b) {
  return overlapsInX(a, b) && a.y < b.y + b.h - EDGE_MARGIN && a.y + a.h > b.y + EDGE_MARGIN;
}

function overlapsInX(a, b) {
  return a.x < b.x + b.w - EDGE_MARGIN && a.x + a.w > b.x + EDGE_MARGIN;
}

/** Vero se nel rettangolo non c'è nulla di pieno: caselle, blocchi o porte. */
export function isAreaFree(world, area) {
  const lastCol = toTile(area.x + area.w - EDGE_MARGIN);
  const lastRow = toTile(area.y + area.h - EDGE_MARGIN);
  for (let row = toTile(area.y + EDGE_MARGIN); row <= lastRow; row += 1) {
    for (let col = toTile(area.x + EDGE_MARGIN); col <= lastCol; col += 1) {
      if (isSolidTile(tileAt(world, col, row))) return false;
    }
  }
  return !world.solids.some((solid) => penetrates(area, solid) && isFullSolid(solid));
}

/** Corpo mobile su cui il corpo è appoggiato, oppure null. */
export function supportingSolid(world, body) {
  const bottom = body.y + body.h;
  const supports = (solid) => solid.active && Math.abs(solid.y - bottom) <= EDGE_MARGIN && overlapsInX(body, solid);
  return world.solids.find(supports) ?? null;
}

/** Sposta il corpo in orizzontale. Restituisce true se ha urtato un muro o il bordo del mondo. */
export function moveHorizontally(world, body, distance) {
  body.x += distance;

  const hitsWorldEdge = body.x < 0 || body.x + body.w > world.width;
  if (hitsWorldEdge) {
    body.x = Math.max(0, Math.min(body.x, world.width - body.w));
    return true;
  }
  if (distance === 0) return false;

  const movingRight = distance > 0;
  const hitsTile = stopAtTile(world, body, movingRight);
  return stopAtSolid(world, body, movingRight) || hitsTile;
}

function stopAtTile(world, body, movingRight) {
  const col = toTile(movingRight ? body.x + body.w - EDGE_MARGIN : body.x);
  const firstRow = toTile(body.y);
  const lastRow = toTile(body.y + body.h - EDGE_MARGIN);
  for (let row = firstRow; row <= lastRow; row += 1) {
    if (isSolidTile(tileAt(world, col, row))) {
      body.x = movingRight ? col * TILE_SIZE - body.w : (col + 1) * TILE_SIZE;
      return true;
    }
  }
  return false;
}

function stopAtSolid(world, body, movingRight) {
  let isStopped = false;
  for (const solid of world.solids) {
    if (!penetrates(body, solid) || !isFullSolid(solid)) continue;
    body.x = movingRight ? solid.x - body.w : solid.x + solid.w;
    isStopped = true;
  }
  return isStopped;
}

/** Sposta il corpo in verticale. Restituisce 'floor', 'ceiling' oppure null. */
export function moveVertically(world, body, distance) {
  const previousTop = body.y;
  body.y += distance;

  if (distance >= 0) {
    const floorY = Math.min(tileFloorY(world, body, previousTop + body.h), solidFloorY(world, body, previousTop + body.h));
    if (floorY === Infinity) return null;
    body.y = floorY - body.h;
    return 'floor';
  }
  const ceilingY = Math.max(tileCeilingY(world, body), solidCeilingY(world, body, previousTop));
  if (ceilingY === -Infinity) return null;
  body.y = ceilingY;
  return 'ceiling';
}

function tileFloorY(world, body, previousBottom) {
  const row = toTile(body.y + body.h - EDGE_MARGIN);
  const rowTop = row * TILE_SIZE;
  const lastCol = toTile(body.x + body.w - EDGE_MARGIN);
  for (let col = toTile(body.x); col <= lastCol; col += 1) {
    const tile = tileAt(world, col, row);
    // Una piattaforma ferma solo chi le arriva da sopra.
    const landsOnPlatform = tile === ONE_WAY_TILE && previousBottom <= rowTop + EDGE_MARGIN;
    if (isSolidTile(tile) || landsOnPlatform) return rowTop;
  }
  return Infinity;
}

function solidFloorY(world, body, previousBottom) {
  let floorY = Infinity;
  for (const solid of world.solids) {
    if (!solid.active || !overlapsInX(body, solid)) continue;
    const hasReached = body.y + body.h - EDGE_MARGIN >= solid.y;
    // Una piattaforma che sale può aver già superato i piedi: conta dov'era un passo fa.
    const cameFromAbove = previousBottom <= Math.max(solid.y, solid.previousY) + EDGE_MARGIN;
    if (hasReached && cameFromAbove && hasHeadroom(world, body, solid.y)) floorY = Math.min(floorY, solid.y);
  }
  return Math.min(floorY, frozenEnemyFloorY(world, body, previousBottom));
}

/** Un nemico congelato è un gradino: regge chi arriva da sopra, come una piattaforma. */
function frozenEnemyFloorY(world, body, previousBottom) {
  let floorY = Infinity;
  for (const enemy of world.enemies) {
    if (!enemy.alive || enemy.frozenLeft === 0 || enemy === body || !overlapsInX(body, enemy)) continue;
    const hasReached = body.y + body.h - EDGE_MARGIN >= enemy.y;
    const cameFromAbove = previousBottom <= enemy.y + EDGE_MARGIN;
    if (hasReached && cameFromAbove && hasHeadroom(world, body, enemy.y)) floorY = Math.min(floorY, enemy.y);
  }
  return floorY;
}

/** Chi è spinto in alto contro un soffitto attraversa la piattaforma, invece di finire nel muro. */
function hasHeadroom(world, body, floorY) {
  return isAreaFree(world, { x: body.x, y: floorY - body.h, w: body.w, h: body.h });
}

function tileCeilingY(world, body) {
  const row = toTile(body.y);
  const lastCol = toTile(body.x + body.w - EDGE_MARGIN);
  for (let col = toTile(body.x); col <= lastCol; col += 1) {
    if (isSolidTile(tileAt(world, col, row))) return (row + 1) * TILE_SIZE;
  }
  return -Infinity;
}

function solidCeilingY(world, body, previousTop) {
  let ceilingY = -Infinity;
  for (const solid of world.solids) {
    if (!overlapsInX(body, solid) || !isFullSolid(solid)) continue;
    const solidBottom = solid.y + solid.h;
    const cameFromBelow = previousTop >= solidBottom - EDGE_MARGIN;
    if (cameFromBelow && body.y < solidBottom) ceilingY = Math.max(ceilingY, solidBottom);
  }
  return ceilingY;
}

function toTile(position) {
  return Math.floor(position / TILE_SIZE);
}
