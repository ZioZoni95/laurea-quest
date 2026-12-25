// Un livello in corso e il suo avanzamento a passo fisso.

import { STEP_SECONDS, TILE_SIZE, VIEW_WIDTH } from '../data/constants.js';
import { handleBossContact, stepBoss } from './boss.js';
import { shouldStepSurroundings, stepCalm } from './calm.js';
import { stepCannons } from './cannons.js';
import { carryOnConveyors } from './conveyors.js';
import { stepDevices } from './devices.js';
import { handleEnemyContact, stepEnemies } from './enemies.js';
import { stepEnemyShots } from './enemyShots.js';
import { emitEvent } from './events.js';
import { stepHero } from './hero.js';
import { handleFall, hitHero, stepSpareShield } from './heroDamage.js';
import { isHeroHugged, stepHug } from './hug.js';
import { stepLevelReset } from './levelReset.js';
import { openTouchedLock } from './locks.js';
import { stepSolids } from './movingSolids.js';
import { stepNpc, stepVillage } from './npc.js';
import { overlaps, tileAt } from './physics.js';
import { stepPickups } from './pickups.js';
import { stepProjectiles } from './projectiles.js';
import { buildWorld } from './worldBuilder.js';

export { tileAt };

// L'eroe sta un po' a sinistra del centro, per vedere meglio cosa arriva.
const CAMERA_HERO_POSITION = 0.42;

/**
 * ownedPieces: id dei pezzi di missione già presi (progress.pieces).
 * npcStates: solo per il villaggio, da villageNpcStates(progress).
 */
export function createWorld(level, run, { ownedPieces = new Set(), npcStates = {} } = {}) {
  const world = buildWorld(level, run, { ownedPieces, npcStates });
  updateCamera(world);
  return world;
}

/** Avanza di 1/60 s. Gli eventi del passo restano in world.events fino alla chiamata successiva. */
export function stepWorld(world, run, input) {
  world.events = [];
  if (world.status !== 'playing') return;

  // Durante la calma world.time rallenta con il mondo; il cronometro del livello no.
  run.stats.levelTime += STEP_SECONDS;
  stepCalm(world, run, input);
  const isMoving = shouldStepSurroundings(world);

  // Prima si muove il pavimento, poi chi ci sta sopra.
  if (isMoving) {
    world.time += STEP_SECONDS;
    stepSolids(world);
    carryOnConveyors(world);
  }
  stepSpareShield(world);
  stepCannons(world);
  stepHug(world, run, input);
  if (!isHeroHugged(world)) stepHero(world, run, input);
  stepDevices(world, run, input);
  openTouchedLock(world);
  stepLevelReset(world, input);
  if (isMoving) {
    stepEnemies(world);
    stepBoss(world);
    stepEnemyShots(world, run);
  }
  stepProjectiles(world, run);
  stepPickups(world, run);
  stepNpc(world);
  stepVillage(world, input);
  activateCheckpoint(world);
  handleEnemyContact(world, run, input);
  handleBossContact(world, run);
  handleBooksContact(world, run);
  // Un colpo nello stesso passo può aver già chiuso la partita.
  if (world.status === 'playing') handleFall(world, run);
  if (world.status === 'playing') handleGoal(world);
  updateCamera(world);
}

function activateCheckpoint(world) {
  const { checkpoint, player } = world;
  if (!checkpoint || checkpoint.active) return;
  // Basta superarne la colonna, anche in volo, per non perderlo saltandolo.
  if (player.x + player.w < checkpoint.x) return;
  checkpoint.active = true;
  emitEvent(world, 'checkpoint', { ...checkpoint, w: TILE_SIZE, h: TILE_SIZE });
}

function handleBooksContact(world, run) {
  if (world.hazards.some((hazard) => overlaps(world.player, hazard))) hitHero(world, run, 'books');
}

function handleGoal(world) {
  if (!world.goal.active || !overlaps(world.player, world.goal)) return;
  world.status = 'levelComplete';
  emitEvent(world, 'levelComplete', world.goal);
}

function updateCamera(world) {
  const { player } = world;
  const target = player.x + player.w / 2 - VIEW_WIDTH * CAMERA_HERO_POSITION;
  const maximum = Math.max(0, world.width - VIEW_WIDTH);
  world.camera.x = Math.max(0, Math.min(target, maximum));
}
