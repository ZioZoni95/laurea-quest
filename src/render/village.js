// Villaggio: case di chi ha affidato una missione, oggetti riconsegnati e festa finale.
//
// Lo stato di ogni personaggio (`world.npcs[].state`) decide che cosa si vede: 'away' casa
// chiusa, 'waiting' personaggio in attesa, 'ready' "!" sopra la testa, 'done' casa illuminata.

import { QUESTS } from '../data/quests.js';
import { drawNpcFigure } from './npc.js';
import { getSprite, silhouette } from './spriteLookup.js';
import { drawArrow, drawExclamationBubble, drawGlow, drawPlank, drawStanding, isInView } from './view.js';

const HOUSE_VIEW_MARGIN = 200;
const HOUSE_OFFSET = -52; // la casa sta dietro e a sinistra: la porta resta libera dal personaggio
const OBJECT_OFFSET = 62;
const OBJECT_WIDTH = 50;
const READY_BUBBLE = { paper: '#ffd84a', ink: '#c02848', scale: 1.4 };
const LANTERN_COLOURS = ['#ff6c7c', '#ffd84a', '#5ad1ff', '#7be36b', '#c88bff'];

/** Vero quando tutte le missioni sono state consegnate. */
export function isVillageParty(world) {
  return world.npcs.length > 0 && world.npcs.every((npc) => npc.state === 'done');
}

/** Case e oggetti esposti: stanno dietro ai personaggi e all'eroe. */
export function drawVillageHouses(ctx, sprites, world) {
  if (isVillageParty(world)) drawLanterns(ctx, world);
  for (const npc of world.npcs) {
    if (!isInView(world.camera.x, npc.x, npc.w, HOUSE_VIEW_MARGIN)) continue;
    drawHouse(ctx, sprites, npc, world.time);
    if (npc.state === 'away') drawAwaySign(ctx, npc);
    if (npc.state === 'done') drawDeliveredObject(ctx, sprites, npc, world.time);
  }
}

export function drawVillageNpcs(ctx, sprites, world) {
  const isParty = isVillageParty(world);
  for (const npc of world.npcs) {
    if (!isInView(world.camera.x, npc.x, npc.w)) continue;
    // Una freccia ricorda di premere Giù per parlare, anche davanti a una casa chiusa.
    if (npc.isNear) drawArrow(ctx, world.player.x + world.player.w / 2, world.player.y - 34 + Math.sin(world.time * 6) * 4, 1);
    if (npc.state === 'away') continue;
    const hop = isParty ? Math.abs(Math.sin(world.time * 5 + npc.x)) * 12 : 0;
    const headY = drawNpcFigure(ctx, sprites, npc, world, hop);
    if (npc.state === 'ready') {
      drawGlow(ctx, npc.x + npc.w / 2, headY - 30, 46, 'rgba(255, 220, 90, 0.9)', 0.6);
      drawExclamationBubble(ctx, npc.x + npc.w / 2, headY - 6 + Math.sin(world.time * 5) * 6, READY_BUBBLE);
    }
  }
}

function groundOf(npc) {
  return npc.y + npc.h;
}

function drawHouse(ctx, sprites, npc, time) {
  const x = npc.x + npc.w / 2 + HOUSE_OFFSET;
  const image = getSprite(sprites, `house-${npc.id}`);
  drawStanding(ctx, image, x, groundOf(npc) + 1, image.width);
  // Chi non si è ancora incontrato è fuori: casa buia, in ombra.
  if (npc.state === 'away') drawHouseShade(ctx, image, x, groundOf(npc) + 1);
  if (npc.state === 'done') drawGlow(ctx, x, groundOf(npc) - 60, 100, 'rgba(255, 200, 90, 0.9)', 0.3 + Math.sin(time * 2 + npc.x) * 0.05);
}

function drawHouseShade(ctx, image, x, bottomY) {
  ctx.save();
  ctx.globalAlpha = 0.5;
  drawStanding(ctx, silhouette(image, '#1c1838'), x, bottomY, image.width);
  ctx.restore();
}

/** Cartello davanti alla porta: dice in quale mondo cercare il padrone di casa. */
function drawAwaySign(ctx, npc) {
  const { world: worldNumber } = QUESTS.find((quest) => quest.id === npc.questId);
  const x = npc.x + npc.w / 2;
  const top = groundOf(npc) - 74;
  ctx.fillStyle = '#1a1730';
  ctx.fillRect(x - 6, top + 30, 12, 44);
  ctx.fillStyle = '#8a5a38';
  ctx.fillRect(x - 3, top + 36, 6, 38);
  drawPlank(ctx, x, top, `Mondo ${worldNumber}`);
}

function drawDeliveredObject(ctx, sprites, npc, time) {
  const x = npc.x + npc.w / 2 + OBJECT_OFFSET;
  const ground = groundOf(npc);
  ctx.fillStyle = '#1a1730';
  ctx.fillRect(x - 25, ground - 28, 50, 28);
  ctx.fillStyle = '#b89c94';
  ctx.fillRect(x - 22, ground - 20, 44, 20);
  ctx.fillStyle = '#f0dcc4';
  ctx.fillRect(x - 22, ground - 25, 44, 6);
  drawGlow(ctx, x, ground - 52, 52, 'rgba(255, 236, 140, 0.9)', 0.35 + Math.sin(time * 3 + npc.x) * 0.1);
  drawStanding(ctx, getSprite(sprites, `quest-${npc.questId}`), x, ground - 27 + Math.sin(time * 2 + npc.x) * 2, OBJECT_WIDTH);
}

/** Lanterne di carta appese per la festa, una ogni due caselle. */
function drawLanterns(ctx, world) {
  const spacing = 96;
  const first = Math.floor(world.camera.x / spacing) - 1;
  for (let index = first; index < first + 13; index += 1) {
    const x = index * spacing + 48;
    const y = 128 + Math.sin(index * 1.7) * 14 + Math.sin(world.time * 1.6 + index) * 4;
    const colour = LANTERN_COLOURS[((index % 5) + 5) % 5];
    ctx.fillStyle = '#3c2a50';
    ctx.fillRect(x - 1, 0, 2, y);
    drawGlow(ctx, x, y + 14, 34, 'rgba(255, 200, 110, 0.8)', 0.22);
    ctx.fillStyle = '#1a1730';
    ctx.fillRect(x - 15, y - 2, 30, 34);
    ctx.fillStyle = colour;
    ctx.fillRect(x - 12, y + 3, 24, 24);
    ctx.fillStyle = 'rgba(255, 255, 230, 0.55)';
    ctx.fillRect(x - 5, y + 3, 7, 24);
  }
}
