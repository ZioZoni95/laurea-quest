// Eroe: pose, scie dei poteri, scudo e barra per rimettere a posto i blocchi.
//
// La figura è più grande della hitbox ed è sempre appoggiata al suo fondo.

import { HERO } from '../data/constants.js';
import { getSprite, silhouette } from './spriteLookup.js';
import { drawGlow, drawStanding } from './view.js';

const HERO_IDLE_HEIGHT = 84;
const RUN_FRAME_SECONDS = 0.11;
const BLINK_SECONDS = 0.09;
const SHIELD_RADIUS = 56;
const TRAIL_COLOURS = { dash: '#7fe8ff', slam: '#ffd84a' };
const TRAIL_STEPS = 4;
const RESET_BAR = { width: 60, height: 8 };

export function drawHero(ctx, sprites, world, run) {
  const { player } = world;
  if (world.status === 'gameOver') return;
  // Durante l'abbraccio l'eroe è protetto, ma non lampeggia: la scena si deve vedere.
  const isBlinkedOff = !world.friend && player.invulnerable > 0 && Math.floor(player.invulnerable / BLINK_SECONDS) % 2 === 1;
  if (player.cannonTimeLeft > 0) return; // è dentro al cannone
  if (player.shield) drawShield(ctx, player, world.time);
  if (isBlinkedOff) return;

  const image = getSprite(sprites, `hero-${run.heroId}-${heroFrame(player)}`);
  const centreX = player.x + player.w / 2;
  const bottomY = player.y + player.h - runBounce(player);
  const width = image.width * heroHeightScale(sprites, run.heroId);
  const options = { mirrored: isMirrored(player), tilt: bodyTilt(world), squash: player.isSlamming ? 0.9 : 1 };
  drawPowerTrail(ctx, image, player, centreX, bottomY, width, options);
  drawStanding(ctx, image, centreX, bottomY, width, options);
  if (world.resetProgress > 0) drawResetBar(ctx, player, world.resetProgress);
}

/** Le pose hanno altezze diverse: la scala comune si ricava da quella in piedi. */
export function heroHeightScale(sprites, heroId) {
  return HERO_IDLE_HEIGHT / getSprite(sprites, `hero-${heroId}-idle`).height;
}

/** Aggrappato a un muro guarda dalla parte opposta, quella in cui salterà. */
function isMirrored({ wallSide, facing }) {
  return wallSide ? wallSide > 0 : facing < 0;
}

function bodyTilt(world) {
  const { player } = world;
  if (player.isCannonFlight) return Math.atan2(player.vy, Math.abs(player.vx)) * 0.6 * Math.sign(player.vx || 1);
  if (player.dashTime > 0) return player.facing * 0.28;
  if (player.wallSide) return player.wallSide * -0.12;
  return world.level.water ? swimmingTilt(world) : 0;
}

/** Sagome colorate dietro all'eroe: di lato per lo scatto, sopra per lo schianto. */
function drawPowerTrail(ctx, image, player, centreX, bottomY, width, options) {
  const isDashing = player.dashTime > 0;
  if (!isDashing && !player.isSlamming) return;
  const colour = isDashing ? TRAIL_COLOURS.dash : TRAIL_COLOURS.slam;
  const stepX = isDashing ? -player.facing * 24 : 0;
  const stepY = isDashing ? 0 : -22;
  ctx.save();
  for (let step = TRAIL_STEPS; step > 0; step -= 1) {
    ctx.globalAlpha = 0.85 * (1 - step / (TRAIL_STEPS + 1));
    drawStanding(ctx, silhouette(image, colour), centreX + stepX * step, bottomY + stepY * step, width, options);
  }
  ctx.restore();
}

function heroFrame(player) {
  if (player.pose !== 'run') return player.pose;
  return Math.floor(player.animTime / RUN_FRAME_SECONDS) % 2 === 0 ? 'run1' : 'run2';
}

function runBounce(player) {
  if (player.pose !== 'run') return 0;
  return Math.abs(Math.sin((player.animTime / RUN_FRAME_SECONDS) * (Math.PI / 2))) * 3;
}

/** In acqua, staccato dal fondo, l'eroe si inclina in avanti e dondola. */
function swimmingTilt({ player, time }) {
  if (player.onGround) return 0;
  const lean = Math.min(1, Math.abs(player.vx) / HERO.maxSpeed) * 0.35;
  return player.facing * lean + Math.sin(time * 3) * 0.06;
}

/** Quanto manca al ritorno dei blocchi, mentre si tiene premuto Giù. */
function drawResetBar(ctx, player, progress) {
  const x = Math.round(player.x + player.w / 2 - RESET_BAR.width / 2);
  const y = Math.round(player.y - 34);
  ctx.fillStyle = '#1a1730';
  ctx.fillRect(x - 3, y - 3, RESET_BAR.width + 6, RESET_BAR.height + 6);
  ctx.fillStyle = '#4a4670';
  ctx.fillRect(x, y, RESET_BAR.width, RESET_BAR.height);
  ctx.fillStyle = '#ffd84a';
  ctx.fillRect(x, y, RESET_BAR.width * progress, RESET_BAR.height);
}

function drawShield(ctx, player, time) {
  const x = player.x + player.w / 2;
  const y = player.y + player.h / 2;
  const radius = SHIELD_RADIUS + Math.sin(time * 4) * 2;
  drawGlow(ctx, x, y, radius * 1.3, 'rgba(90, 200, 255, 0.7)', 0.6);
  ctx.save();
  ctx.strokeStyle = 'rgba(190, 240, 255, 0.9)';
  ctx.lineWidth = 3;
  ctx.setLineDash([26, 8]);
  ctx.lineDashOffset = -time * 40;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}
