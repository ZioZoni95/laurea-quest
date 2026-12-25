// Nastri, cannoni, blocchi scivolosi, chiavi, leve e casse fragili.

import assert from 'node:assert/strict';
import test from 'node:test';
import { CONVEYOR, HERO, TILE_SIZE } from '../src/data/constants.js';
import { advance, advanceUntil, buildLevel, eventTypes, GROUND, placeHero, startWorld } from './helpers/fixtures.js';
import { checkReachability } from './helpers/item-check.js';
import { exploreLevel, findWayToGoal } from './helpers/level-search.js';
import { solvePuzzle } from './helpers/puzzle-search.js';
import { playSolution } from './helpers/solutions.js';

const solidsOf = ({ world }, type) => world.solids.filter((solid) => solid.type === type);
const devicesOf = ({ world }, type) => world.devices.filter((device) => device.type === type);
const count = (events, wanted) => eventTypes(events).filter((type) => type === wanted).length;
const isActive = (solids) => solids.map((solid) => solid.active);

/** Pavimento con i nastri nelle colonne indicate. */
const floorWith = (belt, col) => `${GROUND.slice(0, col)}${belt}${GROUND.slice(col + belt.length)}`;

// ---- Nastri ----

test('il nastro sposta l’eroe fermo, ma si può camminare controcorrente', () => {
  const game = startWorld(['...P.........................T', floorWith('>>>>>>', 3)]);
  const startX = game.world.player.x;
  advance(game, 60);
  assert.ok(Math.abs(game.world.player.x - startX - CONVEYOR.speed) < 1);
  advance(game, 60, { left: true });
  assert.ok(game.world.player.x < startX);
});

test('il nastro porta i nemici a terra fino in fondo, senza buttarli giù', () => {
  const game = startWorld(['.P....r......................T', `###>>>>>>>${'.'.repeat(19)}#`]);
  const [enemy] = game.world.enemies;
  for (let step = 0; step < 900; step += 1) {
    advance(game, 1);
    assert.ok(enemy.x + enemy.w <= 10 * TILE_SIZE + 3);
  }
});

test('il nastro trasporta i blocchi una casella alla volta e non si spingono controcorrente', () => {
  for (const char of ['M', 'I']) {
    const game = startWorld([`.P..${char}........................T`, floorWith('>>>>', 4)]);
    const [block] = game.world.solids;
    placeHero(game, 20, 9);
    advanceUntil(game, () => block.x === 8 * TILE_SIZE);
    advance(game, 60);
    assert.equal(block.x, 8 * TILE_SIZE, 'finito il nastro si ferma');
  }
  const against = startWorld(['.P........M..................T', floorWith('>>>>', 9)]);
  const [block] = against.world.solids;
  placeHero(against, 14, 9);
  advance(against, 300, { left: true });
  assert.ok(block.x >= 10 * TILE_SIZE);
});

// ---- Blocco scivoloso ----

test('il blocco scivoloso scorre fino a un ostacolo o a un buco', () => {
  const wall = startWorld(['.P..I.......#................T', GROUND]);
  const [block] = wall.world.solids;
  const events = advanceUntil(wall, () => block.vx > 0, { right: true });
  advance(wall, 180, { left: true });
  assert.equal(count(events, 'blockSlide'), 1);
  assert.equal(block.x, 11 * TILE_SIZE);

  const hole = startWorld(['.P..I........................T', `########.${'#'.repeat(21)}`, GROUND]);
  const [falling] = hole.world.solids;
  advanceUntil(hole, () => falling.vx > 0, { right: true });
  advance(hole, 180);
  assert.deepEqual([falling.x / TILE_SIZE, falling.y / TILE_SIZE], [8, 9], 'riempie il buco e si ferma');
});

test('il blocco scivoloso preme i pulsanti e si ferma davanti a chi è in mezzo', () => {
  const game = startWorld(['.P..I......u#..D.............T', GROUND]);
  const [block] = game.world.solids;
  advanceUntil(game, () => block.vx > 0, { right: true });
  assert.equal(count(advance(game, 180), 'doorOpen'), 1);

  const blocked = startWorld(['.P..I........................T', GROUND]);
  const [other] = blocked.world.solids;
  advanceUntil(blocked, () => other.vx > 0, { right: true });
  placeHero(blocked, 10, 9);
  advance(blocked, 180);
  assert.ok(other.x + other.w <= blocked.world.player.x + 0.01);
  assert.equal(blocked.run.stats.livesLost, 0);
});

// ---- Cannone ----

test('il cannone spara in alto a destra; in volo si corregge la direzione', () => {
  const wide = '.'.repeat(60);
  const fly = (pressed) => {
    const rows = [...Array.from({ length: 9 }, () => wide), '#'.repeat(60), '#'.repeat(60)];
    rows[8] = `.P...A${'.'.repeat(53)}T`;
    const game = startWorld(rows);
    placeHero(game, 5, 8);
    advance(game, 1);
    assert.ok(game.world.devices[0].active, 'carico');
    const startY = game.world.player.y;
    const events = advanceUntil(game, ({ player }) => player.isCannonFlight);
    assert.equal(count(events, 'cannon'), 1);
    let highestY = startY;
    advanceUntil(game, ({ player }) => { highestY = Math.min(highestY, player.y); return player.onGround; }, pressed);
    return { distance: game.world.player.x / TILE_SIZE - 5, height: (startY - highestY) / TILE_SIZE };
  };
  const free = fly({});
  assert.ok(free.distance > 9 && free.distance < 12, `distanza ${free.distance}`);
  assert.ok(free.height > 5.5, `altezza ${free.height}`);
  assert.ok(fly({ left: true }).distance < free.distance / 2);
});

test('dentro il cannone non si viene feriti e finito il volo si può rientrare', () => {
  const game = startWorld(['.P..A........................T', GROUND]);
  placeHero(game, 4, 9);
  advance(game, 2);
  assert.equal(game.world.player.vx, 0);
  assert.ok(game.world.player.cannonTimeLeft > 0);
  advanceUntil(game, ({ player }) => player.onGround);
  placeHero(game, 4, 9);
  advance(game, 2);
  assert.ok(game.world.player.cannonTimeLeft > 0);
});

// ---- Chiavi e serrature ----

test('una chiave apre tutte le serrature attaccate, e una sola volta', () => {
  const game = startWorld(['.......K....K', '.......K....K', '.P..a..K....K................T', GROUND]);
  const locks = solidsOf(game, 'lock');
  const events = advance(game, 200, { right: true });
  assert.equal(count(events, 'key'), 1);
  assert.equal(count(events, 'lockOpen'), 1);
  assert.equal(game.world.keys, 0);
  assert.deepEqual(locks.filter((lock) => !lock.active).map((lock) => lock.x / TILE_SIZE), [7, 7, 7]);
  assert.equal(game.world.player.x + HERO.width, 12 * TILE_SIZE, 'la seconda resta chiusa');
});

// ---- Leva e muri ----

test('la leva scambia i muri a ogni nuovo contatto', () => {
  const game = startWorld(['.P..i....X..Y................T', GROUND]);
  const walls = solidsOf(game, 'toggleWall');
  assert.deepEqual(isActive(walls), [true, false]);
  placeHero(game, 4, 9);
  assert.equal(count(advance(game, 30), 'lever'), 1, 'restandoci sopra scatta una volta');
  assert.deepEqual(isActive(walls), [false, true]);
  assert.ok(devicesOf(game, 'lever')[0].active);
  placeHero(game, 2, 9);
  advance(game, 2);
  placeHero(game, 4, 9);
  advance(game, 2);
  assert.deepEqual(isActive(walls), [true, false]);
});

test('un muro non si chiude addosso a nessuno', () => {
  const game = startWorld(['.P..i....X..Y..M.............T', GROUND]);
  const [, wallY] = solidsOf(game, 'toggleWall');
  placeHero(game, 12, 9);
  game.world.isLeverPulled = true;
  advance(game, 30);
  assert.equal(wallY.active, false);
  assert.equal(wallY.phase, 1);
  advance(game, 30, { left: true });
  assert.equal(wallY.active, true);
});

// ---- Ripristino ----

test('Giù rimette a posto blocchi scivolosi, leve e chiavi non usate', () => {
  const game = startWorld(['.P..I....i....a...a...K......T', GROUND]);
  const [block] = game.world.solids;
  Object.assign(block, { x: 6 * TILE_SIZE, targetX: 6 * TILE_SIZE });
  for (const col of [9, 14, 18]) {
    placeHero(game, col, 9);
    advance(game, 2);
  }
  assert.deepEqual([game.world.isLeverPulled, game.world.keys], [true, 2]);
  placeHero(game, 20, 9);
  advance(game, 30, { right: true });
  assert.equal(game.world.keys, 1);
  placeHero(game, 12, 9);
  advance(game, 62, { down: true });
  assert.equal(block.x, 4 * TILE_SIZE);
  assert.deepEqual([game.world.isLeverPulled, game.world.keys], [false, 0]);
  assert.deepEqual(game.world.pickups.map((key) => key.taken), [true, false], 'torna solo quella non usata');
  assert.equal(solidsOf(game, 'lock')[0].active, false, 'le serrature aperte restano aperte');
});

// ---- Cassa fragile ----

test('la cassa fragile ferma chi cammina e si rompe col cannone', () => {
  const walking = startWorld(['.P..F........................T', GROUND]);
  advance(walking, 90, { right: true });
  assert.equal(walking.world.player.x + HERO.width, 4 * TILE_SIZE);

  const column = Array.from({ length: 9 }, () => '..........F..................');
  column[8] = '.P..A.....F..................T';
  const flying = startWorld([...column, GROUND]);
  placeHero(flying, 4, 8);
  const events = advance(flying, 75);
  assert.ok(count(events, 'fragileBreak') > 0);
  assert.ok(flying.world.player.x > 10 * TILE_SIZE);
});

// ---- Ricerca automatica ----

test('la ricerca attraversa nastri, cannoni, serrature e leve', () => {
  const column = (char, col) => Array.from({ length: 8 }, () => `${'.'.repeat(col)}${char}`);
  const cases = {
    cannone: ['.P..A........................T', '######.......#################', '######.......#################'],
    nastro: ['.P...........................T', floorWith('<<<<<<<<', 8), GROUND],
    chiave: [...column('K', 15), '.P.....a.......K.............T', GROUND, GROUND],
    leva: [...column('X', 15), '.P.....i.......X.............T', GROUND, GROUND],
  };
  for (const [name, rows] of Object.entries(cases)) {
    const level = buildLevel(rows);
    const exploration = exploreLevel(level);
    assert.ok(exploration.isGoalReachable, name);
    const way = findWayToGoal(level, exploration);
    assert.equal(way.livesLost, 0, name);
    assert.ok(playSolution(level, way.solution).isComplete, name);
  }
});

test('le tappe dei rompicapi comprendono chiavi, serrature e leve', () => {
  const rows = [...Array.from({ length: 8 }, () => '..........X......K......D.....'), '.P...i....X..a...K..I.u.D....T', GROUND, GROUND];
  // Il blocco scorre fino alla porta, passando sul pulsante quanto basta per aprirla.
  const level = buildLevel(rows, { puzzle: true });
  const { solution, failedStage } = solvePuzzle(level, 'i a K D T');
  assert.equal(failedStage, undefined);
  assert.ok(playSolution(level, solution).isComplete);
});

test('dietro le casse fragili si accetta solo roba facoltativa', () => {
  const missing = (item, crate = 'F') => {
    const level = buildLevel(['......####', `......${crate}..#`, `.P....${crate}.${item}#...................T`, GROUND], { doubleJump: true });
    return checkReachability(level, exploreLevel(level)).missingItems.map(({ type }) => type);
  };
  assert.deepEqual(missing('o'), []);
  assert.deepEqual(missing('g'), ['piece']);
  assert.deepEqual(missing('o', '#'), ['coin']);
});

test('chi rompe una cassa fragile non deve restare intrappolato', () => {
  // Una buca profonda quattro caselle, chiusa da una cassa fragile.
  const pit = [...Array.from({ length: 4 }, () => '######.#####'), GROUND].map((row) => row.padEnd(30, '#'));
  const level = buildLevel(['.P...........................T', '######F#####'.padEnd(30, '#'), ...pit]);
  const exploration = exploreLevel(level);
  assert.deepEqual(exploration.deadEnds, []);
  assert.ok(checkReachability(level, exploration).deadEnds.length > 0);
});
