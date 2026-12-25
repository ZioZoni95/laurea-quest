import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CLOUD, HERO, LASER, MOVING_PLATFORM, TILE_SIZE, TIMED_CYCLE_SECONDS, UPGRADE_IDS,
} from '../src/data/constants.js';
import { createRun } from '../src/core/run.js';
import { advance, advanceUntil, eventTypes, GROUND, placeHero, startWorld } from './helpers/fixtures.js';

const solidsOf = ({ world }, type) => world.solids.filter((solid) => solid.type === type);
const devicesOf = ({ world }, type) => world.devices.filter((device) => device.type === type);
const count = (events, wanted) => eventTypes(events).filter((type) => type === wanted).length;
const CYCLE_STEPS = TIMED_CYCLE_SECONDS * 60;

test('la porta si apre solo con tutti i pulsanti premuti insieme, e resta aperta', () => {
  const game = startWorld(['.P.u...M..u......D...........T', GROUND]);
  const [door] = solidsOf(game, 'door');
  placeHero(game, 3, 9);
  assert.equal(count(advance(game, 5), 'buttonDown'), 1);
  assert.ok(door.active, 'un pulsante solo non basta');

  placeHero(game, 5, 9);
  const events = advanceUntil(game, ({ devices }) => devices[1].active, { right: true });
  assert.equal(count(events, 'buttonUp'), 1);
  assert.ok(door.active);
  advance(game, 40);
  placeHero(game, 3, 9);
  assert.equal(count(advance(game, 5), 'doorOpen'), 1);
  assert.equal(door.active, false);

  placeHero(game, 14, 9);
  advance(game, 5);
  assert.equal(door.active, false);
  advanceUntil(game, ({ status }) => status === 'levelComplete', { right: true });
});

test('la porta chiusa ferma l’eroe e i fiori', () => {
  const game = startWorld(['.P...D..r.u..................T', GROUND]);
  game.world.enemies[0].vx = 0.001;
  advance(game, 1, { throwPressed: true });
  advance(game, 120, { right: true });
  assert.equal(game.world.player.x + HERO.width, 5 * TILE_SIZE);
  assert.ok(game.world.enemies[0].alive);
});

test('la molla lancia molto più in alto di un salto, anche senza tenere premuto', () => {
  const game = startWorld(['.P.S.........................T', GROUND]);
  const startY = game.world.player.y;
  const events = advanceUntil(game, ({ player }) => player.vy < 0, { right: true });
  assert.equal(count(events, 'spring'), 1);
  let highestY = startY;
  advanceUntil(game, ({ player }) => { highestY = Math.min(highestY, player.y); return player.onGround; }, { right: true });
  assert.ok(startY - highestY > 6 * TILE_SIZE);
});

test('la piattaforma mobile trasporta l’eroe in orizzontale e in verticale', () => {
  for (const char of ['m', 'e']) {
    const game = startWorld(['.', '.', '.', `....${char}`, '.P...........................T', GROUND]);
    const [platform] = solidsOf(game, 'movingPlatform');
    placeHero(game, 4, 7);
    const offset = game.world.player.x - platform.x;
    for (let step = 0; step < CYCLE_STEPS * 2; step += 1) {
      advance(game, 1);
      assert.ok(game.world.player.onGround);
      assert.ok(Math.abs(game.world.player.y + HERO.height - platform.y) < 0.01);
      assert.ok(Math.abs(game.world.player.x - platform.x - offset) < 0.01);
    }
  }
});

test('la piattaforma mobile si ferma prima degli ostacoli e torna uguale a ogni ciclo', () => {
  const game = startWorld(['....m...#', '.', '.P...........................T', GROUND]);
  const [platform] = solidsOf(game, 'movingPlatform');
  assert.equal(platform.rangeX, 2 * TILE_SIZE);
  const open = startWorld(['....m....', '.', '.P...........................T', GROUND]);
  assert.equal(solidsOf(open, 'movingPlatform')[0].rangeX, MOVING_PLATFORM.horizontalRange);
  advance(game, 100);
  const { x } = platform;
  advance(game, CYCLE_STEPS);
  assert.ok(Math.abs(platform.x - x) < 0.01);
});

test('una piattaforma che sale non schiaccia contro il soffitto', () => {
  const game = startWorld(['.', '...####', '.', '.', '.', '...e', '.P...........................T', GROUND]);
  const [platform] = solidsOf(game, 'movingPlatform');
  placeHero(game, 3, 7);
  for (let step = 0; step < CYCLE_STEPS; step += 1) {
    advance(game, 1);
    assert.ok(game.world.player.y >= 5 * TILE_SIZE - 0.01);
  }
  assert.ok(platform.rangeY > 0);
});

test('la nuvola svanisce dopo il tocco, avvisa e poi ritorna', () => {
  const game = startWorld(['....n', '.P...........................T', GROUND]);
  const [cloud] = solidsOf(game, 'cloud');
  advance(game, 120);
  assert.ok(cloud.active, 'da sola non svanisce');
  placeHero(game, 4, 7);
  advance(game, 20);
  assert.ok(cloud.active && cloud.phase > 0);
  const events = advance(game, CLOUD.fadeTime * 60);
  assert.equal(count(events, 'cloudFade'), 1);
  assert.equal(cloud.active, false);
  advance(game, CLOUD.returnTime * 60);
  assert.ok(cloud.active);
});

test('gli arcobaleni si alternano con un attimo in comune e un preavviso', () => {
  const game = startWorld(['.x.y', '.P...........................T', GROUND]);
  const [x, y] = solidsOf(game, 'rainbow');
  let bothOn = 0;
  let previous = [x.active, y.active, x.phase, y.phase];
  for (let step = 0; step < CYCLE_STEPS * 2; step += 1) {
    advance(game, 1);
    assert.ok(x.active || y.active, 'mai spenti insieme');
    if (x.active && y.active) bothOn += 1;
    if (x.active !== previous[0]) assert.ok(previous[2] > 0.9);
    if (y.active !== previous[1]) assert.ok(previous[3] > 0.9);
    previous = [x.active, y.active, x.phase, y.phase];
  }
  assert.ok(bothOn > 0);
});

test('il laser ferisce solo da acceso, e avvisa prima di accendersi', () => {
  const game = startWorld(['.P..l........................T', GROUND]);
  const [laser] = devicesOf(game, 'laser');
  placeHero(game, 4, 9);
  const offSteps = Math.round((LASER.period - LASER.onTime) * 60);
  assert.equal(count(advance(game, offSteps - 2), 'hurt'), 0);
  assert.ok(laser.phase > 0.8);
  const events = advance(game, 4);
  assert.equal(events.find((event) => event.type === 'hurt').cause, 'laser');
  assert.equal(count(events, 'laserOn'), 1);
});

test('il tubo porta all’altro imbocco, una volta per pressione', () => {
  const game = startWorld(['.P..', '.', '.', '....1..............1.........T', GROUND]);
  const [entrance, exit] = devicesOf(game, 'pipe');
  placeHero(game, 4, 8);
  const events = advance(game, 60, { down: true });
  assert.equal(count(events, 'pipe'), 1);
  assert.equal(game.world.player.x + HERO.width / 2, exit.x + TILE_SIZE / 2);
  assert.equal(game.world.player.y + HERO.height, exit.y);
  advance(game, 1);
  advance(game, 1, { down: true });
  assert.equal(game.world.player.x + HERO.width / 2, entrance.x + TILE_SIZE / 2);
});

test('la lava costa una vita e riporta alla partenza, come una caduta', () => {
  const game = startWorld(['.P...........................T', `####VVV${'#'.repeat(23)}`, GROUND], {
    run: { ...createRun('occhiali'), upgrades: [UPGRADE_IDS.shield] },
  });
  const events = advanceUntil(game, ({ events: now }) => now.some((event) => event.type === 'hurt'), { right: true });
  assert.ok(events);
  assert.equal(game.world.events.find((event) => event.type === 'hurt').cause, 'lava');
  assert.ok(game.world.player.x < 3 * TILE_SIZE);
  assert.ok(game.world.player.shield, 'lo scudo non serve e non si consuma');
});

test('il paracadute evita la prima caduta, non la seconda', () => {
  const run = { ...createRun('occhiali'), upgrades: [UPGRADE_IDS.parachute] };
  const game = startWorld(['.P', '###..........................T'], { run });
  const fall = () => advanceUntil(game, ({ player }) => player.x < 3 * TILE_SIZE && player.invulnerable > 1.9, { right: true });
  fall();
  assert.equal(run.stats.livesLost, 0);
  advance(game, 1, { left: true });
  advanceUntil(game, () => run.stats.livesLost === 1, { right: true });
});

test('la calamita attira le monete vicine', () => {
  const run = { ...createRun('occhiali'), upgrades: [UPGRADE_IDS.coinMagnet] };
  const game = startWorld(['...o.......o', '.P...........................T', GROUND], { run });
  advance(game, 60);
  assert.equal(run.coins, 1);
});

test('in acqua ogni pressione è una bracciata e si affonda piano', () => {
  const game = startWorld(['.P...........................T', GROUND], { water: true });
  const { player } = game.world;
  const startY = player.y;
  let strokes = 0;
  for (let press = 0; press < 5; press += 1) {
    strokes += count(advance(game, 1, { jump: true, jumpPressed: true }), 'jump');
    advance(game, 20, { jump: true });
  }
  assert.equal(strokes, 5);
  assert.ok(startY - player.y > 4 * TILE_SIZE);
  let fastest = 0;
  advanceUntil(game, () => { fastest = Math.max(fastest, player.vy); return player.onGround; });
  assert.ok(fastest <= 150);

  for (let press = 0; press < 30; press += 1) advance(game, 10, { jump: true, jumpPressed: true });
  assert.ok(player.y >= 0, 'non si esce dalla superficie');
});

test('con poca gravità si salta più in alto e più a lungo', () => {
  const flight = (options) => {
    const game = startWorld(['.P...........................T', GROUND], options);
    const startY = game.world.player.y;
    let highestY = startY;
    advance(game, 1, { jump: true, jumpPressed: true });
    advanceUntil(game, ({ player }) => { highestY = Math.min(highestY, player.y); return player.onGround; }, { jump: true });
    return { height: startY - highestY, time: game.world.time };
  };
  const normal = flight({});
  const low = flight({ lowGravity: true });
  assert.ok(low.height > normal.height * 1.4);
  assert.ok(low.time > normal.time * 1.7);
});

test('il personaggio si accorge di chi è vicino e si presenta una volta sola', () => {
  const game = startWorld(['.P......N....................T', GROUND]);
  assert.equal(game.world.npc.id, 'pina');
  assert.equal(count(advance(game, 30), 'npcMet'), 0);
  const events = advanceUntil(game, ({ npc }) => npc.isNear, { right: true });
  assert.deepEqual(events.filter((event) => event.type === 'npcMet').map((event) => event.npcId), ['pina']);
  advanceUntil(game, ({ npc }) => !npc.isNear, { right: true });
  assert.equal(count(advanceUntil(game, ({ npc }) => npc.isNear, { left: true }), 'npcMet'), 0);
});
