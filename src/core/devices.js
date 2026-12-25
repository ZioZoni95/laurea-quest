// Congegni fissi: pulsanti, molle, laser e tubi. Cannoni e leve hanno un file proprio.

import { BUTTON, CANNON, HERO, LASER, LEVER, PIPE, SPRING, STEP_SECONDS, TILE_SIZE, VIEW_WIDTH } from '../data/constants.js';
import { isBlock } from './blocks.js';
import { emitEvent } from './events.js';
import { launchUpwards } from './hero.js';
import { hitHero } from './heroDamage.js';
import { movementFor } from './movement.js';
import { isAreaFree, overlaps } from './physics.js';
import { stepLevers } from './toggleWalls.js';

const SIZES = {
  button: BUTTON,
  spring: SPRING,
  laser: LASER,
  pipe: PIPE,
  cannon: CANNON,
  lever: LEVER,
};
const PIPE_TOP_TOLERANCE = 1;

/** Il congegno è centrato nella casella e appoggiato al suo fondo. link: numero del tubo. */
export function createDevice(id, type, position, link = null) {
  const { width, height } = SIZES[type];
  return {
    id,
    type,
    x: position.x + (TILE_SIZE - width) / 2,
    y: position.y + TILE_SIZE - height,
    w: width,
    h: height,
    active: false,
    phase: 0,
    link,
    isTouched: false, // solo per le leve
  };
}

export function stepDevices(world, run, input) {
  if (!input.down) world.player.isDownUsed = false;
  if (world.devices.length === 0) return;
  stepButtons(world);
  for (const device of world.devices) if (device.type === 'spring') stepSpring(world, device);
  stepLasers(world, run);
  stepLevers(world);
  if (input.down) enterPipe(world);
}

// ---- Pulsanti e porte ----

function stepButtons(world) {
  const buttons = world.devices.filter((device) => device.type === 'button');
  if (buttons.length === 0) return;
  for (const button of buttons) {
    const isPressed = isPressedDown(world, button);
    if (isPressed !== button.active) emitEvent(world, isPressed ? 'buttonDown' : 'buttonUp', button);
    button.active = isPressed;
  }
  if (buttons.every((button) => button.active)) openDoors(world);
}

function isPressedDown(world, button) {
  if (overlaps(world.player, button)) return true;
  return world.solids.some((solid) => isBlock(solid) && solid.active && overlaps(solid, button));
}

function openDoors(world) {
  const closedDoors = world.solids.filter((solid) => solid.type === 'door' && solid.active);
  if (closedDoors.length === 0) return;
  for (const door of closedDoors) door.active = false;
  emitEvent(world, 'doorOpen', closedDoors[0]);
}

// ---- Molle ----

function stepSpring(world, spring) {
  const hero = world.player;
  spring.phase = Math.max(0, spring.phase - STEP_SECONDS / SPRING.animationTime);
  const isLanding = (hero.vy > 0 || hero.onGround) && overlaps(hero, spring);
  if (isLanding) {
    launchUpwards(world, movementFor(world.level).springSpeed);
    spring.phase = 1;
    emitEvent(world, 'spring', spring);
  }
  spring.active = spring.phase > 0;
}

// ---- Laser: tutti accesi e spenti insieme ----

function stepLasers(world, run) {
  const lasers = world.devices.filter((device) => device.type === 'laser');
  if (lasers.length === 0) return;
  const wereOn = lasers[0].active;
  for (const laser of lasers) stepLaser(world, run, laser);
  if (!wereOn && lasers[0].active) announceLasers(world, lasers);
}

function stepLaser(world, run, laser) {
  const secondsToOn = LASER.period - LASER.onTime - (world.time % LASER.period);
  laser.active = secondsToOn <= 0;
  laser.phase = laser.active ? 0 : Math.max(0, 1 - secondsToOn / LASER.warningTime);
  if (laser.active && overlaps(world.player, laser)) hitHero(world, run, 'laser');
}

/** Un solo evento all'accensione, dal laser più vicino e solo se si vede: serve al suono. */
function announceLasers(world, lasers) {
  const distanceTo = (laser) => Math.abs(laser.x - world.player.x);
  const nearest = lasers
    .filter((laser) => distanceTo(laser) < VIEW_WIDTH / 2)
    .sort((a, b) => distanceTo(a) - distanceTo(b))[0];
  if (nearest) emitEvent(world, 'laserOn', nearest);
}

// ---- Tubi ----

function enterPipe(world) {
  const hero = world.player;
  if (hero.isDownUsed || !hero.onGround) return;
  const entrance = world.devices.find((device) => device.type === 'pipe' && isStandingOn(hero, device));
  if (!entrance) return;
  const exit = world.devices.find((device) => (
    device.type === 'pipe' && device.link === entrance.link && device !== entrance
  ));
  const arrival = { x: exit.x + (exit.w - HERO.width) / 2, y: exit.y - HERO.height, w: hero.w, h: hero.h };
  if (!isAreaFree(world, arrival)) return; // un blocco sopra l'uscita la chiude

  emitEvent(world, 'pipe', entrance, { toX: exit.x + exit.w / 2, toY: exit.y });
  Object.assign(hero, { x: arrival.x, y: arrival.y, vx: 0, vy: 0, isDownUsed: true });
}

function isStandingOn(hero, pipe) {
  const centreX = hero.x + hero.w / 2;
  const isOnTop = Math.abs(hero.y + hero.h - pipe.y) <= PIPE_TOP_TOLERANCE;
  return isOnTop && centreX >= pipe.x && centreX <= pipe.x + pipe.w;
}
