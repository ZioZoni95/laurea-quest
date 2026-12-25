// Preavviso degli attacchi dei boss: uguale per tutti nella forma, così si impara una volta sola.
//
// `boss.phase` sale da 0 a 1 durante la preparazione. Dove l'attacco ha un bersaglio o una
// direzione già decisi, il terreno li mostra: chi gioca sa da che parte spostarsi.

import { centreOf, drawExclamationBubble, drawGlow } from './view.js';

const GLOW = 'rgba(255, 60, 50, 0.9)';
const BUBBLE = { paper: '#ff5a4a', ink: '#ffffff', scale: 1.7 };
const SLOW_BLINK = 14;
const FAST_BLINK = 38;
const CHARGE_ARROWS = 6;

// Solo gli schemi in cui il punto colpito è già noto mentre il boss prende la mira.
const TARGET_MARKERS = {
  flyer: (ctx, boss) => drawTargetZone(ctx, boss.targetX + boss.w / 2, boss.w, boss),
  thrower: (ctx, boss) => drawTargetZone(ctx, boss.targetX, 64, boss),
  charger: drawChargeArrows,
};

/** Parte sotto la figura: segni sul terreno, alone e cerchio che si stringe. */
export function drawWarningBehind(ctx, boss) {
  TARGET_MARKERS[boss.pattern]?.(ctx, boss);
  const { x, y } = centreOf(boss);
  drawGlow(ctx, x, y, 150, GLOW, 0.4 + boss.phase * 0.6);
  drawClosingRing(ctx, x, y, boss.phase);
}

export function drawWarningAbove(ctx, boss, time) {
  const hop = Math.abs(Math.sin(time * 12)) * 8;
  drawExclamationBubble(ctx, boss.x + boss.w / 2, boss.y - 30 - hop, BUBBLE);
}

/** Vero nei fotogrammi in cui la figura va tinta di rosso: sempre più spesso man mano che l'attacco si avvicina. */
export function isWarningTintOn(boss, time) {
  return Math.sin(time * (boss.phase < 0.6 ? SLOW_BLINK : FAST_BLINK)) > 0;
}

/** Quando il cerchio tocca il boss, l'attacco parte. */
function drawClosingRing(ctx, x, y, phase) {
  ctx.save();
  ctx.globalAlpha = 0.35 + phase * 0.65;
  for (const [colour, width] of [['#1a1730', 9], ['#ff4a3c', 5]]) {
    ctx.strokeStyle = colour;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.arc(x, y, 160 - phase * 85, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawTargetZone(ctx, centreX, width, boss) {
  const groundY = boss.floorY + boss.h;
  ctx.save();
  ctx.globalAlpha = 0.45 + boss.phase * 0.5;
  ctx.fillStyle = '#ff4a3c';
  ctx.beginPath();
  ctx.ellipse(centreX, groundY - 3, width / 2, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff0b0';
  ctx.beginPath();
  ctx.ellipse(centreX, groundY - 3, (width / 2) * (1 - boss.phase), 10 * (1 - boss.phase), 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Frecce a terra che si accendono una dopo l'altra nella direzione della carica. */
function drawChargeArrows(ctx, boss) {
  const groundY = boss.floorY + boss.h - 16;
  const front = boss.x + boss.w / 2 + boss.facing * (boss.w / 2 + 34);
  const litCount = Math.ceil(boss.phase * CHARGE_ARROWS);
  for (let index = 0; index < CHARGE_ARROWS; index += 1) {
    const x = front + boss.facing * index * 38;
    if (x < boss.minX || x > boss.maxX + boss.w) continue;
    drawChevron(ctx, x, groundY, boss.facing, index < litCount ? '#ff4a3c' : 'rgba(255, 200, 170, 0.45)');
  }
}

function drawChevron(ctx, x, y, direction, colour) {
  ctx.lineJoin = 'miter';
  for (const [stroke, width] of [['#1a1730', 13], [colour, 7]]) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x - direction * 8, y - 12);
    ctx.lineTo(x + direction * 6, y);
    ctx.lineTo(x - direction * 8, y + 12);
    ctx.stroke();
  }
}
