// Costanti di gioco. Distanze in pixel logici, tempi in secondi, velocità in px/s.

export const VIEW_WIDTH = 960;
export const VIEW_HEIGHT = 540;
export const TILE_SIZE = 48;
export const LEVEL_ROWS = 11;
export const STEP_SECONDS = 1 / 60;

export const HERO = {
  width: 34,
  height: 72,
  maxSpeed: 280,
  groundAcceleration: 1900,
  groundFriction: 2300,
  airAcceleration: 1500,
  airFriction: 700,
  iceAcceleration: 750,
  iceFriction: 260,
  gravity: 2100,
  maxFallSpeed: 780,
  jumpSpeed: 825, // sale di circa 162 px: supera comodamente 3 tile
  doubleJumpSpeed: 700,
  // Rilasciando il tasto, la salita residua viene ridotta a questa velocità.
  releasedJumpSpeed: 260,
  coyoteTime: 0.1,
  jumpBufferTime: 0.1,
  invulnerableTime: 2,
  knockbackSpeedX: 220,
  knockbackSpeedY: 380,
  stompBounceSpeed: 480,
  stompHighBounceSpeed: 720, // tenendo premuto il salto
  springSpeed: 1150, // sale di circa 6 caselle e mezza
  cannonSpeedY: 1100,
  stompTolerance: 14, // quanto l'eroe può essere già "dentro" il nemico
  throwCooldown: 0.28,
  throwPoseTime: 0.22,
};

// Le modalità cambiano solo i valori elencati; per gli altri vale HERO.
export const WATER_MOVEMENT = {
  maxSpeed: 210,
  airAcceleration: 1100,
  gravity: 700,
  maxFallSpeed: 150,
  strokeSpeed: 330, // una bracciata sale di circa 78 px
  stompBounceSpeed: 300,
  stompHighBounceSpeed: 400,
  springSpeed: 640,
  cannonSpeedY: 600,
};

export const LOW_GRAVITY_MOVEMENT = {
  gravity: 900,
  maxFallSpeed: 420,
  jumpSpeed: 660, // sale di circa 5 caselle, piano
  doubleJumpSpeed: 480,
  releasedJumpSpeed: 180,
  stompBounceSpeed: 330,
  stompHighBounceSpeed: 500,
  springSpeed: 760,
  cannonSpeedY: 720,
};

// ---- Poteri permanenti ----

export const DASH = { speed: 640, duration: 0.2, cooldown: 0.45 }; // circa 2 caselle e mezza
export const SLAM = { speed: 1050 };
export const WALL_JUMP = {
  reach: 3, // distanza massima dal muro
  slideSpeed: 130,
  speedX: 300,
  lockTime: 0.16, // chi tiene ancora premuto verso il muro non annulla il salto
};
export const HUG = {
  enemiesToCharge: 8,
  radius: 5.5 * TILE_SIZE,
  runDistance: 320,
  arriveTime: 0.45,
  holdTime: 0.55,
  leaveTime: 0.6,
  protectionTime: 1.8, // copre l'abbraccio e il momento in cui si riprende a muoversi
};
export const CALM = { duration: 3, rechargeTime: 15, worldSpeed: 0.35 };

export const LIVES = {
  initial: 3,
  max: 5,
  coinsPerExtraLife: 30,
};

export const FLOWERS = {
  initial: 5,
  perPickup: 3,
  perCompletedQuest: 2, // in più all'inizio di ogni partita
  size: 22,
  // Arco basso, da altezza cintura: un riccio va colpito anche se è vicino.
  throwHeight: 47,
  speedX: 480,
  speedY: 190,
  gravity: 1000,
  poweredSize: 34,
  poweredSpeedX: 620,
};

// Un comportamento per ogni carattere di nemico della mappa; il nome (e lo sprite) lo decide worlds.js.
export const ENEMY_BEHAVIORS = {
  walker: { width: 44, height: 34, speed: 62, patrolDistance: 4 * TILE_SIZE },
  flyer: {
    width: 44,
    height: 30,
    speed: 85,
    patrolDistance: 3 * TILE_SIZE,
    waveHeight: 34,
    waveFrequency: 2.4, // radianti al secondo
  },
  jumper: {
    width: 44,
    height: 40,
    speed: 90, // in orizzontale, solo durante il balzo
    patrolDistance: 2.5 * TILE_SIZE,
    jumpSpeed: 520,
    gravity: 1500,
    restTime: 1.1,
    warningTime: 0.4,
  },
  shooter: {
    width: 44,
    height: 44,
    speed: 0,
    range: 8 * TILE_SIZE,
    verticalRange: 3 * TILE_SIZE,
    reloadTime: 2.6,
    warningTime: 0.7,
  },
  armored: { width: 48, height: 38, speed: 45, patrolDistance: 3 * TILE_SIZE },
};

// Colpi di nemici e boss: bassi e lenti, si superano con un salto semplice.
export const ENEMY_SHOT = { size: 20, speed: 190, heightFromFloor: 30, lifeTime: 4 };

export const BOSS = {
  width: 104,
  height: 96, // meno di un salto semplice: gli si arriva sempre in testa da terra
  invulnerableTime: 1.6,
  stompBounceSpeed: 640,
  // I tempi si accorciano e le velocità crescono dal primo all’ultimo mondo, fino a questo fattore.
  maxIntensity: 1.25,
};

export const NPC = { width: 40, height: 72, talkDistance: 2 * TILE_SIZE };

// ---- Corpi mobili e congegni ----

// Tutto ciò che va a tempo si ripete con questo periodo, o con una sua frazione esatta:
// il livello torna uguale a se stesso, per chi gioca e per la ricerca automatica dei percorsi.
export const TIMED_CYCLE_SECONDS = 4.8;

export const BLOCK = {
  size: TILE_SIZE,
  pushSpeed: 120,
  pushDelay: 0.1, // chi lo sfiora di corsa non lo sposta
  gravity: 1400,
  maxFallSpeed: 600,
  resetHoldTime: 1,
};

export const MOVING_PLATFORM = {
  width: 2 * TILE_SIZE,
  height: 20,
  horizontalRange: 4 * TILE_SIZE,
  verticalRange: 3 * TILE_SIZE,
};

// fadeTime deve bastare a una persona per spingere un blocco da una nuvola alla casella dopo (circa 0,68 s).
export const CLOUD = { width: TILE_SIZE, height: 20, fadeTime: 0.7, returnTime: 2 };

// "x" e "y" restano insieme per un attimo a ogni scambio, per dare il tempo di passare.
export const RAINBOW = { width: TILE_SIZE, height: 16, overlapTime: 0.4, warningTime: 0.8 };

export const DOOR = { width: TILE_SIZE, height: TILE_SIZE };
export const BUTTON = { width: 40, height: 12 };
export const SPRING = { width: 44, height: 24, animationTime: 0.25 };
export const PIPE = { width: TILE_SIZE, height: TILE_SIZE };

// Il blocco scivoloso ha la stessa forma di quello normale ma, spinto, non si ferma da solo.
export const SLIDING_BLOCK = { slideSpeed: 240 };

export const CONVEYOR = { speed: 90 };

export const CANNON = {
  width: 48,
  height: 44,
  loadTime: 0.35, // l'eroe resta dentro un attimo, così il lancio non coglie di sorpresa
  speedX: 460, // con cannonSpeedY: circa 10 caselle in avanti e 6 in alto
  steering: 900, // quanto si corregge il volo, in px/s²
};

export const LEVER = { width: 36, height: 40 };
export const LOCK = { width: TILE_SIZE, height: TILE_SIZE };
export const TOGGLE_WALL = { width: TILE_SIZE, height: TILE_SIZE };
export const FRAGILE = { width: TILE_SIZE, height: TILE_SIZE };

export const LASER = {
  width: 12,
  height: TILE_SIZE,
  period: TIMED_CYCLE_SECONDS / 2,
  onTime: 0.9,
  warningTime: 0.5,
};

// La lava fa male poco sotto il bordo della casella: chi la sfiora correndo si salva.
export const LAVA_DEPTH = 14;

export const PICKUP = { size: 34, magnetDistance: 3 * TILE_SIZE, magnetSpeed: 520, bossFlowerReturnTime: 5 };

export const SCORE = {
  coin: 10,
  glass: 50,
  enemy: 100,
  piece: 200,
  boss: 1000,
  hug: 100, // oltre ai punti dei nemici sconfitti
  lifeAtMaximum: 200, // al posto di una vita, quando se ne hanno già 5
  perLifeAtLevelEnd: 100,
  perSecondSaved: 10,
};

// Oltre questo tempo il livello non dà più bonus velocità.
export const TIME_BONUS_LIMIT = 120;

export const UPGRADE_EFFECTS = {
  coinMultiplier: 2,
  enemyScoreMultiplier: 3,
  speedMultiplier: 1.15,
  glideFallSpeed: 260,
  flowerSupply: 10,
  jumpMultiplier: 1.12, // in altezza circa un quarto in più
  fanAngles: [-0.35, 0, 0.35], // radianti: tre fiori al posto di uno
  flowerBounces: 3,
  bounceSpeed: 330,
  freezeTime: 6,
  coinsPerEnemy: 2,
  spareShieldTime: 12,
  timeBonusMultiplier: 2,
  hugChargeMultiplier: 2,
};

// Gli id sono qui perché servono sia ai potenziamenti sia alle regole del mondo.
export const UPGRADE_IDS = {
  shield: 'scudo-magico',
  poweredFlowers: 'fiori-potenziati',
  extraHeart: 'cuore-extra',
  doubleCoins: 'monete-doppie',
  flowerSupply: 'scorta-di-fiori',
  chainToast: 'brindisi-a-catena',
  runningShoes: 'scarpe-da-corsa',
  featherCape: 'mantello-piuma',
  parachute: 'paracadute',
  coinMagnet: 'calamita',
  secondChance: 'seconda-possibilita',
  flowerFan: 'ventaglio-di-fiori',
  bouncingFlowers: 'fiori-rimbalzanti',
  iceFlowers: 'fiore-di-ghiaccio',
  coinRain: 'pioggia-di-monete',
  chewingGum: 'gomma-da-masticare',
  insurance: 'assicurazione',
  spikedSoles: 'suole-chiodate',
  doubleCoffee: 'doppio-caffe',
  quickReview: 'ripasso-veloce',
  greetingCard: 'biglietto-d-auguri',
};
