// "Abbraccio amico": l'altro eroe arriva di corsa, abbraccia chi gioca e se ne va.

import { HERO, HUG, SCORE, STEP_SECONDS } from '../data/constants.js';
import { POWER_IDS } from '../data/powers.js';
import { hitBoss, isBossHittable } from './boss.js';
import { defeatEnemy } from './enemies.js';
import { emitEvent } from './events.js';
import { hasPower } from './run.js';

export function isHeroHugged(world) {
  return world.friend !== null && world.friend.time < HUG.arriveTime + HUG.holdTime;
}

export function stepHug(world, run, input) {
  if (world.friend === null) {
    if (canStartHug(world, run, input)) startHug(world, run);
    return;
  }
  const { friend } = world;
  friend.time += STEP_SECONDS;
  friend.x = friendX(world);
  friend.y = world.player.y;
  if (friend.time >= HUG.arriveTime && !friend.hasHugged) hug(world, run);
  if (friend.hasHugged && !friend.hasHitBoss) tryToHitBoss(world, run);
  if (friend.time >= HUG.arriveTime + HUG.holdTime + HUG.leaveTime) world.friend = null;
}

function canStartHug(world, run, input) {
  return Boolean(input.hugPressed) && hasPower(run, POWER_IDS.hug) && run.hugCharge >= 1 && world.player.cannonTimeLeft === 0;
}

function startHug(world, run) {
  const hero = world.player;
  run.hugCharge = 0;
  world.friend = {
    x: 0, y: hero.y, time: 0,
    side: hero.facing, // arriva da davanti
    hasHugged: false,
    hasHitBoss: false,
  };
  world.friend.x = friendX(world);
  Object.assign(hero, { vx: 0, vy: 0, dashTime: 0, isSlamming: false, isCannonFlight: false, wallSide: 0 });
  hero.invulnerable = Math.max(hero.invulnerable, HUG.protectionTime);
}

/** Di corsa verso l'eroe, fermo accanto a lui durante l'abbraccio, poi via da dove è venuto. */
function friendX({ player, friend }) {
  const leaving = friend.time - HUG.arriveTime - HUG.holdTime;
  const distance = Math.max(0, 1 - friend.time / HUG.arriveTime, leaving / HUG.leaveTime);
  return player.x + friend.side * (HERO.width * 0.8 + distance * HUG.runDistance);
}

function hug(world, run) {
  world.friend.hasHugged = true;
  run.score += SCORE.hug;
  emitEvent(world, 'hug', world.player);
  for (const enemy of world.enemies) {
    if (enemy.alive && isWithinReach(world, enemy)) defeatEnemy(world, run, enemy, 'hug');
  }
  world.enemyShots = [];
}

/** Il boss può essere intoccabile proprio in quel momento: si riprova finché l'amico è lì. */
function tryToHitBoss(world, run) {
  if (!world.boss || !isBossHittable(world.boss) || !isWithinReach(world, world.boss)) return;
  world.friend.hasHitBoss = true;
  hitBoss(world, run);
}

function isWithinReach({ player }, body) {
  const distanceX = body.x + body.w / 2 - player.x - player.w / 2;
  const distanceY = body.y + body.h / 2 - player.y - player.h / 2;
  return Math.hypot(distanceX, distanceY) <= HUG.radius;
}
