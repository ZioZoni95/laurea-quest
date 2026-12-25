// Poteri permanenti: abbraccio, scatto, schianto, salto a parete e calma.

import assert from 'node:assert/strict';
import test from 'node:test';
import { createRun } from '../src/core/run.js';
import { CALM, ENEMY_BEHAVIORS, HERO, HUG, LIVES, SCORE, TILE_SIZE, WALL_JUMP } from '../src/data/constants.js';
import { POWER_IDS, POWERS } from '../src/data/powers.js';
import { WORLDS } from '../src/data/worlds.js';
import { advance, advanceUntil, eventTypes, GROUND, placeHero, startWorld } from './helpers/fixtures.js';

const ALL_POWERS = POWERS.map(({ id }) => id);
const EMPTY = ['.P...........................T', GROUND];

function startWithPowers(rows, options = {}, runChanges = {}) {
  const run = { ...createRun('ricci', { powers: ALL_POWERS }), ...runChanges };
  return startWorld(rows, { run, ...options });
}

/** Una scena in aria: l'eroe a mezza altezza, senza niente sotto. */
function lift(game, col, row) {
  placeHero(game, col, row);
  game.world.player.onGround = false;
}

const has = (events, type) => eventTypes(events).includes(type);

test('i poteri hanno id unici e si sbloccano in mondi diversi ed esistenti', () => {
  assert.deepEqual([...ALL_POWERS].sort(), Object.values(POWER_IDS).sort());
  const worlds = POWERS.map(({ unlockWorld }) => unlockWorld);
  assert.equal(new Set(worlds).size, POWERS.length);
  assert.ok(worlds.every((number) => number >= 1 && number <= WORLDS.length));
});

test('senza poteri i comandi dei poteri non fanno niente', () => {
  const play = (pressed) => {
    const game = startWorld(['....#', '....#', '....#', '.P..#........................T', GROUND]);
    lift(game, 3, 6);
    advance(game, 90, pressed);
    return structuredClone(game.world.player);
  };
  assert.deepEqual(play({ right: true, dashPressed: true, hugPressed: true, calmPressed: true }), play({ right: true }));
});

// ---- Scatto ----

test('lo scatto è breve, tiene la quota e in aria è uno solo', () => {
  const game = startWithPowers(['.P...........................T', '.', '.', '.', '.', GROUND]);
  lift(game, 3, 4);
  const { player } = game.world;
  const { x, y } = player;
  assert.ok(has(advance(game, 1, { dashPressed: true }), 'dash'));
  advance(game, 10);
  assert.equal(player.y, y);
  advanceUntil(game, () => player.dashTime === 0);
  assert.ok(player.x - x > 2 * TILE_SIZE && player.x - x < 3.5 * TILE_SIZE);
  player.dashCooldownLeft = 0;
  assert.ok(!has(advance(game, 1, { dashPressed: true }), 'dash'));
  advanceUntil(game, () => player.onGround);
  advance(game, 1);
  assert.ok(has(advance(game, 1, { dashPressed: true }), 'dash'));
});

test('lo scatto attraversa i nemici senza danno e rompe le casse fragili', () => {
  const game = startWithPowers(['......F', '.P.r..F......................T', GROUND]);
  const events = advance(game, 1, { dashPressed: true });
  events.push(...advance(game, 14, { right: true }));
  events.push(...advance(game, 30));
  events.push(...advance(game, 1, { dashPressed: true }));
  events.push(...advance(game, 20, { right: true }));
  assert.ok(!has(events, 'hurt'));
  assert.ok(game.world.enemies[0].alive);
  assert.ok(has(events, 'fragileBreak'));
});

// ---- Schianto ----

test('lo schianto scende veloce, sconfigge i corazzati e rompe le casse sotto', () => {
  const game = startWithPowers(['.', '.', '.', '...............F', '.P.....q.......F.............T', GROUND], { world: 5 });
  const { player, enemies: [armored] } = game.world;
  lift(game, 7, 5);
  player.x = armored.x;
  const events = advance(game, 1, { down: true });
  events.push(...advanceUntil(game, () => player.onGround, { down: true }));
  assert.ok(events.some(({ type, method }) => type === 'enemyDefeated' && method === 'slam'));
  assert.ok(has(events, 'slam'));
  assert.ok(player.isDownUsed && !player.isSlamming);
  assert.equal(game.run.lives, LIVES.initial);

  advance(game, 1);
  lift(game, 15, 4);
  const breaking = advance(game, 1, { down: true });
  breaking.push(...advanceUntil(game, () => player.onGround, { down: true }));
  assert.equal(eventTypes(breaking).filter((type) => type === 'fragileBreak').length, 2);
});

test('tenere Giù camminando giù da un bordo non fa schiantare', () => {
  const game = startWithPowers(['.P...........................T', '###', '.', '.', GROUND]);
  const events = advance(game, 90, { right: true, down: true });
  assert.ok(!has(events, 'slam'));
});

// ---- Salto a parete ----

test('contro un muro si scivola piano e si salta via', () => {
  const column = Array.from({ length: 9 }, () => '.....#');
  column[8] = '.P...#.......................T';
  const game = startWithPowers([...column, GROUND]);
  const { player } = game.world;
  lift(game, 4, 5);
  player.x = 5 * TILE_SIZE - player.w;
  advance(game, 20, { right: true });
  assert.equal(player.wallSide, 1);
  assert.ok(player.vy <= WALL_JUMP.slideSpeed);
  const events = advance(game, 1, { right: true, jump: true, jumpPressed: true });
  assert.ok(has(events, 'wallJump'));
  advance(game, 5, { right: true, jump: true });
  assert.ok(player.vx < 0 && player.vy < 0, 'si allontana anche se si preme ancora verso il muro');
});

test('coi salti a parete non si scavalca un muro alto quanto lo schermo', () => {
  const column = Array.from({ length: 9 }, () => '.....#');
  column[8] = '.P...#.......................T';
  const game = startWithPowers([...column, GROUND], { doubleJump: true });
  const { player } = game.world;
  placeHero(game, 4, 8);
  for (let step = 0; step < 1500; step += 1) {
    advance(game, 1, { right: true, jump: step % 14 < 12, jumpPressed: step % 14 === 0 });
    assert.ok(player.x + player.w <= 5 * TILE_SIZE);
  }
});

// ---- Abbraccio ----

test('l’abbraccio si carica con i nemici sconfitti e resta per il livello dopo', () => {
  const game = startWithPowers(['.P.r.........................T', GROUND]);
  assert.ok(!has(advance(game, 80, { hugPressed: true }), 'hug'), 'scarico');
  const run = { ...createRun('ricci', { powers: ALL_POWERS }) };
  const crowd = startWorld([`.P...${'r.'.repeat(HUG.enemiesToCharge)}........T`, GROUND], { run });
  for (const enemy of crowd.world.enemies) {
    Object.assign(crowd.world.player, { x: enemy.x, y: enemy.y - HERO.height - 2, vy: 200, onGround: false, invulnerable: 1 });
    advanceUntil(crowd, () => !enemy.alive);
  }
  assert.equal(run.hugCharge, 1);
});

test('l’abbraccio sconfigge chi è vicino, protegge e non ricarica se stesso', () => {
  const game = startWithPowers(['.P...q....................r..T', GROUND], { world: 5 }, { hugCharge: 1 });
  const { world, run } = game;
  const events = advance(game, 1, { hugPressed: true });
  assert.ok(world.friend !== null);
  events.push(...advanceUntil(game, () => world.friend === null, { right: true }));
  assert.equal(eventTypes(events).filter((type) => type === 'hug').length, 1);
  assert.deepEqual(world.enemies.map(({ alive }) => alive), [false, true]);
  assert.equal(run.score, SCORE.hug + SCORE.enemy);
  assert.equal(run.hugCharge, 0);
  assert.equal(run.lives, LIVES.initial);
});

test('l’abbraccio toglie un solo colpo al boss, anche se all’inizio era intoccabile', () => {
  const game = startWithPowers(['.P.....B.....................T', GROUND], { world: 3, stage: 'boss' }, { hugCharge: 1 });
  const { world } = game;
  world.boss.invulnerable = 0.7;
  advance(game, 1, { hugPressed: true });
  advanceUntil(game, () => world.friend === null);
  assert.equal(world.boss.hits, 1);
});

// ---- Calma ----

test('la calma rallenta il mondo ma non l’eroe né il cronometro', () => {
  const measure = (pressed) => {
    const game = startWithPowers(['.P......................r....T', GROUND]);
    const events = advance(game, 1, pressed);
    const [enemy] = game.world.enemies;
    const enemyX = enemy.x;
    advance(game, 60, { right: true });
    return { hero: game.world.player.x, enemy: Math.abs(enemy.x - enemyX), time: game.run.stats.levelTime, events };
  };
  const normal = measure({});
  const calm = measure({ calmPressed: true });
  assert.ok(has(calm.events, 'calmStart'));
  assert.equal(calm.hero, normal.hero);
  assert.equal(calm.time, normal.time);
  assert.ok(Math.abs(normal.enemy - ENEMY_BEHAVIORS.walker.speed) < 2);
  assert.ok(calm.enemy < normal.enemy * (CALM.worldSpeed + 0.05));
});

test('la calma finisce e poi si deve ricaricare', () => {
  const game = startWithPowers(EMPTY);
  advance(game, 1, { calmPressed: true });
  const events = advance(game, 60 * CALM.duration + 1);
  assert.ok(has(events, 'calmEnd'));
  assert.equal(game.world.slowTime, 0);
  assert.ok(!has(advance(game, 60 * (CALM.rechargeTime - 1), { calmPressed: true }), 'calmStart'));
  assert.ok(has(advance(game, 90, { calmPressed: true }), 'calmStart'));
});
