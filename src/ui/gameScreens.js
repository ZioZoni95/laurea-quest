// Schermate mostrate durante la partita, sopra al livello.
// Ogni funzione riceve (props, sprites) e restituisce { element, onBack }.

import { levelLabel } from '../data/levels.js';
import { WORLDS, worldByNumber } from '../data/worlds.js';
import { button, element, formatScore, spriteImage } from './dom.js';
import { buttonRow, heading } from './layout.js';
import { levelHints } from './levelInfo.js';

const DIFFICULTY_NAMES = { 1: 'Facile', 2: 'Media', 3: 'Difficile' };
const CARD_COLORS = ['card-blue', 'card-green', 'card-orange'];

function stageOverline(level) {
  const world = worldByNumber(level.world);
  return world ? `${levelLabel(level)} · ${world.name}` : levelLabel(level);
}

export function levelIntroScreen({ level, isReplay, onStart, onBack }) {
  const stars = '★'.repeat(level.difficulty) + '☆'.repeat(3 - level.difficulty);
  return {
    onBack,
    element: element('div', { className: 'panel panel-small' }, [
      element('p', { className: 'overline', text: stageOverline(level) }),
      heading(level.name),
      element('p', {
        className: 'badge badge-green',
        text: `Difficoltà: ${DIFFICULTY_NAMES[level.difficulty]} ${stars}`,
      }),
      element('p', { text: level.objective }),
      ...levelHints(level).map((text) => element('p', { className: 'level-hint', text })),
      isReplay && element('p', { className: 'hint', text: 'Allenamento: valgono pezzi, missioni e obiettivi, non i punti.' }),
      buttonRow(button('Via!', onStart, 'button-gold'), button('Esci', onBack, 'button-quiet')),
    ]),
  };
}

// Cosa succede uscendo, secondo il tipo di partita (run.mode).
const LEAVING_TEXTS = {
  story: 'Partita salvata: quando torni riparti da qui.',
  replay: 'Pezzi e obiettivi trovati sono salvati. Uscendo, questo allenamento finisce.',
  trial: 'Il cronometro è fermo. Uscendo la prova si annulla; la tua partita non cambia.',
  village: 'Consegne e missioni sono salvate.',
};
const LEAVE_LABELS = {
  story: 'Salva ed esci', replay: 'Torna alla mappa', trial: 'Abbandona la prova', village: 'Lascia il villaggio',
};

function savingMessage({ isSaved, mode }) {
  if (!isSaved) {
    return { className: 'warning', text: 'Non riesco a salvare: la memoria del dispositivo è piena o bloccata. Puoi giocare, ma chiudendo la pagina perdi i progressi.' };
  }
  return { className: 'saved', text: LEAVING_TEXTS[mode] };
}

export function pauseScreen({ reason, isSaved, mode, onResume, onOptions, onQuit }) {
  return {
    onBack: onResume,
    element: element('div', { className: 'panel panel-small' }, [
      heading('Pausa'),
      reason && element('p', { text: reason }),
      element('p', savingMessage({ isSaved, mode })),
      element('div', { className: 'button-column' }, [
        button('Riprendi', onResume, 'button-gold'),
        button('Opzioni', onOptions),
        button(LEAVE_LABELS[mode], onQuit),
      ]),
    ]),
  };
}

function statistic(label, value) {
  return element('div', { className: 'statistic' }, [
    element('dt', { text: label }),
    element('dd', { text: value }),
  ]);
}

/** `onVillage` c'è solo dopo un boss: è il momento buono per passare a consegnare i pezzi. */
export function levelCompleteScreen({ level, coins, bonus, score, isReplay, news, onContinue, onVillage }) {
  return {
    element: element('div', { className: 'panel panel-small' }, [
      heading(level.stage === 'boss' ? 'Boss sconfitto!' : 'Livello superato!'),
      element('p', { className: 'subtitle', text: `${levelLabel(level)} – ${level.name}` }),
      element('dl', { className: 'statistics' }, [
        statistic('Monete raccolte', coins),
        statistic('Bonus velocità', `+${bonus.timeBonus}`),
        statistic('Bonus vite', `+${bonus.livesBonus}`),
        statistic(isReplay ? 'Punti dell’allenamento' : 'Punteggio totale', formatScore(score)),
      ]),
      ...news.map((text) => element('p', { className: 'saved', text })),
      buttonRow(
        button(isReplay ? 'Torna alla mappa' : 'Continua', onContinue, 'button-gold'),
        onVillage && button('Vai al villaggio', onVillage),
      ),
    ]),
  };
}

export function upgradeScreen({ choices, nextLevelLabel, onChoose, onBack }, sprites) {
  const cards = choices.map((upgrade, index) => element('button', {
    type: 'button',
    className: `card ${CARD_COLORS[index]}`,
    onClick: () => onChoose(upgrade),
  }, [
    element('span', { className: 'card-number', text: index + 1, 'aria-hidden': 'true' }),
    element('span', { className: 'card-picture' }, [spriteImage(sprites, upgrade.icon)]),
    element('span', { className: 'card-title', text: upgrade.name }),
    element('span', { className: 'card-text', text: upgrade.description }),
    element('span', { className: 'card-action', text: 'Scegli' }),
  ]));
  return {
    onBack,
    element: element('div', { className: 'panel-free' }, [
      heading('Scegli un aiuto'),
      element('p', { className: 'subtitle', text: `Prossima tappa: ${nextLevelLabel}` }),
      element('div', { className: 'cards' }, cards),
      buttonRow(button('Salva ed esci', onBack, 'button-quiet')),
    ]),
  };
}

export function gameOverScreen({ level, score, isReplay, world, restartScore, onRetry, onLeave }) {
  const message = isReplay
    ? 'Era solo un allenamento: la tua partita non ha perso nulla.'
    : `Si riparte dall’inizio del mondo ${world.number} – ${world.name}, con 3 vite e ${restartScore} punti. Pezzi e obiettivi restano tuoi.`;
  return {
    onBack: onLeave,
    element: element('div', { className: 'panel panel-small' }, [
      heading('Bocciato!'),
      element('p', { className: 'subtitle', text: `${levelLabel(level)} – ${level.name}` }),
      element('p', { className: 'final-score', text: `${formatScore(score)} punti` }),
      element('p', { text: message }),
      buttonRow(
        button('Riprova', onRetry, 'button-gold'),
        button(isReplay ? 'Torna alla mappa' : 'Menu', onLeave),
      ),
    ]),
  };
}

export function victoryScreen({ score, onMenu }, sprites) {
  return {
    onBack: onMenu,
    element: element('div', { className: 'panel panel-small' }, [
      heading('Dottore! Dottore!'),
      spriteImage(sprites, 'glass', 'end-picture'),
      element('p', { text: `${WORLDS.length} mondi superati e laurea conquistata: ora si brinda!` }),
      element('p', { className: 'final-score', text: `${formatScore(score)} punti` }),
      element('p', { className: 'hint', text: 'Dalla mappa puoi tornare a cercare i pezzi che mancano.' }),
      buttonRow(button('Menu', onMenu, 'button-gold')),
    ]),
  };
}
