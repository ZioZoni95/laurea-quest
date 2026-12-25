// Boss: dati comuni, colpi subiti e contatto con l'eroe. I movimenti sono in bossPatterns.js.

import { BOSS, STEP_SECONDS, TILE_SIZE } from '../data/constants.js';
import { WORLDS, worldByNumber } from '../data/worlds.js';
import { afterBossHit, firstAction, stepPattern } from './bossPatterns.js';
import { emitEvent } from './events.js';
import { launchUpwards } from './hero.js';
import { hitHero, isStomping } from './heroDamage.js';
import { isFloorAt, isSolidAt, overlaps } from './physics.js';
import { recordBossDefeated } from './run.js';

const HURT_POSE_SECONDS = 0.5;

/** Il boss parte a terra, sulla casella "B", e si muove fin dove c'è pavimento senza muri. */
export function createBoss(world, position) {
  const definition = worldByNumber(world.level.world).boss;
  const y = position.y + TILE_SIZE - BOSS.height;
  const { minX, maxX } = findArena(world, position);
  const x = Math.max(minX, Math.min(position.x + (TILE_SIZE - BOSS.width) / 2, maxX));
  return {
    id: definition.id,
    pattern: definition.pattern,
    x,
    y,
    w: BOSS.width,
    h: BOSS.height,
    vx: 0,
    vy: 0,
    facing: -1,
    hits: 0, // colpi subiti
    maxHits: definition.hits,
    pose: 'idle',
    invulnerable: 0, // secondi rimasti
    alive: true,
    action: firstAction(definition.pattern),
    timer: 1.5, // secondi rimasti dell'azione in corso
    phase: 0, // 0-1: preavviso dell'attacco
    fade: 0, // 0-1: quanto è svanito chi si teletrasporta
    attackCount: 0,
    targetX: x,
    floorY: y,
    minX,
    maxX,
    intensity: intensityFor(world.level.world),
  };
}

function intensityFor(worldNumber) {
  return 1 + ((BOSS.maxIntensity - 1) * (worldNumber - 1)) / (WORLDS.length - 1);
}

function findArena(world, position) {
  const isWalkable = (x) => (
    x >= 0 && x < world.width &&
    isFloorAt(world, x, position.y + TILE_SIZE + 1) && !isSolidAt(world, x, position.y + 1)
  );
  let left = position.x;
  let right = position.x;
  while (isWalkable(left - 1)) left -= TILE_SIZE;
  while (isWalkable(right + TILE_SIZE)) right += TILE_SIZE;
  return { minX: left, maxX: right + TILE_SIZE - BOSS.width };
}

export function stepBoss(world) {
  const { boss } = world;
  if (!boss?.alive) return;
  boss.invulnerable = Math.max(0, boss.invulnerable - STEP_SECONDS);
  const { x, y } = boss;
  const isAttacking = stepPattern(world, boss);
  boss.x = Math.max(boss.minX, Math.min(boss.x, boss.maxX));
  boss.vx = (boss.x - x) / STEP_SECONDS;
  boss.vy = (boss.y - y) / STEP_SECONDS;
  if (boss.invulnerable > BOSS.invulnerableTime - HURT_POSE_SECONDS) boss.pose = 'hurt';
  else boss.pose = isAttacking ? 'attack' : 'idle';
}

/** Appena colpito, o mentre svanisce, il boss non subisce colpi e non fa male. */
export function isBossHittable(boss) {
  return boss.alive && boss.invulnerable === 0 && boss.fade === 0;
}

export function handleBossContact(world, run) {
  const { boss, player } = world;
  if (!boss || !isBossHittable(boss) || !overlaps(player, boss)) return;
  // Se il boss sta salendo, i piedi affondano di più nello stesso passo.
  const reachableTop = { y: boss.y - Math.min(0, boss.vy) * STEP_SECONDS };
  if (isStomping(player, reachableTop)) {
    hitBoss(world, run);
    launchUpwards(world, BOSS.stompBounceSpeed);
  } else if (boss.action !== 'rise') {
    // Chi risale in volo può sbucare da sotto una piattaforma: colpire da lì non sarebbe leale.
    hitHero(world, run, 'boss');
  }
}

export function hitBoss(world, run) {
  const { boss } = world;
  boss.hits += 1;
  boss.invulnerable = BOSS.invulnerableTime;
  emitEvent(world, 'bossHit', boss, { hits: boss.hits });
  if (boss.hits < boss.maxHits) {
    afterBossHit(boss);
    return;
  }
  boss.alive = false;
  world.enemyShots = [];
  world.goal.active = true;
  recordBossDefeated(run);
  emitEvent(world, 'bossDefeated', boss, { bossId: boss.id });
}
