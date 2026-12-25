// "Calma da esame": mentre il tempo rallenta, un velo freddo e un grande orologio quasi fermo.

import { VIEW_HEIGHT, VIEW_WIDTH } from '../data/constants.js';

const FADE_SECONDS = 0.35;
const CLOCK_RADIUS = 190;
const INK = 'rgba(225, 240, 255, 0.3)';

/** Va disegnato sopra lo sfondo e sotto al livello: chi gioca deve vedere bene tutto il resto. */
export function drawCalm(ctx, world) {
  const secondsLeft = world.slowTime;
  if (secondsLeft <= 0) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, secondsLeft / FADE_SECONDS);
  ctx.fillStyle = 'rgba(40, 60, 150, 0.42)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.translate(VIEW_WIDTH / 2, VIEW_HEIGHT / 2 - 30);
  drawClock(ctx, secondsLeft);
  ctx.restore();
}

function drawClock(ctx, secondsLeft) {
  ctx.strokeStyle = INK;
  ctx.fillStyle = INK;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(0, 0, CLOCK_RADIUS, 0, Math.PI * 2);
  ctx.stroke();
  for (let hour = 0; hour < 12; hour += 1) {
    ctx.save();
    ctx.rotate((hour * Math.PI) / 6);
    const length = hour % 3 === 0 ? 28 : 14;
    ctx.fillRect(-4, -CLOCK_RADIUS + 14, 8, length);
    ctx.restore();
  }
  // Le lancette girano all'indietro verso mezzogiorno: quando ci arrivano la calma è finita.
  drawHand(ctx, -secondsLeft * 0.35, 90, 12);
  drawHand(ctx, -secondsLeft * 1.6, 145, 7);
}

function drawHand(ctx, angle, length, width) {
  ctx.save();
  ctx.rotate(angle);
  ctx.fillRect(-width / 2, -length, width, length + 14);
  ctx.restore();
}
