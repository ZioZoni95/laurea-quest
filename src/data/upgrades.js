// Potenziamenti proposti dopo ogni livello.
//
// "Cuore extra" e "Scorta di fiori" hanno effetto immediato. Tutti gli altri aggiungono
// il proprio id a run.upgrades e valgono solo per il livello successivo: è finishLevel
// a svuotare l'elenco, prima della nuova scelta.

import { gainLife, hasPower } from '../core/run.js';
import { LIVES, UPGRADE_EFFECTS, UPGRADE_IDS } from './constants.js';
import { LEVELS } from './levels.js';
import { POWER_IDS } from './powers.js';

const CHOICES_COUNT = 3;
const LOW_LIVES = 2;
const MANY_FLOWERS = 12;
const USELESS_IN_WATER = [UPGRADE_IDS.featherCape, UPGRADE_IDS.chewingGum, UPGRADE_IDS.doubleCoffee];

export const UPGRADES = [
  {
    id: UPGRADE_IDS.shield,
    name: 'Scudo magico',
    description: 'Il diploma leggendario assorbe il primo colpo del prossimo livello.',
    icon: 'upgrade-scudo-magico',
    apply: (run) => activateForNextLevel(run, UPGRADE_IDS.shield),
  },
  {
    id: UPGRADE_IDS.poweredFlowers,
    name: 'Fiori potenziati',
    description: 'Per un livello i fiori sono più grandi, più veloci e attraversano i nemici.',
    icon: 'upgrade-fiori-potenziati',
    apply: (run) => activateForNextLevel(run, UPGRADE_IDS.poweredFlowers),
  },
  {
    id: UPGRADE_IDS.extraHeart,
    name: 'Cuore extra',
    description: 'Recuperi subito una vita.',
    icon: 'upgrade-cuore-extra',
    apply: (run) => {
      gainLife(run);
    },
  },
  {
    id: UPGRADE_IDS.doubleCoins,
    name: 'Monete doppie',
    description: 'Per un livello ogni moneta vale il doppio: punti e vite arrivano prima.',
    icon: 'upgrade-monete-doppie',
    apply: (run) => activateForNextLevel(run, UPGRADE_IDS.doubleCoins),
  },
  {
    id: UPGRADE_IDS.flowerSupply,
    name: 'Scorta di fiori',
    description: `Ricevi subito ${UPGRADE_EFFECTS.flowerSupply} fiori da lanciare.`,
    icon: 'upgrade-scorta-di-fiori',
    apply: (run) => {
      run.flowers += UPGRADE_EFFECTS.flowerSupply;
    },
  },
  {
    id: UPGRADE_IDS.chainToast,
    name: 'Brindisi a catena',
    description: 'Per un livello ogni nemico sconfitto vale il triplo dei punti.',
    icon: 'upgrade-brindisi-a-catena',
    apply: (run) => activateForNextLevel(run, UPGRADE_IDS.chainToast),
  },
  {
    id: UPGRADE_IDS.runningShoes,
    name: 'Scarpe da corsa',
    description: 'Per un livello corri più veloce, come se la lezione fosse già iniziata.',
    icon: 'upgrade-scarpe-da-corsa',
    apply: (run) => activateForNextLevel(run, UPGRADE_IDS.runningShoes),
  },
  {
    id: UPGRADE_IDS.featherCape,
    name: 'Mantello piuma',
    description: 'Per un livello, tieni premuto il salto per planare dolcemente.',
    icon: 'upgrade-mantello-piuma',
    apply: (run) => activateForNextLevel(run, UPGRADE_IDS.featherCape),
  },
  {
    id: UPGRADE_IDS.parachute,
    name: 'Paracadute',
    description: 'Nel prossimo livello la prima caduta, anche nella lava, non costa una vita.',
    icon: 'upgrade-paracadute',
    apply: (run) => activateForNextLevel(run, UPGRADE_IDS.parachute),
  },
  {
    id: UPGRADE_IDS.coinMagnet,
    name: 'Calamita',
    description: 'Per un livello le monete vicine volano da te.',
    icon: 'upgrade-calamita',
    apply: (run) => activateForNextLevel(run, UPGRADE_IDS.coinMagnet),
  },
  {
    id: UPGRADE_IDS.secondChance,
    name: 'Seconda possibilità',
    description: 'Nel prossimo livello, se perdi l’ultima vita, ti rialzi subito. Una volta sola.',
    icon: 'upgrade-seconda-possibilita',
    apply: (run) => activateForNextLevel(run, UPGRADE_IDS.secondChance),
  },
  {
    id: UPGRADE_IDS.flowerFan,
    name: 'Ventaglio di fiori',
    description: 'Per un livello lanci tre fiori al prezzo di uno.',
    icon: 'upgrade-ventaglio-di-fiori',
    apply: (run) => activateForNextLevel(run, UPGRADE_IDS.flowerFan),
  },
  {
    id: UPGRADE_IDS.bouncingFlowers,
    name: 'Fiori rimbalzanti',
    description: `Per un livello i fiori rimbalzano a terra ${UPGRADE_EFFECTS.flowerBounces} volte.`,
    icon: 'upgrade-fiori-rimbalzanti',
    apply: (run) => activateForNextLevel(run, UPGRADE_IDS.bouncingFlowers),
  },
  {
    id: UPGRADE_IDS.iceFlowers,
    name: 'Fiore di ghiaccio',
    description: `Per un livello il primo fiore congela il nemico per ${UPGRADE_EFFECTS.freezeTime} secondi: puoi salirci sopra!`,
    icon: 'upgrade-fiore-di-ghiaccio',
    apply: (run) => activateForNextLevel(run, UPGRADE_IDS.iceFlowers),
  },
  {
    id: UPGRADE_IDS.coinRain,
    name: 'Pioggia di monete',
    description: `Per un livello ogni nemico sconfitto ti lascia ${UPGRADE_EFFECTS.coinsPerEnemy} monete.`,
    icon: 'upgrade-pioggia-di-monete',
    apply: (run) => activateForNextLevel(run, UPGRADE_IDS.coinRain),
  },
  {
    id: UPGRADE_IDS.chewingGum,
    name: 'Gomma da masticare',
    description: 'Per un livello hai le suole appiccicose ed elastiche: salti più in alto.',
    icon: 'upgrade-gomma-da-masticare',
    apply: (run) => activateForNextLevel(run, UPGRADE_IDS.chewingGum),
  },
  {
    id: UPGRADE_IDS.insurance,
    name: 'Assicurazione',
    description: `Uno scudo per il prossimo livello. Se si rompe, dopo ${UPGRADE_EFFECTS.spareShieldTime} secondi te ne danno un altro.`,
    icon: 'upgrade-assicurazione',
    apply: (run) => activateForNextLevel(run, UPGRADE_IDS.insurance),
  },
  {
    id: UPGRADE_IDS.spikedSoles,
    name: 'Suole chiodate',
    description: 'Per un livello puoi sconfiggere anche i corazzati saltandoci sopra.',
    icon: 'upgrade-suole-chiodate',
    apply: (run) => activateForNextLevel(run, UPGRADE_IDS.spikedSoles),
  },
  {
    id: UPGRADE_IDS.doubleCoffee,
    name: 'Doppio caffè',
    description: 'Per un livello, dopo il doppio salto, hai ancora le forze per un terzo.',
    icon: 'upgrade-doppio-caffe',
    apply: (run) => activateForNextLevel(run, UPGRADE_IDS.doubleCoffee),
  },
  {
    id: UPGRADE_IDS.quickReview,
    name: 'Ripasso veloce',
    description: 'Nel prossimo livello il bonus velocità vale doppio.',
    icon: 'upgrade-ripasso-veloce',
    apply: (run) => activateForNextLevel(run, UPGRADE_IDS.quickReview),
  },
  {
    id: UPGRADE_IDS.greetingCard,
    name: 'Biglietto d’auguri',
    description: 'Per un livello l’Abbraccio amico si carica nella metà del tempo.',
    icon: 'upgrade-biglietto-d-auguri',
    apply: (run) => activateForNextLevel(run, UPGRADE_IDS.greetingCard),
  },
];

function activateForNextLevel(run, upgradeId) {
  if (!run.upgrades.includes(upgradeId)) run.upgrades.push(upgradeId);
}

/** Estrae 3 carte diverse. `random` restituisce un numero in [0, 1), come Math.random. */
export function pickUpgradeChoices(run, random) {
  const shuffled = shuffle(UPGRADES.filter((upgrade) => isUseful(upgrade, run)), random);
  if (run.lives > LOW_LIVES) return shuffled.slice(0, CHOICES_COUNT);

  // Chi è in difficoltà trova sempre il cuore fra le carte.
  const heart = shuffled.find((upgrade) => upgrade.id === UPGRADE_IDS.extraHeart);
  const others = shuffled.filter((upgrade) => upgrade !== heart).slice(0, CHOICES_COUNT - 1);
  return shuffle([heart, ...others], random);
}

function isUseful(upgrade, run) {
  if (upgrade.id === UPGRADE_IDS.extraHeart) return run.lives < LIVES.max;
  if (upgrade.id === UPGRADE_IDS.flowerSupply) return run.flowers < MANY_FLOWERS;
  if (upgrade.id === UPGRADE_IDS.greetingCard) return hasPower(run, POWER_IDS.hug);
  // In acqua si nuota: planare e saltare meglio non servirebbe.
  if (USELESS_IN_WATER.includes(upgrade.id)) return !LEVELS[run.levelIndex + 1]?.water;
  return true;
}

function shuffle(items, random) {
  const result = [...items];
  for (let last = result.length - 1; last > 0; last -= 1) {
    const other = Math.floor(random() * (last + 1));
    [result[last], result[other]] = [result[other], result[last]];
  }
  return result;
}
