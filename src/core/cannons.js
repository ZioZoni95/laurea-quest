// Cannoni: chi li tocca ci entra e viene sparato in alto a destra. In volo si può correggere la direzione.

import { CANNON, STEP_SECONDS } from '../data/constants.js';
import { emitEvent } from './events.js';
import { launchUpwards } from './hero.js';
import { movementFor } from './movement.js';
import { overlaps } from './physics.js';

const NO_CANNON = -1;

export function stepCannons(world) {
  const hero = world.player;
  if (hero.cannonTimeLeft > 0) {
    hero.cannonTimeLeft = Math.max(0, hero.cannonTimeLeft - STEP_SECONDS);
    if (hero.cannonTimeLeft === 0) shoot(world);
    return;
  }
  if (!hero.isCannonFlight) hero.cannonId = NO_CANNON;
  // In volo il cannone di partenza non lo riprende; un altro sì, così se ne possono concatenare.
  const cannon = world.devices.find((device) => (
    device.type === 'cannon' && device.id !== hero.cannonId && overlaps(hero, device)
  ));
  if (cannon) enter(world, cannon);
}

function enter(world, cannon) {
  const hero = world.player;
  Object.assign(hero, {
    x: cannon.x + (cannon.w - hero.w) / 2,
    y: cannon.y + cannon.h - hero.h,
    vx: 0,
    vy: 0,
    facing: 1,
    onGround: false,
    isCannonFlight: false,
    cannonId: cannon.id,
    cannonTimeLeft: CANNON.loadTime,
  });
  cannon.active = true;
}

function shoot(world) {
  const hero = world.player;
  const cannon = world.devices[hero.cannonId];
  cannon.active = false;
  launchUpwards(world, movementFor(world.level).cannonSpeedY);
  hero.vx = CANNON.speedX;
  hero.isCannonFlight = true;
  emitEvent(world, 'cannon', cannon);
}
