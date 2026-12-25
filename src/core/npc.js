// Personaggi che affidano le missioni: uno nel primo livello di ogni mondo, tutti insieme nel villaggio.

import { NPC, TILE_SIZE } from '../data/constants.js';
import { emitEvent } from './events.js';
import { overlaps } from './physics.js';

export function createNpc(npcId, position) {
  return {
    id: npcId,
    x: position.x + (TILE_SIZE - NPC.width) / 2,
    y: position.y + TILE_SIZE - NPC.height,
    w: NPC.width,
    h: NPC.height,
    isNear: false,
    hasMet: false,
  };
}

export function stepNpc(world) {
  const { npc, player } = world;
  if (!npc) return;
  npc.isNear = canTalk(player, npc);
  if (npc.isNear && !npc.hasMet) {
    npc.hasMet = true;
    emitEvent(world, 'npcMet', npc, { npcId: npc.id });
  }
}

function canTalk(player, npc) {
  return distanceInX(player, npc) <= NPC.talkDistance && Math.abs(npc.y - player.y) <= NPC.height;
}

function distanceInX(player, npc) {
  return Math.abs(npc.x + npc.w / 2 - player.x - player.w / 2);
}

// ---- Villaggio ----

/**
 * state: 'away' mai incontrato, la casa è chiusa; 'waiting' aspetta dei pezzi; 'ready' i pezzi ci sono
 * tutti; 'done' missione consegnata. Lo calcola villageNpcStates in progress.js.
 */
export function createVillageNpc(quest, position) {
  return { ...createNpc(quest.npcId, position), questId: quest.id, state: 'away' };
}

/** npcStates: { [npcId]: stato }. Da richiamare dopo una consegna, senza rifare il mondo. */
export function setVillageNpcStates(world, npcStates) {
  for (const npc of world.npcs) npc.state = npcStates[npc.id] ?? 'away';
}

/** Vicino a un personaggio Giù fa parlare; toccare una porta fa uscire. */
export function stepVillage(world, input) {
  if (world.level.stage !== 'village') return;
  const { player, npcs, exits } = world;
  const nearest = npcs
    .filter((npc) => canTalk(player, npc))
    .sort((a, b) => distanceInX(player, a) - distanceInX(player, b))[0];
  for (const npc of npcs) npc.isNear = npc === nearest;

  if (nearest && input.down && player.onGround && !player.isDownUsed) {
    player.isDownUsed = true;
    emitEvent(world, 'talk', nearest, { npcId: nearest.id });
  }
  for (const exit of exits) {
    const isTouched = overlaps(player, exit);
    if (isTouched && !exit.isTouched) emitEvent(world, 'villageExit', exit);
    exit.isTouched = isTouched;
  }
}
