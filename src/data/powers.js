// Poteri permanenti: si ottengono battendo il boss di un mondo e valgono in tutti i livelli.
//
// Nessuna tappa li richiede: aprono solo scorciatoie e segreti. Le misure sono in constants.js,
// gli effetti in src/core/movePowers.js (scatto, schianto, parete), hug.js e calm.js.

export const POWER_IDS = {
  hug: 'abbraccio',
  dash: 'scatto',
  slam: 'schianto',
  wallJump: 'parete',
  calm: 'calma',
};

export const POWERS = [
  {
    id: POWER_IDS.hug,
    name: 'Abbraccio amico',
    description: 'Chi ti vuole bene arriva di corsa: l’abbraccio sconfigge i nemici vicini e toglie un colpo ai boss. Si carica sconfiggendo 8 nemici.',
    icon: 'power-abbraccio',
    unlockWorld: 1,
    control: { keyboard: 'C', gamepad: 'Y' },
  },
  {
    id: POWER_IDS.dash,
    name: 'Scatto',
    description: 'Uno scatto in avanti che attraversa i nemici senza farsi male. In aria se ne può fare uno solo.',
    icon: 'power-scatto',
    unlockWorld: 3,
    control: { keyboard: 'Maiusc sinistro o K', gamepad: 'RB' },
  },
  {
    id: POWER_IDS.slam,
    name: 'Schianto',
    description: 'Piombi giù a tutta forza: sconfiggi anche i corazzati e rompi le casse fragili.',
    icon: 'power-schianto',
    unlockWorld: 5,
    control: { keyboard: 'Giù mentre sei in aria', gamepad: 'Giù mentre sei in aria' },
  },
  {
    id: POWER_IDS.wallJump,
    name: 'Salto a parete',
    description: 'Scivola piano lungo i muri e salta via dalla parte opposta.',
    icon: 'power-parete',
    unlockWorld: 7,
    control: { keyboard: 'Salto contro un muro', gamepad: 'A contro un muro' },
  },
  {
    id: POWER_IDS.calm,
    name: 'Calma da esame',
    description: 'Respira: per 3 secondi rallenta tutto, tranne te. Poi servono 15 secondi per ritrovare la calma.',
    icon: 'power-calma',
    unlockWorld: 10,
    control: { keyboard: 'V', gamepad: 'LB' },
  },
];
