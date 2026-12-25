// Fiori lanciati dall'eroe e colpi di nemici e boss.

import { getSprite } from './spriteLookup.js';
import { centreOf, drawCentred, drawGlow, isInView } from './view.js';

const FLOWER_HEAD_SHARE = 0.6; // parte alta dello sprite: la corolla senza gambo
const ENEMY_SHOT_SCALE = 1.6; // la figura sborda dalla hitbox, così chi la sfiora si salva

const FLOWER_LOOKS = {
  plain: { trail: ['#ffd0e0', '#ff8fb8', '#ff6f9f'], steps: 6 },
  powered: { trail: ['#ffe37a', '#ff9df0', '#c88bff'], steps: 9, glow: 'rgba(255, 140, 240, 0.9)' },
  ice: { trail: ['#ffffff', '#a8e4ff', '#58b8ff'], steps: 9, glow: 'rgba(120, 210, 255, 0.9)' },
};

export function drawProjectiles(ctx, sprites, world) {
  for (const flower of world.projectiles) {
    if (isInView(world.camera.x, flower.x, flower.w)) drawProjectile(ctx, getSprite(sprites, 'flower'), flower, world.time);
  }
}

function drawProjectile(ctx, image, flower, time) {
  const x = flower.x + flower.w / 2;
  const y = flower.y + flower.h / 2;
  const look = lookOf(flower);
  drawTrail(ctx, flower, look, x, y);
  if (look.glow) drawGlow(ctx, x, y, flower.w, look.glow, 0.8);
  const size = flower.w * 1.2;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(time * 14 * Math.sign(flower.vx));
  ctx.drawImage(image, 0, 0, image.width, image.height * FLOWER_HEAD_SHARE, -size / 2, -size / 2, size, size);
  ctx.restore();
}

function lookOf(flower) {
  if (flower.isIce) return FLOWER_LOOKS.ice;
  return flower.powered ? FLOWER_LOOKS.powered : FLOWER_LOOKS.plain;
}

/** Scia di petali lungo la traiettoria appena percorsa. */
function drawTrail(ctx, flower, { trail, steps }, x, y) {
  ctx.save();
  for (let step = steps; step > 0; step -= 1) {
    const secondsAgo = step * 0.018;
    const size = (1 - step / (steps + 1)) * flower.w * 0.45;
    ctx.globalAlpha = 0.75 * (1 - step / (steps + 1));
    ctx.fillStyle = trail[step % trail.length];
    const wobble = Math.sin(step * 2.1) * 3;
    ctx.fillRect(x - flower.vx * secondsAgo - size / 2, y - flower.vy * secondsAgo + wobble - size / 2, size, size);
  }
  ctx.restore();
}

/** I colpi avversari hanno un alone rosso e pulsano: devono vedersi su ogni sfondo. */
export function drawEnemyShots(ctx, sprites, world) {
  const image = getSprite(sprites, 'shot');
  for (const shot of world.enemyShots ?? []) {
    if (!isInView(world.camera.x, shot.x, shot.w)) continue;
    const { x, y } = centreOf(shot);
    const pulse = 1 + Math.sin(world.time * 18) * 0.08;
    drawGlow(ctx, x, y, shot.w * 1.7, 'rgba(255, 70, 60, 0.9)', 0.75);
    drawCentred(ctx, image, x, y, shot.w * ENEMY_SHOT_SCALE * pulse, { mirrored: shot.vx < 0 });
  }
}
