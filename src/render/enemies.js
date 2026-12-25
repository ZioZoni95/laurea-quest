// Nemici e ostacoli fissi. Ogni nemico ha un solo sprite: la vita gliela danno dondolii,
// battiti d'ali e schiacciamenti scelti in base al comportamento.

import { getSprite, silhouette } from './spriteLookup.js';
import { centreOf, drawCentred, drawExclamationBubble, drawGlow, drawStanding, isInView } from './view.js';

const MAX_SCALE = 0.68;
const ICE_MARGIN = 6;
const HEAD_ROOM = 22; // quanto la figura può superare in altezza la hitbox
const BOOKS_WIDTH = 54;
const THAW_WARNING_SECONDS = 1.5;
const WARNING_BUBBLE = { paper: '#ffe37a', ink: '#c02828' };

// Aloni dei tipi che altrimenti sparirebbero sul loro sfondo.
const GLOWS = {
  bat: 'rgba(255, 120, 150, 0.8)',
  caveBat: 'rgba(255, 150, 110, 0.8)',
  drone: 'rgba(255, 90, 190, 0.8)',
  ghost: 'rgba(190, 230, 255, 0.7)',
  jellyfish: 'rgba(255, 150, 240, 0.7)',
  fireBird: 'rgba(255, 200, 90, 0.8)',
  saucer: 'rgba(120, 255, 220, 0.7)',
  urchin: 'rgba(200, 140, 255, 0.8)',
  spikeBot: 'rgba(255, 90, 190, 0.7)',
};

const ANIMATIONS = {
  walker: drawWalker,
  armored: drawWalker,
  flyer: drawFlyer,
  jumper: drawJumper,
  shooter: drawShooter,
};

export function drawEnemies(ctx, sprites, world) {
  for (const enemy of world.enemies) {
    if (!enemy.alive || !isInView(world.camera.x, enemy.x, enemy.w)) continue;
    const image = getSprite(sprites, enemy.type);
    if (enemy.frozenLeft > 0) {
      drawFrozen(ctx, image, enemy, world.time);
      continue;
    }
    const { x, y } = centreOf(enemy);
    if (enemy.type in GLOWS) drawGlow(ctx, x, y, 48, GLOWS[enemy.type], 0.35);
    ANIMATIONS[enemy.behavior](ctx, image, enemy, world.time);
  }
}

/**
 * Nemico congelato: fermo e azzurro dentro un cubetto. Il bordo alto del ghiaccio coincide con
 * quello della hitbox, perché ci si può salire. Prima di sciogliersi trema.
 */
function drawFrozen(ctx, image, enemy, time) {
  const isThawing = enemy.frozenLeft < THAW_WARNING_SECONDS;
  const shake = isThawing ? Math.sin(time * 60) * 2 : 0;
  const x = enemy.x - ICE_MARGIN + shake;
  const width = enemy.w + ICE_MARGIN * 2;
  const figureWidth = Math.min(widthFor(image, enemy), (enemy.h * image.width) / image.height);
  const figure = [enemy.x + enemy.w / 2 + shake, enemy.y + enemy.h, figureWidth, { mirrored: enemy.facing < 0 }];
  drawStanding(ctx, image, ...figure);
  ctx.save();
  ctx.globalAlpha = 0.35;
  drawStanding(ctx, silhouette(image, '#58b8ff'), ...figure);
  ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(150, 220, 255, 0.24)';
  ctx.fillRect(x, enemy.y, width, enemy.h);
  ctx.strokeStyle = isThawing && Math.sin(time * 24) > 0 ? '#ffffff' : '#3c88d0';
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 1.5, enemy.y + 1.5, width - 3, enemy.h - 3);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.fillRect(x + 3, enemy.y + 3, width - 6, 4);
  ctx.fillRect(x + 8, enemy.y + 12, 4, 14);
  ctx.fillRect(x + 15, enemy.y + 12, 3, 7);
  ctx.restore();
}

/** `phase` cresce da 0 a 1 poco prima che il nemico salti o spari. */
function isWarning(enemy) {
  return enemy.phase > 0;
}

function widthFor(image, enemy) {
  return image.width * Math.min(MAX_SCALE, (enemy.h + HEAD_ROOM) / image.height);
}

function drawOnGround(ctx, image, enemy, options) {
  drawStanding(ctx, image, enemy.x + enemy.w / 2, enemy.y + enemy.h + 1, widthFor(image, enemy), {
    mirrored: enemy.facing < 0,
    ...options,
  });
}

function drawWalker(ctx, image, enemy, time) {
  drawOnGround(ctx, image, enemy, { tilt: Math.sin(time * 11 + enemy.id) * 0.05 });
}

/** Le ali "battono" stringendo e allargando la figura. */
function drawFlyer(ctx, image, enemy, time) {
  const flap = Math.sin(time * 14 + enemy.id * 2);
  const { x, y } = centreOf(enemy);
  drawCentred(ctx, image, x, y + flap * 2, widthFor(image, enemy), {
    mirrored: enemy.facing < 0,
    tilt: Math.sin(time * 2.4 + enemy.id) * 0.08,
    stretch: 1 + flap * 0.07,
  });
}

/** Si schiaccia prima di saltare e si allunga in volo. */
function drawJumper(ctx, image, enemy, time) {
  const isInAir = Math.abs(enemy.vy) > 1;
  let squash = 1 + Math.sin(time * 4 + enemy.id) * 0.03;
  if (isInAir) squash = 0.9;
  else if (isWarning(enemy)) squash = 1.2 + Math.sin(time * 40) * 0.03;
  drawOnGround(ctx, image, enemy, { squash });
}

/** Si gonfia e trema prima di sparare, con un avviso sopra la testa. */
function drawShooter(ctx, image, enemy, time) {
  const squash = isWarning(enemy) ? 0.93 + Math.sin(time * 45) * 0.05 : 1 + Math.sin(time * 3 + enemy.id) * 0.025;
  drawOnGround(ctx, image, enemy, { squash });
  if (isWarning(enemy)) drawExclamationBubble(ctx, enemy.x + enemy.w / 2, enemy.y - HEAD_ROOM - 4, WARNING_BUBBLE);
}

export function drawHazards(ctx, sprites, world) {
  for (const hazard of world.hazards) {
    if (!isInView(world.camera.x, hazard.x, hazard.w)) continue;
    drawStanding(ctx, getSprite(sprites, 'books'), hazard.x + hazard.w / 2, hazard.y + hazard.h + 1, BOOKS_WIDTH);
  }
}
