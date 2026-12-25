import assert from 'node:assert/strict';
import test from 'node:test';
import { FLOWERS, HERO, HUG, LIVES, SCORE, UPGRADE_EFFECTS, UPGRADE_IDS } from '../src/data/constants.js';
import { beginLevel, createRun, finishLevel, recordEnemyDefeated } from '../src/core/run.js';
import { hitHero } from '../src/core/heroDamage.js';
import { POWER_IDS } from '../src/data/powers.js';
import { pickUpgradeChoices, UPGRADES } from '../src/data/upgrades.js';
import { advance, advanceUntil, eventTypes, GROUND, placeHero, startWorld } from './helpers/fixtures.js';

/** Sequenza ripetibile di numeri in [0, 1) (generatore congruenziale lineare). */
function seededRandom(seed) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 2 ** 32;
    return state / 2 ** 32;
  };
}

function choiceIds(run, seed) {
  return pickUpgradeChoices(run, seededRandom(seed)).map((upgrade) => upgrade.id);
}

function upgradeById(id) {
  return UPGRADES.find((upgrade) => upgrade.id === id);
}

test('una partita nuova parte con 3 vite', () => {
  const run = createRun('ricci');
  assert.equal(run.heroId, 'ricci');
  assert.equal(run.lives, 3);
  assert.equal(run.flowers, FLOWERS.initial);
  assert.deepEqual(run.upgrades, []);
});

test('beginLevel azzera solo i dati del livello', () => {
  const run = createRun('ricci');
  Object.assign(run.stats, { livesLost: 2, livesLostInLevel: 2, coinsInLevel: 9, levelTime: 30, stomps: 4 });
  beginLevel(run);
  assert.deepEqual(run.stats, {
    enemiesDefeated: 0, stomps: 4, livesLost: 2, livesLostInLevel: 0, coinsInLevel: 0, levelTime: 0,
  });
});

test('finishLevel dà i bonus e fa scadere i potenziamenti', () => {
  const run = createRun('ricci');
  run.score = 500;
  run.upgrades = [UPGRADE_IDS.shield];
  assert.deepEqual(finishLevel(run, { time: 100.4 }), { timeBonus: 190, livesBonus: 300, total: 490 });
  assert.equal(run.score, 990);
  assert.deepEqual(run.upgrades, []);
  assert.equal(finishLevel(run, { time: 999 }).timeBonus, 0);
});

test('le carte sono sempre 3, diverse e utili', () => {
  for (let seed = 0; seed < 200; seed += 1) {
    const healthyRun = { ...createRun('ricci'), lives: LIVES.max, flowers: 30 };
    const healthyChoices = choiceIds(healthyRun, seed);
    assert.equal(new Set(healthyChoices).size, 3);
    assert.ok(!healthyChoices.includes(UPGRADE_IDS.extraHeart));
    assert.ok(!healthyChoices.includes(UPGRADE_IDS.flowerSupply));

    const weakChoices = choiceIds({ ...createRun('ricci'), lives: 1 }, seed);
    assert.equal(new Set(weakChoices).size, 3);
    assert.ok(weakChoices.includes(UPGRADE_IDS.extraHeart));
  }
});

test('ogni potenziamento ha effetto', () => {
  assert.equal(UPGRADES.length, Object.keys(UPGRADE_IDS).length);
  for (const upgrade of UPGRADES) {
    const run = createRun('ricci');
    upgrade.apply(run);
    assert.notDeepEqual(run, createRun('ricci'), upgrade.id);
  }
});

test('cuore extra e scorta di fiori agiscono subito', () => {
  const run = createRun('ricci');
  upgradeById(UPGRADE_IDS.extraHeart).apply(run);
  upgradeById(UPGRADE_IDS.flowerSupply).apply(run);
  assert.equal(run.lives, LIVES.initial + 1);
  assert.equal(run.flowers, FLOWERS.initial + UPGRADE_EFFECTS.flowerSupply);
  assert.deepEqual(run.upgrades, []);
});

test('il brindisi a catena triplica i punti dei nemici', () => {
  const run = createRun('ricci');
  upgradeById(UPGRADE_IDS.chainToast).apply(run);
  recordEnemyDefeated(run, 'stomp');
  assert.equal(run.score, 3 * SCORE.enemy);
});

// ---- Effetti nel livello ----

/** Un livello con un solo potenziamento attivo. */
function startWithUpgrade(upgradeId, rows, options = {}) {
  const run = createRun('ricci', options);
  run.upgrades = [upgradeId];
  return startWorld(rows, { run, ...options });
}

const FLAT = ['.P...........................T', GROUND];
const countEvents = (events, wanted) => eventTypes(events).filter((type) => type === wanted).length;

/** Fa cadere l'eroe sulla testa del nemico. */
function dropOn(game, enemy) {
  Object.assign(game.world.player, { x: enemy.x, y: enemy.y - HERO.height - 4, vy: 200, onGround: false });
  return advance(game, 3);
}

function jumpHeight(game, jumpsAt) {
  const { player } = game.world;
  const startY = player.y;
  let highestY = startY;
  for (let step = 0; step < 90; step += 1) {
    advance(game, 1, { jump: true, jumpPressed: jumpsAt.includes(step) });
    highestY = Math.min(highestY, player.y);
  }
  return startY - highestY;
}

test('seconda possibilità: all’ultima vita ci si rialza, una volta sola', () => {
  const game = startWithUpgrade(UPGRADE_IDS.secondChance, ['.P..L........................T', GROUND]);
  game.run.lives = 1;
  const hitBooks = () => {
    placeHero(game, 4, 9);
    game.world.player.invulnerable = 0;
    return advance(game, 1);
  };
  assert.equal(countEvents(hitBooks(), 'secondChance'), 1);
  assert.deepEqual([game.run.lives, game.world.status], [1, 'playing']);
  hitBooks();
  assert.equal(game.world.status, 'gameOver');
});

test('ventaglio di fiori: tre fiori al prezzo di uno', () => {
  const game = startWithUpgrade(UPGRADE_IDS.flowerFan, FLAT);
  advance(game, 1, { throwPressed: true });
  assert.equal(game.world.projectiles.length, 3);
  assert.equal(game.run.flowers, FLOWERS.initial - 1);
});

test('fiori rimbalzanti: toccano terra più volte prima di sparire', () => {
  const flightSteps = (upgradeId) => {
    const game = startWithUpgrade(upgradeId, FLAT);
    advance(game, 1, { throwPressed: true });
    let steps = 0;
    while (game.world.projectiles.length > 0) {
      advance(game, 1);
      steps += 1;
    }
    return steps;
  };
  assert.ok(flightSteps(UPGRADE_IDS.bouncingFlowers) > 2 * flightSteps(UPGRADE_IDS.runningShoes));
});

test('fiore di ghiaccio: il nemico diventa un gradino, poi si scongela', () => {
  const game = startWithUpgrade(UPGRADE_IDS.iceFlowers, ['.P...r.......................T', GROUND]);
  const { world, run } = game;
  const [enemy] = world.enemies;
  advance(game, 1, { throwPressed: true });
  const events = advanceUntil(game, () => enemy.frozenLeft > 0);
  assert.equal(countEvents(events, 'enemyFrozen'), 1);
  const { x } = enemy;
  dropOn(game, enemy);
  advance(game, 60);
  assert.ok(world.player.onGround && enemy.alive);
  assert.equal(world.player.y + world.player.h, enemy.y);
  assert.equal(enemy.x, x);
  placeHero(game, 20, 9);
  advance(game, 60 * UPGRADE_EFFECTS.freezeTime);
  assert.notEqual(enemy.x, x, 'ha ripreso a camminare');
  assert.equal(run.stats.livesLost, 0);
});

test('un nemico congelato si sconfigge con un altro fiore', () => {
  const game = startWithUpgrade(UPGRADE_IDS.iceFlowers, ['.P...r.......................T', GROUND]);
  const [enemy] = game.world.enemies;
  enemy.frozenLeft = 5;
  advance(game, 1, { throwPressed: true });
  advanceUntil(game, () => !enemy.alive);
});

test('pioggia di monete: ogni nemico lascia monete, che non contano fra quelle del livello', () => {
  const game = startWithUpgrade(UPGRADE_IDS.coinRain, ['.P...r.......................T', GROUND]);
  const events = dropOn(game, game.world.enemies[0]);
  assert.equal(countEvents(events, 'coin'), UPGRADE_EFFECTS.coinsPerEnemy);
  assert.equal(game.run.coins, UPGRADE_EFFECTS.coinsPerEnemy);
  assert.equal(game.run.stats.coinsInLevel, 0);
});

test('gomma da masticare: si salta più in alto', () => {
  const plain = jumpHeight(startWorld(FLAT), [0]);
  const gum = jumpHeight(startWithUpgrade(UPGRADE_IDS.chewingGum, FLAT), [0]);
  assert.ok(gum > plain * 1.2 && gum < plain * 1.35);
});

test('doppio caffè: un salto in aria in più, anche nel primo livello', () => {
  const coffee = (jumps, doubleJump) => jumpHeight(startWithUpgrade(UPGRADE_IDS.doubleCoffee, FLAT, { doubleJump }), jumps);
  assert.ok(coffee([0, 20], false) > coffee([0], false) + 40);
  assert.ok(coffee([0, 20, 40], true) > coffee([0, 20], true) + 40);
  assert.equal(coffee([0, 20, 40, 60], true), coffee([0, 20, 40], true), 'ma non un quarto');
});

test('assicurazione: lo scudo rotto torna una volta', () => {
  const game = startWithUpgrade(UPGRADE_IDS.insurance, FLAT);
  const { player } = game.world;
  const breakShield = () => {
    player.invulnerable = 0;
    hitHero(game.world, game.run, 'books');
    return advance(game, 60 * (UPGRADE_EFFECTS.spareShieldTime + 1));
  };
  assert.ok(player.shield);
  assert.equal(countEvents(breakShield(), 'shieldReturn'), 1);
  assert.ok(player.shield);
  assert.equal(countEvents(breakShield(), 'shieldReturn'), 0);
  assert.equal(player.shield, false);
  assert.equal(game.run.lives, LIVES.initial);
});

test('suole chiodate: anche i corazzati si sconfiggono saltandoci sopra', () => {
  const armoredSurvives = (upgradeId) => {
    const game = startWithUpgrade(upgradeId, ['.P...q.......................T', GROUND], { world: 5 });
    dropOn(game, game.world.enemies[0]);
    return game.world.enemies[0].alive;
  };
  assert.equal(armoredSurvives(UPGRADE_IDS.runningShoes), true);
  assert.equal(armoredSurvives(UPGRADE_IDS.spikedSoles), false);
});

test('ripasso veloce raddoppia il bonus velocità', () => {
  const run = createRun('ricci');
  run.upgrades = [UPGRADE_IDS.quickReview];
  assert.equal(finishLevel(run, { time: 100.4 }).timeBonus, 380);
});

test('il biglietto d’auguri carica l’abbraccio più in fretta e serve solo a chi ce l’ha', () => {
  const run = createRun('ricci', { powers: [POWER_IDS.hug] });
  run.upgrades = [UPGRADE_IDS.greetingCard];
  recordEnemyDefeated(run, 'stomp');
  assert.equal(run.hugCharge, UPGRADE_EFFECTS.hugChargeMultiplier / HUG.enemiesToCharge);
  const isOffered = (powers) => Array.from({ length: 100 }, (_, seed) => choiceIds(createRun('ricci', { powers }), seed))
    .some((ids) => ids.includes(UPGRADE_IDS.greetingCard));
  assert.equal(isOffered([]), false);
  assert.equal(isOffered([POWER_IDS.hug]), true);
});
