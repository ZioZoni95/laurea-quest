// Giocatore automatico volutamente semplice: tiene le distanze, salta ciò che arriva e colpisce il boss
// quando può. Se vince lui, può vincere anche chi non è esperto.

import { beginLevel, createRun } from '../../src/core/run.js';
import { createWorld, stepWorld } from '../../src/core/world.js';
import { LEVELS } from '../../src/data/levels.js';

const SAFE_DISTANCE = 230;
const JUMP_DISTANCE = 190;
const SHOT_REACTION_DISTANCE = 105;
const EDGE = 90;
const SIDESTEPS = [-270, -90, 90, 270]; // a metà fra i colpi di un lancio triplo

/**
 * Più sfide con le vite iniziali e senza poteri: ogni volta l'eroe si muove per un tempo diverso prima di cominciare,
 * perché un solo combattimento può riuscire, o fallire, per caso.
 */
export function fightBossFromManyStarts(level, { fights = 6 } = {}) {
  return Array.from({ length: fights }, (_, index) => {
    const run = createRun('occhiali', { levelIndex: LEVELS.indexOf(level) });
    beginLevel(run);
    const world = createWorld(level, run);
    for (let step = 0; step < index * 13; step += 1) stepWorld(world, run, walk(index % 2));
    return fightBoss(world, run);
  });
}

export function describeFights(results) {
  const longest = Math.max(...results.map(({ seconds }) => seconds));
  const mostLost = Math.max(...results.map(({ livesLost }) => livesLost));
  return `${results.filter(({ hasWon }) => hasWon).length} vittorie su ${results.length}, al massimo ${longest.toFixed(0)} s e ${mostLost} vite perse`;
}

/** Gioca finché vince, perde o scade il tempo. Restituisce { hasWon, seconds, livesLost }. */
export function fightBoss(world, run, { maxSeconds = 240, useFlowers = true } = {}) {
  while (world.boss.alive && world.status === 'playing' && world.time < maxSeconds) {
    stepWorld(world, run, chooseInput(world, run, useFlowers));
  }
  return { hasWon: !world.boss.alive, seconds: world.time, livesLost: run.stats.livesLost };
}

function chooseInput(world, run, useFlowers) {
  const { player: hero, boss } = world;
  const offset = boss.x + boss.w / 2 - hero.x - hero.w / 2;
  const distance = Math.abs(offset);
  const towards = Math.sign(offset) || 1;
  const isOnGround = boss.y >= boss.floorY - 1;
  const isVulnerable = boss.invulnerable === 0 && boss.fade === 0;

  if (world.level.water) return swim(world, isVulnerable, offset);
  if (!hero.onGround) return steer(hero, isVulnerable && hero.y + hero.h < boss.y + 20 ? offset : airEscape(world, offset));
  // Da una piattaforma non si vede bene chi c'è sotto: si scende dalla parte lontana dal boss.
  const isOnPlatform = hero.y + hero.h < boss.floorY + boss.h - 1;
  if (isOnPlatform) return walk(escapeDirection(world, boss.x + boss.w / 2));
  if (isShotArriving(world)) return jump(0);

  if (boss.action === 'charge') return distance < JUMP_DISTANCE ? jump(towards) : walk(0);
  if (isLobbing(world)) return walk(sidestepDirection(world));
  // Durante il preavviso il bersaglio è già deciso: come chi gioca, ci si toglie da lì.
  const isAimingFromAbove = boss.action === 'aim' && !isOnGround;
  if (boss.action === 'dive' || boss.action === 'jump' || isAimingFromAbove) return walk(escapeDirection(world, boss.targetX + boss.w / 2));
  if (useFlowers && run.flowers > 0 && isVulnerable && isOnGround && distance > 120) {
    return hero.facing === towards ? { ...walk(0), throwPressed: true } : walk(towards);
  }
  if (isVulnerable && isOnGround && boss.action !== 'aim') return distance < 150 ? jump(towards) : walk(towards);
  return distance < SAFE_DISTANCE ? walk(escapeDirection(world, boss.x + boss.w / 2)) : walk(0);
}

/** In acqua si tiene sopra il boss e, quando può colpirlo, si lascia affondare sulla sua testa. */
function swim(world, isVulnerable, offset) {
  const { player: hero, boss } = world;
  const height = boss.y - hero.y - hero.h;
  const isAbove = Math.abs(offset) < 60;
  if (isVulnerable && isAbove && height > 0) return walk(Math.abs(offset) < 12 ? 0 : Math.sign(offset));
  const needsStroke = height < 50 && hero.vy > -100;
  const direction = height > 20 ? Math.sign(offset) : escapeDirection(world, boss.x + boss.w / 2);
  return needsStroke ? jump(direction) : walk(direction);
}

/** Si allontana dal punto, ma non si chiude in un angolo. */
function escapeDirection({ player, width }, dangerX) {
  const centre = player.x + player.w / 2;
  const away = Math.sign(centre - dangerX) || 1;
  const isCornered = away > 0 ? centre > width - EDGE : centre < EDGE;
  if (isCornered) return Math.abs(centre - dangerX) > 130 ? 0 : -away;
  return away;
}

/** Un boss che lancia ad arco sta mirando, o i suoi colpi sono in volo. */
function isLobbing({ boss, enemyShots }) {
  return (boss.pattern === 'thrower' && boss.action === 'aim') || enemyShots.some((shot) => shot.gravity > 0);
}

/** Si mette di lato al bersaglio, fra un colpo e l'altro, senza passare addosso al boss. */
function sidestepDirection({ player, boss, width }) {
  const centre = player.x + player.w / 2;
  const bossCentre = boss.x + boss.w / 2;
  const isReachable = (x) => (
    x > EDGE / 2 && x < width - EDGE / 2
    && Math.abs(x - bossCentre) > boss.w && Math.sign(x - bossCentre) === Math.sign(centre - bossCentre)
  );
  const places = SIDESTEPS.map((distance) => boss.targetX + distance).filter(isReachable);
  if (places.length === 0) return escapeDirection({ player, width }, bossCentre);
  const nearest = places.reduce((best, x) => (Math.abs(x - centre) < Math.abs(best - centre) ? x : best));
  return Math.abs(nearest - centre) < 12 ? 0 : Math.sign(nearest - centre);
}

function airEscape({ player }, offset) {
  return Math.abs(offset) < 130 ? -offset : player.vx;
}

function isShotArriving({ player, enemyShots }) {
  const centre = player.x + player.w / 2;
  return enemyShots.some((shot) => (
    shot.gravity === 0 && shot.y + shot.h > player.y && Math.abs(shot.x - centre) < SHOT_REACTION_DISTANCE && (centre - shot.x) * shot.vx > 0
  ));
}

function steer(hero, offset) {
  const direction = Math.abs(offset) < 12 ? 0 : Math.sign(offset);
  return { ...walk(direction), jump: true };
}

function walk(direction) {
  return { left: direction < 0, right: direction > 0, down: false, jump: false, jumpPressed: false, throwPressed: false };
}

function jump(direction) {
  return { ...walk(direction), jump: true, jumpPressed: true };
}
