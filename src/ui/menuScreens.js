// Menu principale e schermate di consultazione: guida, classifica, obiettivi, conferma.
// Ogni funzione riceve (props, sprites) e restituisce { element, onBack }.

import { ACHIEVEMENTS } from '../data/achievements.js';
import { button, element, formatScore, spriteImage } from './dom.js';
import { buttonRow, heading } from './layout.js';
import { profileSummary } from './profileSummary.js';
import { countQuestsAt } from './questInfo.js';
import { questStrip } from './questObject.js';

function continueButton(profile, onContinue) {
  const { stage, levelName } = profileSummary(profile);
  const text = stage ? `${profile.name} · ${stage} ${levelName}` : `${profile.name} · un nuovo viaggio da 1-1`;
  return element('button', { type: 'button', className: 'button button-gold menu-continue', onClick: onContinue }, [
    element('span', { className: 'menu-continue-title', text: stage ? 'Continua' : 'Ricomincia' }),
    element('span', { className: 'menu-continue-detail', text }),
  ]);
}

/** Tre gruppi: dove andare, cosa si è ottenuto, il resto. */
function menuGroups(props) {
  const { profile, progress } = props;
  if (!profile) {
    return [[
      props.hasProfiles && button('Partite', props.onProfiles),
      button('Classifica', props.onScores),
      button('Opzioni', props.onOptions),
      button('Guida', props.onHelp),
    ]];
  }
  const readyCount = countQuestsAt('ready', progress);
  const villageButton = button(readyCount > 0 ? 'Villaggio !' : 'Villaggio', props.onVillage, readyCount > 0 ? 'has-news' : '');
  if (readyCount > 0) villageButton.setAttribute('aria-label', `Villaggio: ${readyCount} oggetti da consegnare`);
  return [
    [button('Mappa', props.onMap), villageButton, button('Prove a tempo', props.onTrials)],
    [button('Missioni', props.onQuests), button('Poteri', props.onPowers), button('Obiettivi', props.onAchievements)],
    [button('Partite', props.onProfiles), button('Classifica', props.onScores)],
    [button('Opzioni', props.onOptions), button('Guida', props.onHelp)],
  ];
}

export function menuScreen(props, sprites) {
  const { profile, progress, isSaved } = props;
  const logo = spriteImage(sprites, 'logo', 'menu-logo');
  const mainButton = profile
    ? continueButton(profile, props.onContinue)
    : button('Nuova partita', props.onNewProfile, 'button-gold menu-continue');
  return {
    element: element('div', { className: 'menu-layout' }, [
      element('h1', { className: logo ? 'menu-title-with-logo' : 'title menu-title', 'aria-label': 'Laurea Quest' }, [
        logo ?? 'Laurea Quest',
      ]),
      !isSaved && element('p', { className: 'warning', text: 'Il dispositivo non accetta salvataggi: chiudendo la pagina si perdono i progressi.' }),
      element('nav', { className: 'menu-buttons' }, [
        mainButton,
        ...menuGroups(props).map((buttons) => element('div', { className: 'menu-group' }, buttons)),
      ]),
      questStrip(sprites, progress),
    ]),
  };
}

const CONTROLS = [
  { action: 'Muoversi', keyboard: '← → oppure A D', gamepad: 'Levetta o croce', touch: '◀ ▶' },
  { action: 'Saltare', keyboard: 'Spazio, ↑ oppure W', gamepad: 'A', touch: 'SALTA' },
  { action: 'Lanciare fiori', keyboard: 'X oppure J', gamepad: 'X oppure B', touch: 'LANCIA' },
  { action: 'Giù: tubi, blocchi, parlare', keyboard: '↓ oppure S', gamepad: 'Giù', touch: '▼' },
  { action: 'Pausa', keyboard: 'Esc oppure P', gamepad: 'Start', touch: 'II' },
];

const RULES = [
  { icon: 'heart', text: '3 vite, al massimo 5: un colpo o una caduta ne toglie una.' },
  { icon: 'coin', text: 'Ogni 30 monete recuperi una vita. Cerca anche i cuori.' },
  { icon: 'hedgehog', text: 'Salta in testa ai nemici o usa i fiori. I corazzati temono solo i fiori.' },
  { icon: 'books', text: 'Libri, lava e laser fanno male: evitali!' },
  { icon: 'block', text: 'Spingi i blocchi sui pulsanti per aprire le porte.' },
  { icon: 'npc-pina', text: 'Ogni personaggio cerca 3 pezzi: trovali e portali al villaggio.' },
  { icon: 'sign', text: 'Esci quando vuoi e riparti da lì. Finite le vite, si torna a inizio mondo.' },
  { icon: 'goal', text: 'Battendo i boss si ottengono poteri (vedi “Poteri”) e prove a tempo.' },
];

export function helpScreen({ onBack }, sprites) {
  const cells = (tag, texts) => texts.map((text) => element(tag, { text }));
  const table = element('table', { className: 'controls-table' }, [
    element('thead', {}, [element('tr', {}, cells('th', ['Azione', 'Tastiera', 'Controller', 'Tocco']))]),
    element('tbody', {}, CONTROLS.map(({ action, keyboard, gamepad, touch }) =>
      element('tr', {}, cells('td', [action, keyboard, gamepad, touch])))),
  ]);
  const rules = element('ul', { className: 'rules' }, RULES.map(({ icon, text }) =>
    element('li', {}, [
      element('span', { className: 'rule-icon' }, [spriteImage(sprites, icon)]),
      element('span', { text }),
    ])));
  return {
    onBack,
    element: element('div', { className: 'panel' }, [
      heading('Come si gioca'), table, rules, buttonRow(button('Indietro', onBack)),
    ]),
  };
}

/** Nella versione 1 il livello era un numero progressivo, ora è un'etichetta come "2-1". */
function levelText(level) {
  return typeof level === 'number' ? `Livello ${level}` : String(level ?? '');
}

export function scoresScreen({ scores, currentProfileId, onBack }, sprites) {
  const isCurrent = ({ profileId }) => profileId !== undefined && profileId === currentProfileId;
  const rows = scores.map((entry, index) => element('li', {
    className: isCurrent(entry) ? 'score-row is-highlighted' : 'score-row',
  }, [
    element('span', { className: 'score-position', text: `${index + 1}.` }),
    element('span', { className: 'score-hero' }, [spriteImage(sprites, `portrait-${entry.hero}`)]),
    element('span', { className: 'score-name', text: entry.name }),
    element('span', { className: 'score-level', text: levelText(entry.level) }),
    element('span', { className: 'score-points', text: formatScore(entry.score) }),
  ]));
  return {
    onBack,
    element: element('div', { className: 'panel' }, [
      heading('Classifica'),
      rows.length > 0
        ? element('ol', { className: 'scores' }, rows)
        : element('p', { className: 'empty', text: 'Ancora nessun punteggio: finisci un livello e il primo posto è tuo!' }),
      buttonRow(button('Indietro', onBack)),
    ]),
  };
}

export function achievementsScreen({ unlocked, onBack }, sprites) {
  const unlockedCount = ACHIEVEMENTS.filter(({ id }) => unlocked.has(id)).length;
  // Raggiungibili col fuoco, così l'elenco scorre anche con tastiera e controller.
  const items = ACHIEVEMENTS.map(({ id, name, description, icon }) => element('li', {
    className: unlocked.has(id) ? 'achievement' : 'achievement is-locked',
    tabindex: 0,
  }, [
    element('span', { className: 'achievement-icon' }, [spriteImage(sprites, icon)]),
    element('span', {}, [
      element('strong', { text: name }),
      element('span', { className: 'achievement-text', text: description }),
      element('span', { className: 'visually-hidden', text: unlocked.has(id) ? 'Sbloccato' : 'Da sbloccare' }),
    ]),
  ]));
  const backButton = button('Indietro', onBack);
  backButton.setAttribute('data-autofocus', '');
  return {
    onBack,
    element: element('div', { className: 'panel' }, [
      heading(`Obiettivi ${unlockedCount} / ${ACHIEVEMENTS.length}`),
      element('ul', { className: 'achievements' }, items),
      buttonRow(backButton),
    ]),
  };
}

export function confirmScreen({ title, message, confirmLabel, onConfirm, onCancel }) {
  const cancelButton = button('Annulla', onCancel);
  cancelButton.setAttribute('data-autofocus', '');
  return {
    onBack: onCancel,
    element: element('div', { className: 'panel panel-small' }, [
      heading(title),
      element('p', { text: message }),
      buttonRow(cancelButton, button(confirmLabel, onConfirm, 'button-orange')),
    ]),
  };
}
