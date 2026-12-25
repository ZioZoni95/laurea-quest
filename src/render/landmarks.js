// Checkpoint e traguardo.

import { TILE_SIZE } from '../data/constants.js';
import { getSprite } from './spriteLookup.js';
import { drawGlow, drawPlank, drawStanding, isInView } from './view.js';

const GOAL_WIDTH = 118;
const FLAG_POLE_HEIGHT = 92;
const FLAG_COLOURS = { waiting: ['#8d93ad', '#c5cadd'], active: ['#2fae4e', '#ffd84a'] };

export function drawCheckpoint(ctx, world) {
  const { checkpoint, time } = world;
  if (!checkpoint || !isInView(world.camera.x, checkpoint.x, TILE_SIZE)) return;
  const poleX = checkpoint.x + TILE_SIZE / 2 - 8;
  const groundY = checkpoint.y + TILE_SIZE;
  const topY = groundY - FLAG_POLE_HEIGHT;
  if (checkpoint.active) drawGlow(ctx, poleX + 20, topY + 16, 56, 'rgba(140, 255, 150, 0.8)', 0.5);

  ctx.fillStyle = '#1a1730';
  ctx.fillRect(poleX - 3, topY - 2, 8, FLAG_POLE_HEIGHT + 2);
  ctx.fillRect(poleX - 9, groundY - 8, 20, 8);
  ctx.fillStyle = '#d9dcef';
  ctx.fillRect(poleX - 1, topY, 4, FLAG_POLE_HEIGHT - 6);
  ctx.fillStyle = checkpoint.active ? '#ffd84a' : '#8d93ad';
  ctx.fillRect(poleX - 4, topY - 8, 10, 8);
  drawPennant(ctx, poleX + 5, checkpoint.active ? topY + 2 : topY + 34, checkpoint.active, time);
}

/** Bandierina a colonne: ferma e a mezz'asta in attesa, alta e sventolante se attiva. */
function drawPennant(ctx, x, y, isActive, time) {
  const [edge, fill] = isActive ? FLAG_COLOURS.active : FLAG_COLOURS.waiting;
  const columns = 10;
  for (let column = 0; column < columns; column += 1) {
    const wave = isActive ? Math.round(Math.sin(time * 7 - column * 0.7) * (column / 3)) : Math.round(column * 0.8);
    const height = 28 - column * 2;
    const top = y + column + wave;
    ctx.fillStyle = '#1a1730';
    ctx.fillRect(x + column * 4, top - 2, 4, height + 4);
    ctx.fillStyle = edge;
    ctx.fillRect(x + column * 4, top, 4, height);
    ctx.fillStyle = fill;
    ctx.fillRect(x + column * 4, top + 6, 4, Math.max(0, height - 12));
  }
}

/** Nel villaggio le porte sono due e portano alla mappa; altrove c'è un solo traguardo. */
export function drawGoals(ctx, sprites, world) {
  if (world.exits.length > 0) {
    for (const exit of world.exits) {
      drawGoal(ctx, sprites, world, exit);
      drawPlank(ctx, exit.x + exit.w / 2, exit.y + exit.h - 36, 'Mappa'); // copre la scritta "Traguardo"
    }
  } else if (world.goal.active) { // nelle tappe boss compare solo a boss sconfitto
    drawGoal(ctx, sprites, world, world.goal);
  }
}

function drawGoal(ctx, sprites, world, goal) {
  const { time } = world;
  if (!isInView(world.camera.x, goal.x - GOAL_WIDTH / 2, goal.w + GOAL_WIDTH)) return;
  const x = goal.x + goal.w / 2;
  const y = goal.y + goal.h;
  drawGlow(ctx, x, y - 55, 100, 'rgba(255, 220, 110, 0.8)', 0.5 + Math.sin(time * 3) * 0.15);
  drawStanding(ctx, getSprite(sprites, 'goal'), x, y + 1, GOAL_WIDTH);
}
