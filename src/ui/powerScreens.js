// Poteri permanenti: annuncio dopo il boss ed elenco completo.

import { POWERS, POWER_IDS } from '../data/powers.js';
import { worldByNumber } from '../data/worlds.js';
import { button, element, spriteImage } from './dom.js';
import { buttonRow, heading } from './layout.js';

/** Comandi mostrati a schermo. Il controller segue la configurazione iniziale. */
const CONTROLS = {
  [POWER_IDS.hug]: { keyboard: 'C', gamepad: 'Y', touch: '♥' },
  [POWER_IDS.dash]: { keyboard: 'K o Maiusc sin.', gamepad: 'RB', touch: '»' },
  [POWER_IDS.slam]: { keyboard: '↓ in aria', gamepad: 'Giù in aria', touch: '▼ in aria' },
  [POWER_IDS.wallJump]: { keyboard: 'Salto contro un muro', gamepad: 'A contro un muro', touch: 'SALTA contro un muro' },
  [POWER_IDS.calm]: { keyboard: 'V', gamepad: 'LB', touch: 'CALMA' },
};

function controlKeys(powerId) {
  const { keyboard, gamepad, touch } = CONTROLS[powerId];
  return element('dl', { className: 'power-controls' }, [['Tastiera', keyboard], ['Controller', gamepad], ['Tocco', touch]]
    .map(([device, control]) => element('div', {}, [element('dt', { text: device }), element('dd', { text: control })])));
}

export function powerUnlockedScreen({ power, onContinue }, sprites) {
  return {
    element: element('div', { className: 'panel panel-small' }, [
      element('p', { className: 'overline', text: 'Nuovo potere!' }),
      heading(power.name),
      spriteImage(sprites, power.icon, 'power-big'),
      element('p', { text: power.description }),
      controlKeys(power.id),
      element('p', { className: 'hint', text: 'Resta tuo per sempre, anche quando rigiochi i mondi vecchi.' }),
      buttonRow(button('Fantastico!', onContinue, 'button-gold')),
    ]),
  };
}

export function powersScreen({ powers, onBack }, sprites) {
  const rows = POWERS.map((power) => {
    const isOwned = powers.has(power.id);
    const world = worldByNumber(power.unlockWorld);
    return element('li', { className: isOwned ? 'power' : 'power is-locked' }, [
      spriteImage(sprites, power.icon, 'power-icon'),
      element('div', { className: 'power-text' }, [
        element('strong', { text: power.name }),
        element('span', { text: isOwned ? power.description : `Si ottiene battendo ${world.boss.name}, mondo ${world.number}.` }),
      ]),
      isOwned && controlKeys(power.id),
    ]);
  });
  return {
    onBack,
    element: element('div', { className: 'panel panel-wide' }, [
      heading(`Poteri ${powers.size} / ${POWERS.length}`),
      element('ul', { className: 'powers' }, rows),
      buttonRow(button('Indietro', onBack)),
    ]),
  };
}
