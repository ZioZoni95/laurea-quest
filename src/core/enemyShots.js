// Colpi sparati da nemici e boss.

import { ENEMY_SHOT, STEP_SECONDS } from '../data/constants.js';
import { hasLanded, moveProjectile } from './ballistics.js';
import { emitEvent } from './events.js';
import { hitHero } from './heroDamage.js';
import { overlaps } from './physics.js';

export function addEnemyShot(world, { centreX, centreY, vx, vy = 0, gravity = 0 }) {
  const { size, lifeTime } = ENEMY_SHOT;
  const shot = { type: 'shot', x: centreX - size / 2, y: centreY - size / 2, w: size, h: size, vx, vy, gravity, lifeLeft: lifeTime };
  world.enemyShots.push(shot);
  emitEvent(world, 'enemyShot', shot);
}

export function stepEnemyShots(world, run) {
  world.enemyShots = world.enemyShots.filter((shot) => {
    moveProjectile(shot, shot.gravity);
    shot.lifeLeft -= STEP_SECONDS;
    if (world.player.invulnerable === 0 && world.player.dashTime === 0 && overlaps(shot, world.player)) {
      hitHero(world, run, 'shot');
      return false;
    }
    return shot.lifeLeft > 0 && !hasLanded(world, shot);
  });
}
