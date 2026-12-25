import assert from 'node:assert/strict';
import test from 'node:test';
import { BOSS, FLOWERS, HERO, SCORE, TILE_SIZE } from '../src/data/constants.js';
import { WORLDS } from '../src/data/worlds.js';
import { createRun } from '../src/core/run.js';
import { advance, advanceUntil, eventTypes, GROUND, placeHero, startWorld } from './helpers/fixtures.js';

const ARENA = ['.....f', '....===', '.', '.', '.P................B......T....', GROUND];

function startBoss(world = 1, run = createRun('occhiali')) {
  return startWorld(ARENA, { run, world, stage: 'boss', doubleJump: true });
}

/** Lascia cadere l'eroe sulla testa del boss. */
function stomp(game) {
  const { boss, player } = game.world;
  Object.assign(player, { x: boss.x + boss.w / 2 - HERO.width / 2, y: boss.y - HERO.height - 10, vx: 0, vy: 300, onGround: false });
  return advance(game, 4);
}

test('il traguardo compare solo dopo aver sconfitto il boss', () => {
  const game = startBoss();
  const { boss, goal } = game.world;
  assert.equal(goal.active, false);
  let events = [];
  for (let hit = 1; hit <= boss.maxHits; hit += 1) {
    events = stomp(game);
    assert.equal(events.find((event) => event.type === 'bossHit').hits, hit);
    boss.invulnerable = 0;
  }
  assert.equal(events.find((event) => event.type === 'bossDefeated').bossId, 'gufo');
  assert.equal(boss.alive, false);
  assert.ok(goal.active);
  assert.ok(game.run.score >= SCORE.boss);
  placeHero(game, 25, 9);
  assert.ok(eventTypes(advance(game, 2)).includes('levelComplete'));
});

test('dopo un colpo il boss è invulnerabile per poco e non fa male', () => {
  const game = startBoss();
  const { boss } = game.world;
  assert.ok(eventTypes(stomp(game)).includes('bossHit'));
  assert.ok(game.world.player.vy < 0, 'l’eroe rimbalza via');
  assert.equal(boss.pose, 'hurt');
  assert.ok(!eventTypes(stomp(game)).some((type) => type === 'bossHit' || type === 'hurt'));
  advance(game, 1);
  assert.equal(boss.hits, 1);
  assert.ok(boss.invulnerable < BOSS.invulnerableTime);
});

test('anche i fiori colpiscono il boss', () => {
  const game = startBoss(3); // resta a terra
  placeHero(game, 13, 9);
  const events = advance(game, 1, { throwPressed: true });
  events.push(...advanceUntil(game, ({ boss }) => boss.hits === 1));
  assert.ok(eventTypes(events).includes('throw'));
});

test('toccare il boss di lato costa una vita', () => {
  const game = startBoss(3);
  placeHero(game, 14, 9);
  const hurt = advance(game, 60, { right: true }).find((event) => event.type === 'hurt');
  assert.equal(hurt.cause, 'boss');
});

test('nell’arena i fiori ricompaiono, ma solo a chi ne ha pochi', () => {
  const collectAgain = (flowers) => {
    const game = startBoss(3, { ...createRun('occhiali'), flowers });
    const [pickup] = game.world.pickups;
    pickup.taken = true;
    game.world.player.invulnerable = 60;
    advance(game, 60 * 6);
    return !pickup.taken;
  };
  assert.equal(collectAgain(0), true);
  assert.equal(collectAgain(FLOWERS.initial), false);
});

test('dopo una caduta si riparte dall’inizio e il boss conserva i colpi subiti', () => {
  const game = startBoss();
  stomp(game);
  Object.assign(game.world.player, { y: game.world.height + 1, vy: 0 });
  assert.ok(eventTypes(advance(game, 1)).includes('hurt'));
  assert.ok(game.world.player.x < 3 * TILE_SIZE);
  assert.equal(game.world.boss.hits, 1);
});

for (const world of WORLDS) {
  test(`${world.boss.name}: ogni attacco è preannunciato e resta nell’arena`, () => {
    const game = startBoss(world.number);
    const { boss, player } = game.world;
    let attacks = 0;
    let warningSteps = 0;
    for (let step = 0; step < 60 * 60; step += 1) {
      player.invulnerable = 2; // qui interessa solo il boss
      const events = advance(game, 1);
      assert.ok(boss.x >= 0 && boss.x + boss.w <= game.world.width);
      assert.ok(boss.y <= boss.floorY && boss.y >= 0);
      if (eventTypes(events).includes('bossAttack')) {
        attacks += 1;
        assert.ok(warningSteps >= 0.35 * 60, `preavviso di ${warningSteps} passi`);
      }
      warningSteps = boss.phase > 0 ? warningSteps + 1 : 0;
      if (boss.phase > 0) assert.equal(boss.pose, 'attack');
    }
    assert.ok(attacks >= 8, `attacchi in un minuto: ${attacks}`);
  });
}

test('nei mondi alti i boss sono più veloci', () => {
  assert.equal(startBoss(1).world.boss.intensity, 1);
  assert.equal(startBoss(WORLDS.length).world.boss.intensity, BOSS.maxIntensity);
});
