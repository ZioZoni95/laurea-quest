// Personaggio che affida la missione. Il testo del fumetto lo mostra l'interfaccia.

import { getSprite } from './spriteLookup.js';
import { drawExclamationBubble, drawGlow, drawStanding, isInView } from './view.js';

const NPC_HEIGHT = 82;
const BUBBLE = { paper: '#ffffff', ink: '#e0457a' };

export function drawNpc(ctx, sprites, world) {
  const { npc, time } = world;
  if (!npc || !isInView(world.camera.x, npc.x, npc.w)) return;
  const headY = drawNpcFigure(ctx, sprites, npc, world);
  if (!npc.isNear) drawExclamationBubble(ctx, npc.x + npc.w / 2, headY - 6 + Math.sin(time * 4) * 4, BUBBLE);
}

/** Disegna il personaggio, sollevato di `hop` pixel, e restituisce l'altezza della sua testa. */
export function drawNpcFigure(ctx, sprites, npc, { player, time }, hop = 0) {
  const image = getSprite(sprites, `npc-${npc.id}`);
  const x = npc.x + npc.w / 2;
  const bottom = npc.y + npc.h - hop;
  drawGlow(ctx, x, bottom - NPC_HEIGHT / 2, 74, 'rgba(255, 240, 190, 0.7)', 0.35);
  drawStanding(ctx, image, x, bottom + 1, (NPC_HEIGHT * image.width) / image.height, {
    mirrored: player.x + player.w / 2 < x, // guarda sempre l'eroe
    squash: 1 + Math.sin(time * 2.6) * 0.02,
  });
  return bottom - NPC_HEIGHT;
}
