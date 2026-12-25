// Boss: pose, lampeggio quando è colpito e scia durante l'attacco. Il preavviso è in bossWarning.js.

import { drawWarningAbove, drawWarningBehind, isWarningTintOn } from './bossWarning.js';
import { getSprite, silhouette } from './spriteLookup.js';
import { centreOf, drawGlow, drawStanding } from './view.js';

const BOSS_SCALE = 0.5;
// Scostamento in pixel verso il davanti, per le figure il cui corpo non è al centro dell'immagine:
// senza, il corpo non coinciderebbe con l'area che si può colpire.
const BODY_OFFSETS = { talpa: 14, drago: 23 };
const FLASH_SECONDS = 0.08;
const CALM_GLOW = 'rgba(255, 235, 200, 0.6)';
const ATTACK_GLOW = 'rgba(255, 60, 50, 0.9)';
const TRAIL_MIN_SPEED = 100;

export function drawBoss(ctx, sprites, world) {
  const { boss, time } = world;
  if (!boss || !boss.alive) return;
  // Il boss che si teletrasporta svanisce (fade da 0 a 1), ma resta sempre un'ombra a seguirlo.
  drawShadow(ctx, boss);
  ctx.save();
  ctx.globalAlpha = 1 - (boss.fade ?? 0) * 0.92;
  drawFigure(ctx, sprites, boss, time);
  ctx.restore();
}

function drawFigure(ctx, sprites, boss, time) {
  const isWarning = boss.phase > 0; // sale da 0 a 1 mentre prepara l'attacco
  const isAttacking = boss.pose === 'attack' && !isWarning;
  const { x, y } = centreOf(boss);
  const figureX = figureCentreX(boss);
  if (isWarning) drawWarningBehind(ctx, boss);
  else drawGlow(ctx, x, y, 120, isAttacking ? ATTACK_GLOW : CALM_GLOW, isAttacking ? 0.8 : 0.3);

  const image = getSprite(sprites, `boss-${boss.id}-${boss.pose === 'attack' ? 'attack' : 'idle'}`);
  const width = image.width * BOSS_SCALE;
  const bottomY = boss.y + boss.h + 1;
  const options = { mirrored: boss.facing < 0, squash: squashFor(boss, isWarning, time) };
  if (isAttacking) drawAttackTrail(ctx, image, boss, width, options);

  const isFlashing = boss.invulnerable > 0 && Math.floor(boss.invulnerable / FLASH_SECONDS) % 2 === 1;
  const shake = isWarning ? Math.sin(time * 60) * (2 + boss.phase * 5) : 0;
  drawStanding(ctx, isFlashing ? silhouette(image, '#ffffff') : image, figureX + shake, bottomY, width, options);
  if (!isWarning) return;
  if (isWarningTintOn(boss, time)) {
    ctx.save();
    ctx.globalAlpha *= 0.5;
    drawStanding(ctx, silhouette(image, '#ff2a20'), figureX + shake, bottomY, width, options);
    ctx.restore();
  }
  drawWarningAbove(ctx, boss, time);
}

function figureCentreX(boss) {
  return boss.x + boss.w / 2 + boss.facing * (BODY_OFFSETS[boss.id] ?? 0);
}

/** Sagome rosse lungo la traiettoria: chi carica o si tuffa sembra davvero veloce. */
function drawAttackTrail(ctx, image, boss, width, options) {
  if (Math.hypot(boss.vx, boss.vy) < TRAIL_MIN_SPEED) return;
  ctx.save();
  for (let step = 3; step > 0; step -= 1) {
    const secondsAgo = step * 0.05;
    ctx.globalAlpha = 0.6 - step * 0.13;
    drawStanding(
      ctx, silhouette(image, '#ff5a3c'),
      figureCentreX(boss) - boss.vx * secondsAgo, boss.y + boss.h + 1 - boss.vy * secondsAgo, width, options,
    );
  }
  ctx.restore();
}

function squashFor(boss, isWarning, time) {
  if (boss.pose === 'hurt') return 1.14 + Math.sin(time * 40) * 0.05;
  if (isWarning) return 1.08;
  return 1 + Math.sin(time * 3.2) * 0.025;
}

/** Ombra a terra: mostra dove cadrà il boss che vola o salta. */
function drawShadow(ctx, boss) {
  const height = boss.floorY - boss.y;
  if (!(height > 4)) return;
  const width = boss.w * Math.max(0.45, 1 - height / 500);
  ctx.fillStyle = 'rgba(8, 6, 24, 0.45)';
  ctx.beginPath();
  ctx.ellipse(boss.x + boss.w / 2, boss.floorY + boss.h - 2, width / 2, 7, 0, 0, Math.PI * 2);
  ctx.fill();
}
