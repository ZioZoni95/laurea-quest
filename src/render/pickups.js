// Oggetti da raccogliere, compresi i pezzi delle missioni.

import { getSprite, opaqueBox } from './spriteLookup.js';
import { centreOf, drawGlow, isInView } from './view.js';

const PICKUP_LOOKS = {
  coin: { height: 34, spins: true },
  flower: { height: 40 },
  heart: { height: 32, glow: 'rgba(255, 90, 90, 0.7)' },
  glass: { height: 44, glow: 'rgba(255, 210, 90, 0.8)' },
  key: { height: 42, glow: 'rgba(255, 224, 100, 0.9)' },
};
const PIECE_SIZE = 46;
const PIECE_GLOW = 'rgba(255, 240, 150, 0.9)';
const GHOST_ALPHA = 0.38;

export function drawPickups(ctx, sprites, world) {
  for (const pickup of world.pickups) {
    if (pickup.taken || !isInView(world.camera.x, pickup.x, pickup.w)) continue;
    if (pickup.type === 'piece') drawPiece(ctx, sprites, pickup, world.time);
    else drawPickup(ctx, sprites, pickup, world.time);
  }
}

function floatingCentre(pickup, time) {
  const { x, y } = centreOf(pickup);
  return { x, y: y + Math.sin(time * 3 + pickup.x * 0.02) * 4 };
}

function drawPickup(ctx, sprites, pickup, time) {
  const look = PICKUP_LOOKS[pickup.type];
  const image = getSprite(sprites, pickup.type);
  const { x, y } = floatingCentre(pickup, time);
  if (look.glow) drawGlow(ctx, x, y, 36, look.glow, 0.45 + Math.sin(time * 4) * 0.12);

  const spin = look.spins ? 0.72 + 0.28 * Math.cos(time * 4 + pickup.x * 0.03) : 1;
  const width = ((look.height * image.width) / image.height) * spin;
  ctx.drawImage(image, x - width / 2, y - look.height / 2, width, look.height);
}

/**
 * Lo sprite di un pezzo è grande quanto l'oggetto intero: qui se ne mostra solo la parte
 * disegnata, ingrandita. Un pezzo già preso in passato resta visibile, ma trasparente e spento.
 */
function drawPiece(ctx, sprites, pickup, time) {
  const image = getSprite(sprites, `piece-${pickup.pieceId}`);
  const box = opaqueBox(image);
  const scale = PIECE_SIZE / Math.max(box.w, box.h);
  const { x, y } = floatingCentre(pickup, time);
  const width = box.w * scale;
  const height = box.h * scale;

  if (!pickup.isGhost) drawGlow(ctx, x, y, 58, PIECE_GLOW, 0.6 + Math.sin(time * 3) * 0.15);
  ctx.save();
  if (pickup.isGhost) ctx.globalAlpha = GHOST_ALPHA;
  ctx.drawImage(image, box.x, box.y, box.w, box.h, x - width / 2, y - height / 2, width, height);
  ctx.restore();
  if (!pickup.isGhost) drawSparkles(ctx, x, y, time);
}

/** Tre scintille a croce che si accendono a turno attorno al pezzo. */
function drawSparkles(ctx, x, y, time) {
  ctx.fillStyle = '#fffbe0';
  for (let index = 0; index < 3; index += 1) {
    const size = Math.sin(time * 4 + index * 2.1) * 5;
    if (size <= 0) continue;
    const angle = index * 2.1 + time * 0.6;
    const sparkleX = Math.round(x + Math.cos(angle) * 29);
    const sparkleY = Math.round(y + Math.sin(angle) * 25);
    ctx.fillRect(sparkleX - size, sparkleY - 1, size * 2, 2);
    ctx.fillRect(sparkleX - 1, sparkleY - size, 2, size * 2);
  }
}
