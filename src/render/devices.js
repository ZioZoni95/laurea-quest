// Congegni: pulsanti, molle, laser, cannoni, leve e imbocchi dei tubi.

import { TILE_SIZE } from '../data/constants.js';
import { getSprite } from './spriteLookup.js';
import { drawArrow, drawGlow, drawStanding, isInView } from './view.js';

const BUTTON_WIDTH = 44;
const SPRING_WIDTH = 66; // più larga della hitbox: a grandezza naturale si notava poco
const CANNON_WIDTH = 70;
const LEVER_WIDTH = 48;
const EMITTER = { width: 32, height: 16 };
const LASER_GLOW = 'rgba(255, 50, 80, 0.9)';

const PAINTERS = { button: drawButton, spring: drawSpring, laser: drawLaser, pipe: drawPipe, cannon: drawCannon, lever: drawLever };

export function drawDevices(ctx, sprites, world) {
  for (const device of world.devices ?? []) {
    if (isInView(world.camera.x, device.x, device.w)) PAINTERS[device.type](ctx, sprites, device, world);
  }
}

function drawButton(ctx, sprites, button) {
  const x = button.x + button.w / 2;
  const bottom = button.y + button.h;
  if (button.active) drawGlow(ctx, x, bottom - 6, 40, 'rgba(120, 255, 140, 0.9)', 0.6);
  drawStanding(ctx, getSprite(sprites, button.active ? 'button-down' : 'button-up'), x, bottom + 1, BUTTON_WIDTH);
}

/** Appena scattata (`phase` parte da 1 e scende a 0) si allunga e oscilla fino a fermarsi. */
function drawSpring(ctx, sprites, spring, { time }) {
  const bounce = Math.cos((1 - spring.phase) * Math.PI * 3) * spring.phase;
  const x = spring.x + spring.w / 2;
  const bottom = spring.y + spring.h;
  drawGlow(ctx, x, bottom - 14, 52, 'rgba(255, 220, 90, 0.9)', 0.45 + Math.sin(time * 4) * 0.12);
  if (spring.phase === 0) drawBounceHints(ctx, x, bottom - 40, time);
  drawStanding(ctx, getSprite(sprites, 'spring'), x, bottom + 1, SPRING_WIDTH, { squash: 1 - bounce * 0.3 });
}

/** Due freccette che salgono: dicono "qui si salta" anche a chi non ha mai visto una molla. */
function drawBounceHints(ctx, x, y, time) {
  ctx.save();
  for (let index = 0; index < 2; index += 1) {
    const progress = (time * 0.9 + index / 2) % 1;
    ctx.globalAlpha = Math.sin(progress * Math.PI) * 0.9;
    drawArrow(ctx, x, y - progress * 26, -0.7);
  }
  ctx.restore();
}

/** Con l'eroe dentro (`active`) trema e si schiaccia, pronto a sparare. */
function drawCannon(ctx, sprites, cannon, { time }) {
  const x = cannon.x + cannon.w / 2;
  const bottom = cannon.y + cannon.h;
  const shake = cannon.active ? Math.sin(time * 70) * 3 : 0;
  if (cannon.active) drawGlow(ctx, x + 18, bottom - 46, 60, 'rgba(255, 170, 70, 0.9)', 0.8);
  drawStanding(ctx, getSprite(sprites, 'cannon'), x + shake, bottom + 1, CANNON_WIDTH, { squash: cannon.active ? 1.12 : 1 });
}

function drawLever(ctx, sprites, lever) {
  const x = lever.x + lever.w / 2;
  const bottom = lever.y + lever.h;
  drawGlow(ctx, x, bottom - 20, 44, lever.active ? 'rgba(255, 150, 100, 0.9)' : 'rgba(110, 200, 255, 0.9)', 0.5);
  drawStanding(ctx, getSprite(sprites, lever.active ? 'lever-right' : 'lever-left'), x, bottom + 1, LEVER_WIDTH);
}

/**
 * Il raggio copre tutta la casella; due laser in colonna formano un raggio unico, con gli
 * emettitori solo agli estremi. Spento si vede la traccia, che lampeggia poco prima di accendersi.
 */
function drawLaser(ctx, sprites, laser, { devices, time }) {
  const x = laser.x + laser.w / 2;
  if (laser.active) drawBeam(ctx, x, laser, time);
  else drawBeamTrace(ctx, x, laser, laser.phase > 0 && Math.sin(time * 40) > 0);

  const hasLaserAt = (y) => devices.some((other) => other.type === 'laser' && other.x === laser.x && other.y === y);
  const image = getSprite(sprites, 'laser');
  if (!hasLaserAt(laser.y - laser.h)) drawEmitter(ctx, image, x, laser.y, 0);
  if (!hasLaserAt(laser.y + laser.h)) drawEmitter(ctx, image, x, laser.y + laser.h - EMITTER.height, image.height / 2);
}

function drawBeam(ctx, x, laser, time) {
  drawGlow(ctx, x, laser.y + laser.h / 2, 46, LASER_GLOW, 0.75 + Math.sin(time * 30) * 0.15);
  ctx.fillStyle = '#ff3b5c';
  ctx.fillRect(x - 5, laser.y, 10, laser.h);
  ctx.fillStyle = '#ffd6de';
  ctx.fillRect(x - 2, laser.y, 4, laser.h);
}

function drawBeamTrace(ctx, x, laser, isBlinking) {
  ctx.fillStyle = isBlinking ? 'rgba(255, 120, 140, 0.95)' : 'rgba(255, 90, 110, 0.4)';
  for (let y = laser.y + 4; y < laser.y + laser.h; y += 16) ctx.fillRect(x - 1.5, y, 3, 8);
}

/** Lo sprite contiene l'emettitore del soffitto nella metà alta e quello del pavimento nella bassa. */
function drawEmitter(ctx, image, x, y, sourceY) {
  const { width, height } = EMITTER;
  ctx.drawImage(image, 0, sourceY, image.width, image.height / 2, x - width / 2, y, width, height);
}

/** Quando l'eroe è sopra un tubo, una freccia ricorda di premere Giù. */
function drawPipe(ctx, sprites, pipe, { player, time }) {
  ctx.drawImage(getSprite(sprites, 'pipe'), pipe.x, pipe.y, TILE_SIZE, TILE_SIZE);
  const heroX = player.x + player.w / 2;
  const isHeroOnTop = Math.abs(player.y + player.h - pipe.y) < 2 && heroX > pipe.x && heroX < pipe.x + pipe.w;
  if (isHeroOnTop) drawArrow(ctx, pipe.x + pipe.w / 2, player.y - 26 + Math.sin(time * 6) * 4, 1);
}
