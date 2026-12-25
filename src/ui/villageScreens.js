// Villaggio: dialogo con un personaggio e consegna dell'oggetto ricomposto.

import { createDeliveryAnimation } from '../render/renderer.js';
import { DIALOGUES } from '../data/dialogues.js';
import { button, element, spriteImage } from './dom.js';
import { buttonRow } from './layout.js';
import { npcOfQuest, questPieces } from './questInfo.js';
import { questObject } from './questObject.js';

function speech(text) {
  return element('p', { className: 'dialogue-text', text });
}

function missingPieces(quest, progress, sprites) {
  const pieces = questPieces(quest, progress.pieces);
  return element('div', { className: 'dialogue-pieces' }, [
    questObject(sprites, quest, progress.pieces),
    element('ul', {}, pieces.map(({ name, place, isTaken }) => element('li', {
      className: isTaken ? 'quest-piece is-taken' : 'quest-piece',
      text: isTaken ? `✔ ${name}: trovato` : `Manca: ${name} → Mondo ${place.world.number}, livello ${place.label}`,
    }))),
  ]);
}

/** Pagine del dialogo secondo lo stato della missione. Ogni pagina è una lista di elementi. */
function dialoguePages({ quest, npcState, progress }, sprites) {
  const lines = DIALOGUES[quest.npcId];
  switch (npcState) {
    case 'ready': return [[speech(lines.greeting)], [speech(lines.ready)]];
    case 'thanks': return [[speech(lines.thanks)]];
    case 'done': return [[speech(lines.after)]];
    case 'away': return [[speech(`Non risponde nessuno. Cerca chi abita qui nel mondo ${quest.world}.`)]];
    default: return [[speech(lines.greeting)], [speech(lines.missing), missingPieces(quest, progress, sprites)]];
  }
}

/**
 * `npcState`: 'away', 'waiting', 'ready', 'done' oppure 'thanks' (subito dopo la consegna, con `reward`).
 * `onEnd` è chiamata dopo l'ultima pagina, `onBack` se si interrompe.
 */
export function dialogueScreen(props, sprites) {
  const { quest, npcState, reward, onEnd, onBack } = props;
  const npc = npcOfQuest(quest);
  const pages = dialoguePages(props, sprites);
  if (reward) pages[0].push(rewardText(reward));
  const content = element('div', { className: 'dialogue-content', 'aria-live': 'polite' });
  const pageNumber = element('span', { className: 'dialogue-page' });
  const lastLabel = npcState === 'ready' ? 'Consegna i pezzi' : 'A presto!';
  const nextButton = button('Avanti', showNextPage, 'button-gold');
  let pageIndex = 0;

  function showPage() {
    const isLast = pageIndex === pages.length - 1;
    content.replaceChildren(...pages[pageIndex]);
    nextButton.textContent = isLast ? lastLabel : 'Avanti';
    pageNumber.textContent = pages.length > 1 ? `${pageIndex + 1}/${pages.length}` : '';
  }

  function showNextPage() {
    pageIndex += 1;
    if (pageIndex < pages.length) showPage();
    else onEnd();
  }

  showPage();
  return {
    onBack,
    element: element('div', { className: 'panel dialogue' }, [
      spriteImage(sprites, `npc-${npc.id}`, 'dialogue-portrait'),
      element('div', { className: 'dialogue-body' }, [
        element('h1', { className: 'dialogue-name', text: npc.name }),
        content,
        element('div', { className: 'dialogue-actions' }, [pageNumber, nextButton]),
      ]),
    ]),
  };
}

function rewardText({ score, flowers }) {
  return element('p', { className: 'badge badge-green', text: `Premio: +${score} punti e +${flowers} fiori all’inizio di ogni viaggio` });
}

/** Misura interna del canvas della consegna: le stesse proporzioni dello schermo di gioco. */
const DELIVERY_WIDTH = 960;
const DELIVERY_HEIGHT = 540;

export function deliveryScreen({ quest, onDone }, sprites) {
  const canvas = element('canvas', {
    className: 'delivery-canvas', width: DELIVERY_WIDTH, height: DELIVERY_HEIGHT, 'aria-label': `${quest.name} si ricompone`,
  });
  const animation = createDeliveryAnimation(canvas, sprites, quest.id);
  let isFinished = false;
  const finish = () => {
    if (isFinished) return;
    isFinished = true;
    onDone();
  };
  const skip = () => {
    animation.skip();
    finish();
  };
  animation.start(finish);
  return {
    onBack: skip,
    element: element('div', { className: 'delivery' }, [
      canvas,
      element('p', { className: 'delivery-title', text: quest.name }),
      buttonRow(button('Vai avanti', skip, 'button-quiet')),
    ]),
  };
}
