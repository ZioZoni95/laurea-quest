import assert from 'node:assert/strict';
import test from 'node:test';
import { FLOWERS, HERO, TILE_SIZE, UPGRADE_IDS } from '../src/data/constants.js';
import { createRun } from '../src/core/run.js';
import { tileAt } from '../src/core/world.js';
import { advance, eventTypes, GROUND, pressJump, startWorld } from './helpers/fixtures.js';

const FLAT = ['.P...........................T', GROUND];

/** Salta e restituisce di quanti pixel è salito l'eroe. */
function measureJump(game, { holdSteps, doubleJump = false }) {
  const startY = game.world.player.y;
  let highestY = startY;
  const track = () => { highestY = Math.min(highestY, game.world.player.y); };
  pressJump(game);
  for (let step = 0; step < 90; step += 1) {
    if (doubleJump && step === 20) pressJump(game);
    else advance(game, 1, { jump: step < holdSteps });
    track();
  }
  return startY - highestY;
}

test('l’eroe accelera a destra fino alla velocità massima e poi si ferma', () => {
  const game = startWorld(FLAT);
  advance(game, 5, { right: true });
  assert.ok(game.world.player.vx > 0 && game.world.player.vx < HERO.maxSpeed);
  advance(game, 40, { right: true });
  assert.equal(game.world.player.vx, HERO.maxSpeed);
  assert.equal(game.world.player.pose, 'run');
  advance(game, 30);
  assert.equal(game.world.player.vx, 0);
  assert.equal(game.world.player.pose, 'idle');
});

test('sul ghiaccio ci si ferma più lentamente', () => {
  const slidingDistance = (ice) => {
    const game = startWorld(FLAT, { ice });
    advance(game, 60, { right: true });
    const { x } = game.world.player;
    advance(game, 60);
    return game.world.player.x - x;
  };
  assert.ok(slidingDistance(true) > 3 * slidingDistance(false));
});

test('i muri fermano l’eroe', () => {
  const game = startWorld(['.....C', '.P...C.......................T', GROUND]);
  advance(game, 90, { right: true });
  assert.equal(game.world.player.x + HERO.width, 5 * TILE_SIZE);
});

test('il salto è più alto se si tiene premuto il tasto', () => {
  const short = measureJump(startWorld(FLAT), { holdSteps: 2 });
  const long = measureJump(startWorld(FLAT), { holdSteps: 60 });
  assert.ok(long > 3 * TILE_SIZE, `salto lungo: ${long}`);
  assert.ok(short < long / 2, `salto corto: ${short}`);
});

test('il doppio salto funziona solo dove è previsto', () => {
  const options = { holdSteps: 60, doubleJump: true };
  const single = measureJump(startWorld(FLAT), options);
  const double = measureJump(startWorld(FLAT, { doubleJump: true }), options);
  assert.ok(double > single + TILE_SIZE);
});

test('in aria si può fare un solo doppio salto', () => {
  const game = startWorld(FLAT, { doubleJump: true });
  const events = [pressJump(game), advance(game, 5), pressJump(game), advance(game, 5), pressJump(game)].flat();
  assert.deepEqual(eventTypes(events), ['jump', 'doubleJump']);
});

test('si può saltare un attimo dopo aver lasciato il bordo, ma non troppo tardi', () => {
  const jumpAfterLedge = (delaySteps) => {
    const game = startWorld(['.P..', '####.........................T']);
    while (game.world.player.onGround) advance(game, 1, { right: true });
    advance(game, delaySteps, { right: true });
    return eventTypes(pressJump(game));
  };
  assert.deepEqual(jumpAfterLedge(3), ['jump']);
  assert.deepEqual(jumpAfterLedge(12), []);
});

test('un salto premuto poco prima di atterrare parte all’atterraggio', () => {
  const game = startWorld(FLAT);
  pressJump(game);
  const groundY = 10 * TILE_SIZE;
  const isAboutToLand = ({ y, vy }) => vy > 0 && y + HERO.height > groundY - 40;
  while (!isAboutToLand(game.world.player)) advance(game, 1, { jump: true });
  assert.deepEqual(eventTypes([...pressJump(game), ...advance(game, 6, { jump: true })]), ['jump']);
});

test('la piattaforma si attraversa dal basso e regge dall’alto', () => {
  const game = startWorld(['.=', '.', '.P...........................T', GROUND]);
  pressJump(game);
  advance(game, 90, { jump: true });
  assert.equal(game.world.player.y + HERO.height, 7 * TILE_SIZE);
  assert.ok(game.world.player.onGround);
});

test('il lancio consuma un fiore e senza fiori non parte', () => {
  const game = startWorld(FLAT);
  const events = advance(game, 400, { throwPressed: true });
  assert.equal(eventTypes(events).filter((type) => type === 'throw').length, FLOWERS.initial);
  assert.equal(game.run.flowers, 0);
});

test('scarpe da corsa e mantello piuma cambiano il movimento', () => {
  const run = createRun('ricci');
  run.upgrades = [UPGRADE_IDS.runningShoes, UPGRADE_IDS.featherCape];
  const game = startWorld(FLAT, { run });
  advance(game, 60, { right: true });
  assert.ok(game.world.player.vx > HERO.maxSpeed);

  const airSteps = (hasCape) => {
    const jumper = startWorld(FLAT, { run: { ...createRun('ricci'), upgrades: hasCape ? [UPGRADE_IDS.featherCape] : [] } });
    pressJump(jumper);
    let steps = 0;
    while (!jumper.world.player.onGround) {
      advance(jumper, 1, { jump: true });
      steps += 1;
    }
    return steps;
  };
  assert.ok(airSteps(true) > airSteps(false));
});

test('la telecamera segue l’eroe senza uscire dal livello', () => {
  const game = startWorld(FLAT);
  assert.equal(game.world.camera.x, 0);
  advance(game, 260, { right: true });
  assert.equal(game.world.camera.x, game.world.width - 960);
});

test('tileAt restituisce solo caselle fisse', () => {
  const { world } = startWorld(['.P=C.........................T', GROUND]);
  assert.deepEqual([1, 2, 3, 99].map((col) => tileAt(world, col, 9)), ['.', '=', 'C', '.']);
});
