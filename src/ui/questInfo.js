// Dati delle missioni nella forma che serve alle schermate.

import { levelLabel } from '../data/levels.js';
import { PIECES_PER_QUEST, QUESTS, isQuestComplete, pieceForLevel, pieceIdsOf } from '../data/quests.js';
import { WORLDS, worldByNumber } from '../data/worlds.js';

export const TOTAL_PIECES = QUESTS.length * PIECES_PER_QUEST;

/** Mondo e livello in cui è nascosto ogni pezzo: { world, label } con label come "2-1". */
const PLACE_BY_PIECE = new Map(WORLDS.flatMap((world) => {
  const stages = Array.from({ length: world.levelCount }, (_, index) => index + 1);
  return stages
    .map((stage) => ({ piece: pieceForLevel(world.number, stage), label: levelLabel({ world: world.number, stage }) }))
    .filter(({ piece }) => piece !== null)
    .map(({ piece, label }) => [piece.id, { world, label }]);
}));

export function npcOfQuest(quest) {
  return worldByNumber(quest.world).npc;
}

export function questOfPiece(pieceId) {
  return QUESTS.find((quest) => pieceIdsOf(quest.id).includes(pieceId));
}

/** I tre pezzi di una missione: [{ id, name, place, isTaken }]. */
export function questPieces(quest, collectedPieces) {
  return pieceIdsOf(quest.id).map((id, index) => ({
    id, name: quest.pieces[index], place: PLACE_BY_PIECE.get(id), isTaken: collectedPieces.has(id),
  }));
}

/** 'open' (mancano pezzi), 'ready' (tutti trovati, da consegnare) oppure 'delivered'. */
export function questStage(quest, progress) {
  if (progress.deliveredQuests.has(quest.id)) return 'delivered';
  return isQuestComplete(quest.id, progress.pieces) ? 'ready' : 'open';
}

export function countQuestsAt(stage, progress) {
  return QUESTS.filter((quest) => questStage(quest, progress) === stage).length;
}
