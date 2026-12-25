import assert from 'node:assert/strict';
import test from 'node:test';
import { BLOCK, TILE_SIZE } from '../src/data/constants.js';
import { advance, advanceUntil, eventTypes, GROUND, placeHero, pressJump, startWorld } from './helpers/fixtures.js';

const blocksOf = ({ world }) => world.solids.filter((solid) => solid.type === 'block');
const cellOf = (block) => [block.x / TILE_SIZE, block.y / TILE_SIZE];
const isStill = (block) => block.x === block.targetX && block.vy === 0;

test('spingendo, il blocco si sposta di caselle intere e l’eroe lo segue', () => {
  const game = startWorld(['.P..M........................T', GROUND]);
  const [block] = blocksOf(game);
  const events = advanceUntil(game, () => block.x >= 7 * TILE_SIZE, { right: true });
  assert.ok(eventTypes(events).filter((type) => type === 'blockPush').length >= 3);
  assert.ok(Math.abs(game.world.player.x + game.world.player.w - block.x) < 4, 'l’eroe resta attaccato');
  advance(game, 60);
  assert.ok(isStill(block));
  assert.equal(block.x % TILE_SIZE, 0);
});

test('chi lo sfiora per un attimo non lo sposta', () => {
  const game = startWorld(['.P..M........................T', GROUND]);
  const [block] = blocksOf(game);
  advanceUntil(game, ({ player }) => player.pushTime > 0, { right: true });
  advance(game, 60);
  assert.deepEqual(cellOf(block), [4, 9]);
});

test('il blocco si ferma contro muri, porte, casse e altri blocchi', () => {
  for (const obstacle of ['#', 'C', 'D', 'M', '1', 'L', 'S']) {
    const game = startWorld([`.P..M${obstacle}.......................T`, GROUND]);
    const [block] = blocksOf(game);
    advance(game, 120, { right: true });
    assert.deepEqual(cellOf(block), [4, 9], obstacle);
  }
});

test('un blocco un piano più in alto è un muro: non si spinge dal basso', () => {
  const game = startWorld(['..P..M.......................T', '######.......................#', GROUND]);
  const [block] = blocksOf(game);
  placeHero(game, 8, 9);
  advance(game, 120, { left: true });
  assert.deepEqual(cellOf(block), [5, 8]);
});

test('il blocco cade nel buco, lo riempie e fa da gradino', () => {
  const game = startWorld(['.P..M........................T', `######.${'#'.repeat(23)}`, GROUND]);
  const [block] = blocksOf(game);
  advanceUntil(game, () => block.y === 9 * TILE_SIZE && isStill(block), { right: true });
  assert.deepEqual(cellOf(block), [6, 9]);
  advanceUntil(game, ({ player }) => player.x > 8 * TILE_SIZE, { right: true });
  assert.equal(game.run.stats.livesLost, 0);
});

test('nel vuoto o nella lava il blocco torna a casa', () => {
  for (const [hole, floor] of [['.', '.'], ['V', '#']]) {
    const rows = ['.P..M........................T', `######${hole}${hole}${hole}${'#'.repeat(21)}`, `######${floor}${floor}${floor}${'#'.repeat(21)}`];
    const game = startWorld(rows);
    const [block] = blocksOf(game);
    const events = advanceUntil(game, (world) => world.events.some((event) => event.type === 'blocksReset'), { right: true }, 200);
    assert.ok(eventTypes(events).includes('blockPush'));
    assert.deepEqual(cellOf(block), [4, 8]);
    assert.ok(block.active);
  }
});

test('un blocco non cade addosso a chi sta sotto', () => {
  const game = startWorld(['....M', '....=', '.', '.P..........................T', GROUND]);
  const [block] = blocksOf(game);
  placeHero(game, 5, 9);
  Object.assign(block, { x: 5 * TILE_SIZE, targetX: 5 * TILE_SIZE });
  advance(game, 60);
  assert.equal(block.y + block.h, game.world.player.y, 'si appoggia sulla testa');
  assert.equal(game.run.stats.livesLost, 0);
  advance(game, 60, { right: true });
  assert.equal(block.y, 9 * TILE_SIZE, 'quando si sposta, cade');
});

test('un nemico ferma il blocco: nessuno viene schiacciato', () => {
  const game = startWorld(['.P..M.r......................T', GROUND]);
  const [block] = blocksOf(game);
  const [enemy] = game.world.enemies;
  Object.assign(enemy, { vx: 0.001 });
  advance(game, 200, { right: true });
  assert.ok(enemy.alive);
  assert.ok(block.x + block.w <= enemy.x + 0.01);
});

test('si può salire sul blocco e farsi trasportare', () => {
  const game = startWorld(['.P..M........................T', GROUND]);
  const [block] = blocksOf(game);
  placeHero(game, 4, 8);
  Object.assign(block, { targetX: 5 * TILE_SIZE });
  advance(game, 1);
  const offset = game.world.player.x - block.x;
  advance(game, 40);
  assert.deepEqual(cellOf(block), [5, 9]);
  assert.ok(Math.abs(game.world.player.x - block.x - offset) < 0.01);
  assert.ok(game.world.player.onGround);
});

test('tenendo premuto Giù i blocchi tornano al loro posto', () => {
  const game = startWorld(['.P..M........................T', GROUND]);
  const [block] = blocksOf(game);
  advanceUntil(game, () => block.x >= 6 * TILE_SIZE, { right: true });
  advance(game, 30);
  placeHero(game, 12, 9);
  advance(game, 30, { down: true });
  assert.ok(game.world.resetProgress > 0.4 && game.world.resetProgress < 0.6);
  advance(game, 1);
  assert.equal(game.world.resetProgress, 0, 'rilasciando si annulla');
  const events = advance(game, 60 * BLOCK.resetHoldTime + 1, { down: true });
  assert.ok(eventTypes(events).includes('blocksReset'));
  assert.deepEqual(cellOf(block), [4, 9]);
});

test('il blocco riappare solo quando la sua casella è libera', () => {
  const game = startWorld(['.P..M........................T', GROUND]);
  const [block] = blocksOf(game);
  advanceUntil(game, () => block.x >= 6 * TILE_SIZE, { right: true });
  advance(game, 30);
  placeHero(game, 4, 9);
  advance(game, 61, { down: true });
  assert.equal(block.active, false);
  advanceUntil(game, () => block.active, { left: true });
  assert.ok(game.world.player.x + game.world.player.w <= block.x + 0.01);
});

test('chi riparte dal checkpoint non finisce dentro un blocco', () => {
  const game = startWorld(['.P..k..M.....................T', `${'#'.repeat(12)}....${'#'.repeat(14)}`]);
  const [block] = blocksOf(game);
  Object.assign(block, { x: 4 * TILE_SIZE, targetX: 4 * TILE_SIZE });
  game.world.checkpoint.active = true;
  placeHero(game, 13, 8);
  advanceUntil(game, (world) => world.events.some((event) => event.type === 'hurt'));
  assert.equal(block.x, 7 * TILE_SIZE);
  assert.ok(pressJump(game).some((event) => event.type === 'jump'));
});
