import assert from 'node:assert/strict';
import test from 'node:test';
import { ENEMY_BEHAVIORS, HERO, TILE_SIZE } from '../src/data/constants.js';
import { advance, advanceUntil, eventTypes, GROUND, placeHero, startWorld } from './helpers/fixtures.js';

const MINE = { world: 5 }; // ha tutti i caratteri tranne "j"
const patrolLimit = (behavior) => ENEMY_BEHAVIORS[behavior].patrolDistance + 2;

test('il tipo di nemico dipende dal mondo, il comportamento dal carattere', () => {
  const { world } = startWorld(['.P...r.b.s.q.................T', GROUND], MINE);
  assert.deepEqual(world.enemies.map(({ type, behavior }) => [type, behavior]), [
    ['mole', 'walker'], ['caveBat', 'flyer'], ['dynamiter', 'shooter'], ['armadillo', 'armored'],
  ]);
  assert.throws(() => startWorld(['.P.s.........................T', GROUND]), /non ha nemici/);
});

test('chi salta avvisa, resta vicino a casa e non cade nei buchi', () => {
  const game = startWorld(['.P........j.........j........T', `${'#'.repeat(12)}..${'#'.repeat(5)}.#.#.#######.`]);
  const jumps = game.world.enemies.map(() => 0);
  let previousPhases = [0, 0];
  for (let step = 0; step < 1800; step += 1) {
    advance(game, 1);
    game.world.enemies.forEach((enemy, index) => {
      assert.ok(enemy.alive);
      assert.ok(Math.abs(enemy.x - enemy.homeX) <= patrolLimit('jumper'));
      const hasJustJumped = enemy.vy < 0 && previousPhases[index] > 0;
      if (hasJustJumped) {
        assert.ok(previousPhases[index] > 0.9, 'preavviso completo');
        jumps[index] += 1;
      }
    });
    previousPhases = game.world.enemies.map((enemy) => enemy.phase);
  }
  assert.ok(jumps.every((count) => count > 8));
});

test('chi spara avvisa, colpisce chi sta fermo e si evita con un salto', () => {
  const shootAt = (reaction) => {
    const game = startWorld(['.P.....s.....................T', GROUND], MINE);
    const [shooter] = game.world.enemies;
    advanceUntil(game, () => shooter.phase > 0);
    assert.equal(game.world.enemyShots.length, 0);
    const events = advanceUntil(game, (world) => world.enemyShots.length > 0);
    assert.ok(eventTypes(events).includes('enemyShot'));
    const [shot] = game.world.enemyShots;
    advanceUntil(game, ({ player }) => shot.x - player.x - HERO.width < 50);
    return advance(game, 60, reaction(game));
  };
  const hurt = (events) => events.find((event) => event.type === 'hurt')?.cause;
  assert.equal(hurt(shootAt(() => ({}))), 'shot');
  assert.equal(hurt(shootAt((game) => { advance(game, 1, { jump: true, jumpPressed: true }); return { jump: true }; })), undefined);
});

test('chi è lontano non viene preso di mira e i muri fermano i colpi', () => {
  const far = startWorld(['.P.............s.............T', GROUND], MINE);
  assert.ok(!eventTypes(advance(far, 600)).includes('enemyShot'));
  const covered = startWorld(['.P..C.s......................T', GROUND], MINE);
  assert.ok(!eventTypes(advance(covered, 600)).includes('hurt'));
});

test('il corazzato resiste al salto ma non ai fiori', () => {
  const game = startWorld(['.P...q.......................T', GROUND], MINE);
  const [enemy] = game.world.enemies;
  enemy.vx = 0.001;
  placeHero(game, 5, 6);
  game.world.player.onGround = false;
  const events = advance(game, 60);
  assert.ok(eventTypes(events).includes('armorBlocked'));
  assert.ok(enemy.alive);
  assert.ok(!eventTypes(events).includes('hurt'));

  placeHero(game, 2, 9);
  game.world.player.facing = 1;
  advance(game, 1, { throwPressed: true });
  const defeat = advance(game, 60).find((event) => event.type === 'enemyDefeated');
  assert.deepEqual([defeat.enemyType, defeat.behavior, defeat.method], ['armadillo', 'armored', 'flower']);
});

test('chi cammina non attraversa i blocchi e non entra nella lava', () => {
  const game = startWorld(['.P..M..r.....................T', `${'#'.repeat(10)}VV${'#'.repeat(18)}`]);
  const [enemy] = game.world.enemies;
  for (let step = 0; step < 900; step += 1) {
    advance(game, 1);
    assert.ok(enemy.x >= 5 * TILE_SIZE - 1.5 && enemy.x + enemy.w <= 10 * TILE_SIZE + 1.5);
  }
});
