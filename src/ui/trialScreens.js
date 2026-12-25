// Prove a tempo: scelta del mondo, presentazione e risultato.

import { medalTimes } from '../data/timeTrials.js';
import { WORLDS } from '../data/worlds.js';
import { button, element, spriteImage } from './dom.js';
import { formatTime } from './formatTime.js';
import { buttonRow, heading } from './layout.js';
import { MEDALS, MEDAL_NAMES, MEDAL_TITLES } from './medals.js';
import { loadTrialTimes } from './storage.js';

function medalImage(sprites, medal, className = '') {
  return medal ? spriteImage(sprites, `medal-${medal}`, `medal ${className}`.trim()) : null;
}

function medalTargets(world, sprites) {
  const times = medalTimes(world.number);
  return element('ul', { className: 'medal-targets' }, MEDALS.map((medal) => element('li', {}, [
    medalImage(sprites, medal),
    element('span', { text: `${MEDAL_NAMES[medal]} ${formatTime(times[medal])}` }),
  ])));
}

function timesTable(world, currentProfileId) {
  const times = loadTrialTimes(world.id);
  if (times.length === 0) return element('p', { className: 'empty', text: 'Nessun tempo: il primo record è libero!' });
  return element('ol', { className: 'trial-times' }, times.map(({ name, seconds, profileId }, index) => element('li', {
    className: profileId === currentProfileId ? 'trial-time is-highlighted' : 'trial-time',
  }, [
    element('span', { className: 'score-position', text: `${index + 1}.` }),
    element('span', { className: 'score-name', text: name }),
    element('span', { className: 'score-points', text: formatTime(seconds) }),
  ])));
}

function trialTile(world, { record, isLocked }, sprites) {
  const tile = element('button', { type: 'button', className: 'trial-tile', 'aria-label': `Mondo ${world.number}, ${world.name}` }, [
    element('span', { className: 'trial-number', text: world.number }),
    isLocked && element('span', { text: '🔒' }),
    record && medalImage(sprites, record.medal),
    element('span', { className: 'trial-record', text: record ? formatTime(record.bestSeconds) : '—' }),
  ]);
  tile.disabled = isLocked;
  return tile;
}

/** `isUnlocked(worldNumber)`; `selectedWorld` è il mondo da mostrare per primo, o null. */
export function trialsScreen({ progress, profileId, selectedWorld, isUnlocked, onStart, onBack }, sprites) {
  const detail = element('div', { className: 'trial-detail' });
  const tiles = new Map(WORLDS.map((world) => {
    const tile = trialTile(world, { record: progress.trials[world.number], isLocked: !isUnlocked(world.number) }, sprites);
    tile.addEventListener('click', () => {
      select(world);
      detail.querySelector('button').focus();
    });
    return [world, tile];
  }));

  function select(world) {
    for (const [other, tile] of tiles) tile.classList.toggle('is-selected', other === world);
    detail.replaceChildren(
      element('div', { className: 'trial-goal' }, [
        element('h2', { className: 'world-title', text: `Mondo ${world.number} – ${world.name}` }),
        medalTargets(world, sprites),
        button('Corri!', () => onStart(world), 'button-gold'),
      ]),
      timesTable(world, profileId),
    );
  }

  const firstWorld = selectedWorld ?? WORLDS.find((world) => isUnlocked(world.number));
  if (firstWorld) {
    select(firstWorld);
    tiles.get(firstWorld).setAttribute('data-autofocus', '');
  } else {
    detail.append(element('p', { className: 'empty', text: 'Sconfiggi il boss di un mondo per sbloccare la sua prova.' }));
  }
  return {
    onBack,
    element: element('div', { className: 'panel panel-wide' }, [
      heading('Prove a tempo'),
      element('p', { className: 'hint', text: 'Tutti i livelli del mondo di fila, senza boss. Vite infinite, ma ogni vita persa costa 5 secondi; 10 monete ne tolgono 1.' }),
      element('div', { className: 'trial-tiles' }, [...tiles.values()]),
      detail,
      buttonRow(button('Indietro', onBack)),
    ]),
  };
}

export function trialIntroScreen({ world, levelCount, onStart, onBack }, sprites) {
  return {
    onBack,
    element: element('div', { className: 'panel panel-small' }, [
      element('p', { className: 'overline', text: 'Prova a tempo' }),
      heading(world.name),
      element('p', { text: `${levelCount} livelli di fila: il cronometro parte appena premi Via.` }),
      medalTargets(world, sprites),
      buttonRow(button('Via!', onStart, 'button-gold'), button('Rinuncia', onBack, 'button-quiet')),
    ]),
  };
}

/** `medal` null se il tempo non basta; `previousBest` in secondi, null la prima volta; `position` in classifica o null. */
export function trialResultScreen(props, sprites) {
  const { world, seconds, medal, previousBest, position, onRetry, onLeave } = props;
  const isRecord = previousBest === null || seconds < previousBest;
  const recordText = previousBest === null ? 'Primo tempo registrato!' : `Record battuto: prima era ${formatTime(previousBest)}`;
  return {
    onBack: onLeave,
    element: element('div', { className: 'panel panel-small' }, [
      element('p', { className: 'overline', text: `Prova a tempo · ${world.name}` }),
      heading(medal ? MEDAL_TITLES[medal] : 'Traguardo!'),
      medalImage(sprites, medal, 'medal-big'),
      element('p', { className: 'final-score trial-final', text: formatTime(seconds) }),
      element('p', { text: isRecord ? recordText : `Il tuo record resta ${formatTime(previousBest)}` }),
      position && element('p', { className: 'hint', text: `Sei al posto ${position} fra chi gioca su questo dispositivo.` }),
      buttonRow(button('Riprova', onRetry, 'button-gold'), button('Altre prove', onLeave)),
    ]),
  };
}
