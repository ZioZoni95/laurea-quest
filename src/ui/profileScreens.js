// Partite salvate: elenco, nuova partita (nome) e scelta dell'eroe.

import { button, element, spriteImage } from './dom.js';
import { buttonRow, heading } from './layout.js';
import { createNameEntry } from './nameEntry.js';
import { hasCompletedGame, profileSummary } from './profileSummary.js';
import { TOTAL_PIECES } from './questInfo.js';

const HEROES = [
  { id: 'occhiali', name: 'Il Prof', description: 'Occhiali, blazer e mantello blu.' },
  { id: 'ricci', name: 'Il Riccio', description: 'Ricci ribelli e mantello rosso.' },
];

function smallCounter(sprites, spriteName, text) {
  return element('span', { className: 'profile-counter' }, [spriteImage(sprites, spriteName), element('span', { text })]);
}

function stageText(profile) {
  const { stage, levelName } = profileSummary(profile);
  if (stage) return `${stage} – ${levelName}`;
  return hasCompletedGame(profile.progress) ? 'Laurea conquistata!' : 'Tutto da cominciare';
}

function profileCard(profile, { isCurrent, onChoose, onDelete }, sprites) {
  const { lives, pieceCount, lastPlayed } = profileSummary(profile);
  const chooseButton = element('button', {
    type: 'button',
    className: isCurrent ? 'profile-choose is-current' : 'profile-choose',
    onClick: () => onChoose(profile.id),
  }, [
    spriteImage(sprites, `portrait-${profile.heroId}`, 'profile-portrait'),
    element('span', { className: 'profile-text' }, [
      element('strong', { className: 'profile-name', text: profile.name }),
      element('span', { className: 'profile-stage', text: stageText(profile) }),
      element('span', { className: 'profile-counters' }, [
        lives > 0 && smallCounter(sprites, 'heart', `× ${lives}`),
        element('span', { className: 'profile-counter', text: `Pezzi ${pieceCount}/${TOTAL_PIECES}` }),
      ]),
      element('span', { className: 'profile-date', text: lastPlayed }),
    ]),
  ]);
  if (isCurrent) chooseButton.setAttribute('data-autofocus', '');
  const deleteButton = button('Elimina', () => onDelete(profile), 'button-quiet profile-delete');
  deleteButton.setAttribute('aria-label', `Elimina la partita di ${profile.name}`);
  return element('li', { className: 'profile' }, [chooseButton, deleteButton]);
}

export function profilesScreen(props, sprites) {
  const { profiles, currentId, maximum, unreadableCount, onChoose, onCreate, onDelete, onDeleteUnreadable, onBack } = props;
  const isFull = profiles.length >= maximum;
  return {
    onBack,
    element: element('div', { className: 'panel panel-wide' }, [
      heading('Partite'),
      profiles.length > 0
        ? element('ul', { className: 'profiles' }, profiles.map((profile) =>
          profileCard(profile, { isCurrent: profile.id === currentId, onChoose, onDelete }, sprites)))
        : element('p', { className: 'empty', text: 'Nessuna partita: creane una col tuo nome!' }),
      isFull && element('p', { className: 'hint', text: `Ci stanno ${maximum} partite: eliminane una per crearne un’altra.` }),
      unreadableCount > 0 && element('div', { className: 'warning warning-row' }, [
        element('span', { text: unreadableCount === 1
          ? 'Una partita salvata è rovinata e non si può aprire.'
          : `${unreadableCount} partite salvate sono rovinate e non si possono aprire.` }),
        button('Eliminale', onDeleteUnreadable, 'button-quiet'),
      ]),
      buttonRow(button('Indietro', onBack), !isFull && button('Nuova partita', onCreate, 'button-gold')),
    ]),
  };
}

export function newProfileScreen({ initialName, preferGrid, onSaveName, onBack }) {
  const nameEntry = createNameEntry({ initialName, preferGrid, onSave: onSaveName, onCancel: onBack });
  return {
    onBack: nameEntry.deleteLastOrCancel,
    element: element('div', { className: 'panel panel-end' }, [
      heading('Nuova partita'),
      element('p', { text: 'Come ti chiami? La partita si salva da sola con questo nome.' }),
      nameEntry.element,
      buttonRow(button('Indietro', onBack, 'button-quiet')),
    ]),
  };
}

export function heroScreen({ name, onChoose, onBack }, sprites) {
  const cards = HEROES.map((hero, index) => element('button', {
    type: 'button',
    className: `card ${index === 0 ? 'card-blue' : 'card-orange'}`,
    onClick: () => onChoose(hero.id),
  }, [
    spriteImage(sprites, `portrait-${hero.id}`, 'card-portrait'),
    element('span', { className: 'card-title', text: hero.name }),
    element('span', { className: 'card-text', text: hero.description }),
  ]));
  return {
    onBack,
    element: element('div', { className: 'panel-free' }, [
      heading(`${name}, scegli il tuo eroe`),
      element('p', { className: 'subtitle', text: 'Cambia solo l’aspetto: la fatica degli esami è la stessa.' }),
      element('div', { className: 'cards' }, cards),
      buttonRow(button('Indietro', onBack)),
    ]),
  };
}
