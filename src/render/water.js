// Acqua: tinta, riflessi in movimento e bollicine dell'eroe.

import { VIEW_HEIGHT, VIEW_WIDTH } from '../data/constants.js';

const TINT = 'rgba(16, 96, 180, 0.17)';
const RAY_COLOUR = 'rgba(190, 245, 255, 0.05)';
const RAY_COUNT = 4;

/** Disegnata sopra al mondo: tutto risulta immerso, senza perdere contrasto. */
export function drawWaterOverlay(ctx, world) {
  ctx.fillStyle = TINT;
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.fillStyle = RAY_COLOUR;
  for (let index = 0; index < RAY_COUNT; index += 1) {
    const spacing = VIEW_WIDTH / RAY_COUNT + 80;
    const travel = VIEW_WIDTH + 320;
    const drift = index * spacing - world.camera.x * 0.3 + Math.sin(world.time * 0.5 + index) * 40;
    const x = (((drift % travel) + travel) % travel) - 60;
    const width = 60 + Math.sin(world.time * 0.7 + index * 2) * 24;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + width, 0);
    ctx.lineTo(x + width - 150, VIEW_HEIGHT);
    ctx.lineTo(x - 150, VIEW_HEIGHT);
    ctx.fill();
  }
}
