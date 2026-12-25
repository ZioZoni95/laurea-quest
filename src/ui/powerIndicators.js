// Indicatori dell'HUD per i poteri che si caricano: abbraccio e calma.

import { CALM } from '../data/constants.js';
import { POWERS, POWER_IDS } from '../data/powers.js';
import { element, spriteImage } from './dom.js';

const CHARGE_STEPS = 24; // basta per un movimento fluido senza ridisegnare a ogni fotogramma

/** Carica da 0 a 1 dei poteri che non sono sempre pronti. */
const CHARGES = {
  [POWER_IDS.hug]: (run) => run.hugCharge,
  [POWER_IDS.calm]: (run, world) => 1 - world.calmRecharge / (CALM.duration + CALM.rechargeTime),
};

export function createPowerIndicators(sprites) {
  const root = element('div', { className: 'hud-powers' });
  const indicators = POWERS.filter(({ id }) => id in CHARGES).map(({ id, name, icon }) => {
    const node = element('div', { className: 'hud-power', role: 'img' }, [spriteImage(sprites, icon)]);
    root.append(node);
    return { id, name, node, shownStep: null };
  });

  return {
    element: root,
    update(run, world) {
      for (const indicator of indicators) {
        const { id, name, node } = indicator;
        const isOwned = run.powers.includes(id);
        const step = isOwned ? Math.floor(CHARGES[id](run, world) * CHARGE_STEPS) : null;
        if (step === indicator.shownStep && node.hidden === !isOwned) continue;
        indicator.shownStep = step;
        node.hidden = !isOwned;
        node.style.setProperty('--charge', (step ?? 0) / CHARGE_STEPS);
        node.classList.toggle('is-ready', step === CHARGE_STEPS);
        node.setAttribute('aria-label', step === CHARGE_STEPS ? `${name}: pronto` : `${name}: in carica`);
      }
    },
  };
}
