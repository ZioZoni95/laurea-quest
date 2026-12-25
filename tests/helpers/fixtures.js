// Piccoli mondi di prova, indipendenti dai livelli del gioco.

import { LEVEL_ROWS, TILE_SIZE } from '../../src/data/constants.js';
import { createRun } from '../../src/core/run.js';
import { createWorld, stepWorld } from '../../src/core/world.js';

const LEVEL_WIDTH = 30;
export const GROUND = '#'.repeat(LEVEL_WIDTH);

/** `lowerRows` sono le ultime righe della mappa: il resto si riempie di vuoto. */
export function buildLevel(lowerRows, options = {}) {
  const rows = lowerRows.map((row) => row.padEnd(LEVEL_WIDTH, '.'));
  while (rows.length < LEVEL_ROWS) rows.unshift('.'.repeat(LEVEL_WIDTH));
  return { id: 'prova', name: 'Prova', world: 1, stage: 1, theme: 'campus', difficulty: 1, objective: '', doubleJump: false, ice: false, ...options, rows };
}

export function startWorld(lowerRows, { run = createRun('occhiali'), ...levelOptions } = {}) {
  return { run, world: createWorld(buildLevel(lowerRows, levelOptions), run) };
}

export function inputOf(pressed = {}) {
  return { left: false, right: false, down: false, jump: false, jumpPressed: false, throwPressed: false, ...pressed };
}

/** Avanza di più passi con gli stessi comandi e restituisce tutti gli eventi. */
export function advance({ world, run }, steps, pressed = {}) {
  const events = [];
  for (let step = 0; step < steps; step += 1) {
    stepWorld(world, run, inputOf(pressed));
    events.push(...world.events);
  }
  return events;
}

export function pressJump(game) {
  return advance(game, 1, { jump: true, jumpPressed: true });
}

export function eventTypes(events) {
  return events.map((event) => event.type);
}

/** Avanza finché la condizione è vera; fallisce se non succede in tempo. */
export function advanceUntil(game, condition, pressed = {}, maxSteps = 1200) {
  const events = [];
  for (let step = 0; step < maxSteps; step += 1) {
    if (condition(game.world)) return events;
    events.push(...advance(game, 1, pressed));
  }
  throw new Error(`la condizione non si è verificata in ${maxSteps} passi`);
}

export function placeHero({ world }, col, row) {
  world.player.x = col * TILE_SIZE + (TILE_SIZE - world.player.w) / 2;
  world.player.y = (row + 1) * TILE_SIZE - world.player.h;
  Object.assign(world.player, { vx: 0, vy: 0, onGround: true });
}
