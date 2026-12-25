// Nastri trasportatori: la gomma scorre alla stessa velocità con cui il nastro sposta chi ci sta sopra.

import { CONVEYOR, TILE_SIZE } from '../data/constants.js';
import { getSprite } from './spriteLookup.js';

const BELT_HEIGHT = 14; // parte alta dello sprite, quella con le frecce

/** direction: -1 verso sinistra, 1 verso destra. Lo sprite ha le frecce a destra: a sinistra si specchia. */
export function drawConveyor(ctx, sprites, x, y, direction, time) {
  const image = getSprite(sprites, 'conveyor');
  const beltHeight = (BELT_HEIGHT * image.height) / TILE_SIZE;
  const scroll = Math.round(time * CONVEYOR.speed) % TILE_SIZE;
  const sourceSplit = image.width - (scroll * image.width) / TILE_SIZE;
  ctx.save();
  ctx.translate(direction < 0 ? x + TILE_SIZE : x, y);
  ctx.scale(direction, 1);
  ctx.drawImage(image, 0, 0, TILE_SIZE, TILE_SIZE);
  // La parte uscita a destra rientra da sinistra: due ritagli coprono sempre l'intera gomma.
  if (scroll > 0) {
    ctx.drawImage(image, sourceSplit, 0, image.width - sourceSplit, beltHeight, 0, 0, scroll, BELT_HEIGHT);
  }
  ctx.drawImage(image, 0, 0, sourceSplit, beltHeight, scroll, 0, TILE_SIZE - scroll, BELT_HEIGHT);
  ctx.restore();
}
