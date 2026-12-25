import assert from 'node:assert/strict';
import test from 'node:test';
import { FLOWERS, HERO, LIVES, SCORE, TILE_SIZE, UPGRADE_IDS } from '../src/data/constants.js';
import { createRun } from '../src/core/run.js';
import { advance, eventTypes, GROUND, startWorld } from './helpers/fixtures.js';

const GOAL_ROW_END = '.........................T';

function runWith(changes) {
  return { ...createRun('occhiali'), ...changes };
}

/** Eroe che cade su un nemico posto sotto di lui. */
function dropHeroOnEnemy(run) {
  const game = startWorld(['.P', '.', '.', '.r', GROUND.replace('#', 'T')], { run });
  game.world.enemies[0].vx = 0.001; // resta sotto l'eroe
  return game;
}

test('un colpo toglie una vita e dà due secondi di invulnerabilità', () => {
  const game = startWorld([`.P.L${GOAL_ROW_END}`, GROUND]);
  const events = advance(game, 60, { right: true });
  assert.deepEqual(events.filter((event) => event.type === 'hurt').map((event) => event.cause), ['books']);
  assert.equal(game.run.lives, LIVES.initial - 1);
  assert.equal(game.run.stats.livesLostInLevel, 1);

  advance(game, 40, { right: true });
  assert.equal(game.run.lives, LIVES.initial - 1);
  assert.ok(game.world.player.invulnerable > 0);
});

test('finita l’invulnerabilità si torna a perdere vite, fino al game over', () => {
  const game = startWorld([`.P.L${GOAL_ROW_END}`, GROUND]);
  const types = [];
  for (let step = 0; step < 1200 && game.world.status === 'playing'; step += 1) {
    // Insegue i libri, da qualunque lato si trovi.
    const direction = game.world.player.x < game.world.hazards[0].x ? { right: true } : { left: true };
    types.push(...eventTypes(advance(game, 1, direction)));
  }
  assert.equal(game.world.status, 'gameOver');
  assert.equal(game.run.lives, 0);
  assert.equal(types.filter((type) => type === 'hurt').length, LIVES.initial);
  assert.equal(types.at(-1), 'gameOver');

  assert.deepEqual(advance(game, 1), []);
});

test('la caduta toglie una vita e riporta alla partenza', () => {
  const game = startWorld(['.P', `###..........................T`]);
  const events = advance(game, 120, { right: true }).filter((event) => event.type === 'hurt');
  assert.equal(events[0].cause, 'fall');
  assert.ok(game.run.lives < LIVES.initial);
  assert.ok(game.world.player.x < 5 * TILE_SIZE);
});

test('dopo il checkpoint si riparte da lì', () => {
  const game = startWorld(['.P....k', `########.....................T`]);
  let events = [];
  while (!eventTypes(events).includes('hurt')) events = advance(game, 1, { right: true });
  const { checkpoint, player } = game.world;
  assert.ok(checkpoint.active);
  assert.equal(player.x + HERO.width / 2, checkpoint.x + TILE_SIZE / 2);
  assert.equal(player.y + HERO.height, checkpoint.y + TILE_SIZE);
  assert.equal(player.invulnerable, HERO.invulnerableTime);
});

test('lo scudo assorbe un colpo solo, e mai una caduta', () => {
  const game = startWorld([`.P.L${GOAL_ROW_END}`, GROUND], { run: runWith({ upgrades: [UPGRADE_IDS.shield] }) });
  assert.equal(game.world.player.shield, true);
  const types = eventTypes(advance(game, 60, { right: true }));
  assert.ok(types.includes('shieldBreak') && !types.includes('hurt'));
  assert.equal(game.world.player.shield, false);
  assert.equal(game.run.lives, LIVES.initial);

  const falling = startWorld(['.P', '.#...........................T'], { run: runWith({ upgrades: [UPGRADE_IDS.shield] }) });
  let events = [];
  while (!eventTypes(events).includes('hurt')) events = advance(falling, 1, { right: true });
  assert.equal(falling.run.lives, LIVES.initial - 1);
});

test('saltare in testa a un nemico lo sconfigge e fa rimbalzare', () => {
  const game = dropHeroOnEnemy(createRun('occhiali'));
  let events = [];
  while (!eventTypes(events).includes('enemyDefeated')) events = advance(game, 1);
  const defeat = events.find((event) => event.type === 'enemyDefeated');
  assert.equal(defeat.enemyType, 'hedgehog');
  assert.equal(defeat.method, 'stomp');
  assert.ok(game.world.player.vy < 0);
  assert.equal(game.run.lives, LIVES.initial);
  assert.equal(game.run.stats.stomps, 1);
  assert.equal(game.run.score, SCORE.enemy);
});

test('toccare un nemico di lato fa male', () => {
  const game = startWorld([`.P..r${GOAL_ROW_END.slice(1)}`, GROUND]);
  const hurt = advance(game, 60, { right: true }).find((event) => event.type === 'hurt');
  assert.equal(hurt.cause, 'enemy');
});

test('un fiore sconfigge un nemico; quello potenziato prosegue', () => {
  const defeatedWith = (upgrades) => {
    const run = runWith({ upgrades });
    const game = startWorld([`.P...rr${GOAL_ROW_END.slice(3)}`, GROUND], { run });
    game.world.enemies.forEach((enemy) => { enemy.vx = -0.001; });
    advance(game, 1, { throwPressed: true });
    advance(game, 60);
    return run.stats;
  };
  assert.equal(defeatedWith([]).enemiesDefeated, 1);
  assert.equal(defeatedWith([]).stomps, 0);
  assert.equal(defeatedWith([UPGRADE_IDS.poweredFlowers]).enemiesDefeated, 2);
});

test('un fiore colpisce un riccio sia vicino sia a quattro caselle', () => {
  for (const distance of [1, 2, 3, 4]) {
    const game = startWorld([`.P${'.'.repeat(distance - 1)}r`.padEnd(29, '.') + 'T', GROUND]);
    game.world.enemies[0].vx = 0.001;
    const events = [...advance(game, 1, { throwPressed: true }), ...advance(game, 60)];
    assert.ok(eventTypes(events).includes('enemyDefeated'), `distanza ${distance}`);
  }
});

test('il riccio gira su bordi, muri e libri', () => {
  const { world, run } = startWorld(['.P.....C.r.L..r..............T', '#################............#']);
  const [walled, onLedge] = world.enemies;
  for (let step = 0; step < 1200; step += 1) {
    advance({ world, run }, 1);
    assert.ok(walled.x >= 8 * TILE_SIZE - 2 && walled.x + walled.w <= 11 * TILE_SIZE + 10);
    assert.ok(onLedge.x + onLedge.w <= 17 * TILE_SIZE + 2);
    assert.equal(onLedge.y + onLedge.h, 10 * TILE_SIZE);
  }
});

test('il pipistrello ondeggia vicino al punto di partenza', () => {
  const game = startWorld(['...............b', '.', '.', '.P...........................T', GROUND]);
  const [bat] = game.world.enemies;
  const heights = [];
  for (let step = 0; step < 600; step += 1) {
    advance(game, 1);
    heights.push(bat.y);
    assert.ok(Math.abs(bat.x - bat.homeX) < 3 * TILE_SIZE + 3);
  }
  assert.ok(Math.max(...heights) - Math.min(...heights) > TILE_SIZE);
});

test('ogni 30 monete si guadagna una vita', () => {
  const game = startWorld([`.P.o${GOAL_ROW_END}`, GROUND], { run: runWith({ coins: LIVES.coinsPerExtraLife - 1 }) });
  const types = eventTypes(advance(game, 40, { right: true }));
  assert.deepEqual(types, ['coin', 'extraLife']);
  assert.equal(game.run.lives, LIVES.initial + 1);
  assert.equal(game.run.stats.coinsInLevel, 1);
});

test('con le monete doppie la soglia delle 30 non viene saltata', () => {
  const run = runWith({ coins: LIVES.coinsPerExtraLife - 1, upgrades: [UPGRADE_IDS.doubleCoins] });
  const game = startWorld([`.P.o${GOAL_ROW_END}`, GROUND], { run });
  advance(game, 40, { right: true });
  assert.equal(run.coins, LIVES.coinsPerExtraLife + 1);
  assert.equal(run.lives, LIVES.initial + 1);
  assert.equal(run.stats.coinsInLevel, 1);
});

test('il cuore dà una vita, oppure punti se si è al massimo', () => {
  const collectHeart = (lives) => {
    const run = runWith({ lives });
    advance(startWorld([`.P.h${GOAL_ROW_END}`, GROUND], { run }), 40, { right: true });
    return run;
  };
  assert.equal(collectHeart(3).lives, 4);
  assert.equal(collectHeart(3).score, 0);
  assert.equal(collectHeart(LIVES.max).lives, LIVES.max);
  assert.equal(collectHeart(LIVES.max).score, SCORE.lifeAtMaximum);
});

test('fiori e calici si raccolgono una volta sola', () => {
  const game = startWorld([`.P.f.c${GOAL_ROW_END.slice(2)}`, GROUND]);
  const types = eventTypes([...advance(game, 60, { right: true }), ...advance(game, 60, { left: true })]);
  assert.deepEqual(types, ['flower', 'glass']);
  assert.equal(game.run.flowers, FLOWERS.initial + FLOWERS.perPickup);
  assert.equal(game.run.score, SCORE.glass);
  assert.equal(game.run.coins, 0);
});

test('il traguardo completa il livello e ferma il mondo', () => {
  const game = startWorld(['.P..T', GROUND]);
  assert.deepEqual(eventTypes(advance(game, 60, { right: true })), ['levelComplete']);
  assert.equal(game.world.status, 'levelComplete');
  const { time } = game.world;
  assert.deepEqual(advance(game, 10, { right: true }), []);
  assert.equal(game.world.time, time);
});

test('un mondo clonato evolve come l’originale', () => {
  const original = startWorld([`.P...r.o${GOAL_ROW_END.slice(4)}`, GROUND]);
  const clone = structuredClone(original);
  advance(original, 90, { right: true });
  advance(clone, 90, { right: true });
  assert.deepEqual(clone, original);
});
