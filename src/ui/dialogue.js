// Fumetto sopra alla testa del personaggio vicino all'eroe: la sua missione nei livelli,
// l'invito a parlargli nel villaggio (il dialogo vero è in villageScreens.js).

import { VIEW_HEIGHT, VIEW_WIDTH } from '../data/constants.js';
import { DIALOGUES } from '../data/dialogues.js';
import { QUESTS } from '../data/quests.js';
import { element } from './dom.js';
import { npcOfQuest, questPieces, questStage } from './questInfo.js';
import { questObject } from './questObject.js';

// Quanto il fumetto può avvicinarsi ai bordi, in percentuale della larghezza.
const EDGE_PERCENT = 21;

function missingText(pieces) {
  const missing = pieces.filter((piece) => !piece.isTaken);
  return `Mancano – ${missing.map(({ name, place }) => `${name}: ${place.label}`).join(' · ')}`;
}

function bubbleContent(quest, progress, sprites) {
  const pieces = questPieces(quest, progress.pieces);
  const speeches = {
    open: quest.request,
    ready: 'Hai trovato tutti i pezzi! Vieni a trovarmi al villaggio: lì li rimettiamo insieme.',
    delivered: DIALOGUES[quest.npcId].after,
  };
  const stage = questStage(quest, progress);
  return [
    questObject(sprites, quest, progress.pieces),
    element('div', {}, [
      element('strong', { className: 'bubble-name', text: npcOfQuest(quest).name }),
      element('p', { text: speeches[stage] }),
      stage === 'open' && element('p', { className: 'bubble-missing', text: missingText(pieces) }),
    ]),
  ];
}

function villageBubble({ state }, quest) {
  const { name } = npcOfQuest(quest);
  const isAway = state === 'away';
  return [element('div', {}, [
    element('strong', { className: 'bubble-name', text: isAway ? 'Non c’è nessuno' : name }),
    element('p', { text: isAway ? `Cerca chi abita qui nel mondo ${quest.world}.` : 'Premi Giù per parlare' }),
  ])];
}

export function createDialogue(sprites) {
  const bubble = element('div', { className: 'bubble', role: 'status' });
  bubble.hidden = true;
  let shownContent = null;

  function place(npc, camera) {
    const centre = ((npc.x + npc.w / 2 - camera.x) / VIEW_WIDTH) * 100;
    const left = Math.min(100 - EDGE_PERCENT, Math.max(EDGE_PERCENT, centre));
    bubble.style.left = `${left.toFixed(1)}%`;
    bubble.style.bottom = `${(((VIEW_HEIGHT - npc.y) / VIEW_HEIGHT) * 100).toFixed(1)}%`;
    bubble.style.setProperty('--tail-offset', `${(centre - left).toFixed(1)}`);
  }

  return {
    element: bubble,
    update({ npc: levelNpc, npcs, camera }, progress) {
      const npc = npcs?.find(({ isNear }) => isNear) ?? levelNpc;
      const isVisible = npc?.isNear === true;
      if (bubble.hidden === isVisible) bubble.hidden = !isVisible;
      if (!isVisible) return;
      // Il testo cambia solo se cambia il personaggio, il suo stato o il numero di pezzi trovati.
      const content = `${npc.id}/${npc.state}/${progress.pieces.size}`;
      if (content !== shownContent) {
        shownContent = content;
        const quest = QUESTS.find((candidate) => candidate.npcId === npc.id);
        bubble.replaceChildren(...(npc.state ? villageBubble(npc, quest) : bubbleContent(quest, progress, sprites)));
      }
      place(npc, camera);
    },
  };
}
