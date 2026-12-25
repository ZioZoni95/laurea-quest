// Testi degli avvisi mostrati durante il gioco: { kind, title, text, icon }. `icon` è un nome di sprite.

import { ACHIEVEMENTS } from '../data/achievements.js';
import { PIECES_PER_QUEST, QUESTS } from '../data/quests.js';
import { npcOfQuest, questOfPiece, questPieces } from './questInfo.js';

export function pieceNotice(pieceId, progress) {
  const quest = questOfPiece(pieceId);
  const pieces = questPieces(quest, progress.pieces);
  const count = pieces.filter((piece) => piece.isTaken).length;
  const { name } = pieces.find((piece) => piece.id === pieceId);
  const isKnown = progress.metNpcs.has(quest.npcId);
  return {
    kind: 'piece',
    title: `Pezzo trovato ${count}/${PIECES_PER_QUEST}`,
    text: isKnown ? `${name} · ${quest.name}` : `${name}… di chi sarà?`,
    icon: `piece-${pieceId}`,
  };
}

export function piecesCompleteNotice(questId) {
  const quest = QUESTS.find(({ id }) => id === questId);
  return {
    kind: 'quest',
    title: 'Tutti i pezzi trovati!',
    text: `${quest.name}: riportiamo i pezzi a ${npcOfQuest(quest).name}, al villaggio`,
    icon: `quest-${questId}`,
  };
}

export function bonusNotice() {
  return { kind: 'quest', title: 'Tutte le missioni consegnate!', text: 'Livello bonus aperto sulla mappa', icon: 'glass' };
}

export function achievementNotice(id) {
  const { name, icon } = ACHIEVEMENTS.find((achievement) => achievement.id === id);
  return { kind: 'achievement', title: 'Obiettivo sbloccato!', text: name, icon };
}

export function saveFailedNotice() {
  return { kind: 'warning', title: 'Non riesco a salvare', text: 'Memoria piena o bloccata', icon: 'sign' };
}
