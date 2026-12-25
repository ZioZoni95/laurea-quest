// Riunisce i livelli dei sedici mondi nell'ordine di gioco. Le mappe sono in src/data/levels/.

import bonusLevels from './levels/bonus.js';
import universita from './levels/mondo-1-universita.js';
import spettrale from './levels/mondo-2-spettrale.js';
import lava from './levels/mondo-3-lava.js';
import nuvole from './levels/mondo-4-nuvole.js';
import miniere from './levels/mondo-5-miniere.js';
import arcobaleni from './levels/mondo-6-arcobaleni.js';
import tubi from './levels/mondo-7-tubi.js';
import abisso from './levels/mondo-8-abisso.js';
import deserto from './levels/mondo-9-deserto.js';
import dolciumi from './levels/mondo-10-dolciumi.js';
import spazio from './levels/mondo-11-spazio.js';
import giocattoli from './levels/mondo-12-giocattoli.js';
import orologi from './levels/mondo-13-orologi.js';
import circo from './levels/mondo-14-circo.js';
import biblioteca from './levels/mondo-15-biblioteca.js';
import ciber from './levels/mondo-16-ciber.js';
import villageLevel from './levels/villaggio.js';

export const LEVELS = [
  ...universita,
  ...spettrale,
  ...lava,
  ...nuvole,
  ...miniere,
  ...arcobaleni,
  ...tubi,
  ...abisso,
  ...deserto,
  ...dolciumi,
  ...spazio,
  ...giocattoli,
  ...orologi,
  ...circo,
  ...biblioteca,
  ...ciber,
];

export const BONUS_LEVELS = bonusLevels;

/** Dove si riconsegnano le missioni: non è una tappa e non si completa. */
export const VILLAGE_LEVEL = villageLevel;

export function levelById(id) {
  return [...LEVELS, ...BONUS_LEVELS].find((level) => level.id === id) ?? null;
}

/** '2-1' = secondo livello del primo mondo. */
export function levelLabel(level) {
  if (level.stage === 'village') return 'Villaggio';
  if (level.stage === 'bonus') return 'Bonus';
  if (level.stage === 'boss') return `Boss ${level.world}`;
  return `${level.stage}-${level.world}`;
}

export function firstLevelIndexOf(worldNumber) {
  return LEVELS.findIndex((level) => level.world === worldNumber);
}
