// L'oggetto di una missione, ricomposto sovrapponendo i pezzi. Le tre immagini hanno le stesse
// misure dell'oggetto intero: basta metterle una sull'altra. I pezzi mancanti restano in sagoma.

import { QUESTS } from '../data/quests.js';
import { croppedSprite, element, spriteImage } from './dom.js';
import { TOTAL_PIECES, countQuestsAt, questPieces, questStage } from './questInfo.js';

function pieceSpriteName(pieceId) {
  return `piece-${pieceId}`;
}

export function questObject(sprites, quest, collectedPieces) {
  const images = questPieces(quest, collectedPieces).map(({ id, isTaken }) =>
    spriteImage(sprites, pieceSpriteName(id), isTaken ? 'quest-layer' : 'quest-layer is-missing'));
  return element('span', { className: 'quest-object' }, images);
}

/** Un pezzo solo, per HUD e mappa. */
export function pieceIcon(sprites, pieceId, isTaken) {
  const node = element('span', { className: isTaken ? 'piece-icon' : 'piece-icon is-missing' }, [
    croppedSprite(sprites, pieceSpriteName(pieceId)),
  ]);
  node.setAttribute('role', 'img');
  node.setAttribute('aria-label', isTaken ? 'Pezzo trovato' : 'Pezzo da trovare');
  return node;
}

const STAGE_MARKS = { open: '', ready: '!', delivered: '✔' };

/** L'oggetto con il segno del suo stato: "!" da consegnare, "✔" consegnato. */
export function markedQuestObject(sprites, quest, progress) {
  const stage = questStage(quest, progress);
  return element('span', { className: `quest-marked is-${stage}` }, [
    questObject(sprites, quest, progress.pieces),
    STAGE_MARKS[stage] && element('span', { className: 'quest-mark', text: STAGE_MARKS[stage] }),
  ]);
}

/** Striscia del menu: gli oggetti di tutte le missioni e i conteggi. */
export function questStrip(sprites, progress) {
  return element('div', { className: 'quest-strip' }, [
    element('div', { className: 'quest-strip-objects', 'aria-hidden': 'true' },
      QUESTS.map((quest) => markedQuestObject(sprites, quest, progress))),
    element('div', { className: 'quest-strip-count' }, [
      element('p', { text: `Pezzi ${progress.pieces.size}/${TOTAL_PIECES}` }),
      element('p', { text: `Consegne ${countQuestsAt('delivered', progress)}/${QUESTS.length}` }),
    ]),
  ]);
}
