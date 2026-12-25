// Ricerche automatiche sui livelli, basate sulla vera stepWorld.
//
// Due fasi: exploreLevel visita ogni posizione raggiungibile senza nemici (pura geometria) e misura
// quante mosse mancano al traguardo; findWayToGoal usa quelle misure per attraversare il livello vero.
// Nei livelli di logica le disposizioni dei blocchi sono troppe per provarle tutte: si esplora solo
// attorno alla soluzione registrata (che si trova con puzzle-search.js).

import { isBlock } from '../../src/core/blocks.js';
import { hasSomethingToReset } from '../../src/core/levelReset.js';
import { PIPE, STEP_SECONDS, TILE_SIZE, TIMED_CYCLE_SECONDS } from '../../src/data/constants.js';
import { beginLevel, createRun } from '../../src/core/run.js';
import { createWorld, stepWorld } from '../../src/core/world.js';
import { cloneRun, cloneWorld } from './clone-world.js';
import { applyMove, formatSolution, parseSolution } from './moves.js';
import { createPriorityQueue } from './priority-queue.js';

const STEPS_PER_MOVE = 8;
const BASE_MOVES = [
  { right: true },
  { right: true, jump: true },
  { right: true, jump: true, pressJump: true },
  {},
  { jump: true, pressJump: true },
  { left: true },
  { left: true, jump: true },
  { left: true, jump: true, pressJump: true },
].map((move) => ({ ...move, steps: STEPS_PER_MOVE }));
const ENTER_PIPE = { down: true, steps: STEPS_PER_MOVE };
export const RESET_PUZZLE = { down: true, steps: 61 };

const CELL_SIZE = 24;
const TIME_BUCKETS = 8;
const SPEED_BUCKET = 200; // px/s: fermo o piano, di corsa verso destra, di corsa verso sinistra
const SPEED_BUCKETS = 3;
const CLOUD_REACH = 100;
const TIMED_REACH = 200; // px entro cui conta a che punto del ciclo sono piattaforme e laser
const DEFAULT_MAX_STATES = 250_000;
const SETTLED_STEPS = 20;

const BEAM_WIDTHS = [24, 120];
const MAX_LEVEL_SECONDS = 150;
const LIFE_COST_MOVES = 25;
const UNKNOWN_DISTANCE = 1_000_000;

// ---- Situazioni equivalenti ----

/** Due mondi con la stessa chiave si considerano la stessa situazione. */
export function situationKey(world) {
  const { x, y, vx, vy, onGround, airJumpAvailable, isCannonFlight, cannonTimeLeft } = world.player;
  const verticalPhase = onGround ? 'g' : Math.round(vy / 250);
  // In volo dal cannone conta anche la velocità orizzontale: dice dove si atterra.
  const cannon = isCannonFlight ? `v${Math.round(vx / 150)}` : loadingKey(cannonTimeLeft);
  return `${Math.round(x / CELL_SIZE)},${Math.round(y / CELL_SIZE)},${verticalPhase},${airJumpAvailable ? 1 : 0},${cannon}${devicesKey(world)}`;
}

/** Come situationKey, ma distingue anche chi va di corsa, in un verso o nell'altro. */
export function preciseSituationKey(world) {
  return `${situationKey(world)}/${Math.round(world.player.vx / SPEED_BUCKET)}`;
}

/** Dentro il cannone l'eroe è fermo: senza il tempo, aspettare sembrerebbe non avere effetto. */
function loadingKey(cannonTimeLeft) {
  return cannonTimeLeft > 0 ? `carica${Math.ceil(cannonTimeLeft * 10)}` : '';
}

function positionKey({ player }) {
  return `${Math.round(player.x / CELL_SIZE)},${Math.round(player.y / CELL_SIZE)}`;
}

function devicesKey(world) {
  let key = world.player.pushTime > 0 ? 'spinge' : '';
  let isDoorOpen = false;
  if (world.isLeverPulled) key += 'leva';
  for (const pickup of world.pickups) if (pickup.type === 'key' && pickup.taken) key += `a${pickup.id}`;
  let isNearTimed = world.devices.some((device) => device.type === 'laser' && isNear(world, device));
  for (const solid of world.solids) {
    switch (solid.type) {
      case 'block':
      case 'slidingBlock':
        key += blockKey(solid);
        break;
      case 'cloud':
        if (!solid.active && isNear(world, solid, CLOUD_REACH)) key += `n${solid.id}`;
        break;
      case 'door':
        isDoorOpen = !solid.active;
        break;
      case 'lock':
        if (!solid.active && solid.id === solid.group) key += `K${solid.group}`;
        break;
      case 'toggleWall': // dipende dalla leva, già nella chiave
        break;
      case 'fragile':
        if (!solid.active) key += `F${solid.id}`;
        break;
      default: // piattaforme mobili e arcobaleni
        isNearTimed ||= isNear(world, solid);
    }
  }
  if (isDoorOpen) key += 'aperta';
  return isNearTimed ? key + timeBucket(world) : key;
}

/** Disposizione dei blocchi e delle porte. */
export function blocksKey(world) {
  return world.solids.map((solid) => {
    if (isBlock(solid)) return blockKey(solid);
    return solid.type === 'door' && !solid.active ? 'aperta' : '';
  }).join('');
}

export function blockKey(block) {
  const cell = `${Math.round(block.x / block.w)}.${Math.round(block.y / block.h)}`;
  // A metà di uno spostamento conta la posizione precisa, o la spinta sembrerebbe non avere effetto.
  const slide = block.x === block.targetX ? '' : `>${Math.round(block.x / 12)}`;
  return `${cell}${slide}${block.active ? '' : '!'};`;
}

function isNear(world, body, reach = TIMED_REACH) {
  const left = (body.homeX ?? body.x) - reach;
  const right = (body.homeX ?? body.x) + (body.rangeX ?? 0) + body.w + reach;
  return world.player.x + world.player.w > left && world.player.x < right;
}

function timeBucket(world) {
  return `t${Math.floor(((world.time % TIMED_CYCLE_SECONDS) / TIMED_CYCLE_SECONDS) * TIME_BUCKETS)}`;
}

export function movesFrom(world) {
  const { player } = world;
  if (!player.onGround) return BASE_MOVES;
  const moves = [...BASE_MOVES];
  const isOnPipe = world.devices.some((device) => (
    device.type === 'pipe' && Math.abs(player.y + player.h - device.y) < 1 && Math.abs(player.x - device.x) < PIPE.width
  ));
  if (isOnPipe) moves.push(ENTER_PIPE);
  if (hasSomethingToReset(world)) moves.push(RESET_PUZZLE);
  return moves;
}

// ---- Fase 1: esplorazione senza nemici ----

/**
 * Restituisce:
 * - unreachable: oggetti che non si riescono a prendere;
 * - isGoalReachable, isTruncated (troppe situazioni: l'esito è parziale);
 * - deadEnds: posizioni a terra da cui non si può più arrivare al traguardo;
 * - distances: mosse mancanti al traguardo, per findWayToGoal.
 *
 * solution (testo): nei livelli di logica si parte da ogni disposizione dei blocchi in cui la soluzione
 * si ferma, e i blocchi restano fermi.
 * isFragileBroken: come se le casse fragili fossero già rotte, cioè con i poteri.
 *
 * Per ogni situazione si prova un solo mondo, e di solito la velocità orizzontale non conta. In una rientranza,
 * soprattutto in acqua, può invece decidere se si esce: un problema si segnala quindi solo se resta
 * anche distinguendo le velocità. Farlo sempre moltiplicherebbe le situazioni di tutti i livelli sani.
 */
export function exploreLevel(level, options = {}) {
  const { maxStates = DEFAULT_MAX_STATES, solution = null, isFragileBroken = false } = options;
  const exploration = visitSituations(level, situationKey, { maxStates, solution, isFragileBroken });
  const isWithoutPowers = hasFragileCrates(level) && !isFragileBroken;
  if (!hasProblems(exploration, isWithoutPowers)) return exploration;

  const precise = visitSituations(level, preciseSituationKey, { maxStates: maxStates * SPEED_BUCKETS, solution, isFragileBroken });
  const unreachable = exploration.unreachable.filter((pickup) => precise.unreachable.some(({ id }) => id === pickup.id));
  // Una ricerca precisa rimasta a metà non basta a smentire i problemi già trovati.
  if (precise.isTruncated && !exploration.isTruncated) return { ...exploration, unreachable };
  return { ...precise, unreachable };
}

/** Senza poteri gli oggetti facoltativi dietro le casse fragili mancano sempre: li giudica checkReachability. */
function hasProblems({ isGoalReachable, unreachable, deadEnds }, isWithoutPowers) {
  const unexpected = isWithoutPowers ? unreachable.filter(isNeededWithoutPowers) : unreachable;
  return !isGoalReachable || unexpected.length > 0 || deadEnds.length > 0;
}

export function hasFragileCrates(level) {
  return level.rows.some((row) => row.includes('F'));
}

/** Pezzi di missione e chiavi non possono stare dietro le casse fragili. */
export function isNeededWithoutPowers(pickup) {
  return pickup.type === 'piece' || pickup.type === 'key';
}

function visitSituations(level, keyOf, { maxStates, solution, isFragileBroken }) {
  const missing = new Set(createWorld(level, createRun('occhiali')).pickups);
  const starts = solution ? settledWorlds(level, solution, missing) : [emptyWorld(createWorld(level, createRun('occhiali')))];
  if (isFragileBroken) starts.forEach(breakAllFragile);
  const nodes = starts.map(createNode);
  const indexByKey = new Map(starts.map((world, index) => [keyOf(world), index]));
  const goalNodes = new Set();

  // Nei livelli di logica interessano solo traguardo e oggetti: trovati tutti, il resto non aggiunge niente.
  const isAnswered = () => solution !== null && goalNodes.size > 0 && missing.size === 0;

  // In quel caso conviene anche andare prima verso ciò che manca. Altrove si va in ordine di arrivo.
  const queue = createPriorityQueue();
  const enqueue = (index, world) => queue.add(index, solution === null ? 0 : distanceToMissing(world, missing));
  nodes.forEach(({ world }, index) => enqueue(index, world));

  for (let index = queue.take(); index !== null && nodes.length < maxStates && !isAnswered(); index = queue.take()) {
    const { world } = nodes[index];
    nodes[index].world = null; // libera memoria: le visite possono essere centinaia di migliaia
    const hasLandedAfter = new Map(); // mossa → l'eroe ha toccato terra?
    for (const move of movesFrom(world)) {
      if (isSameAsEarlierMove(world, move, hasLandedAfter)) continue;
      const next = cloneWorld(world);
      // Una partita nuova a ogni mossa: si scartano i percorsi con danni, non le vite finite.
      const run = createRun('occhiali');
      hasLandedAfter.set(move, applyExplorationMove(next, run, move, missing));
      if (run.stats.livesLost > 0) continue;
      if (solution && blocksKey(next) !== blocksKey(world)) continue;
      if (next.status === 'levelComplete') {
        goalNodes.add(index);
        continue;
      }
      const key = keyOf(next);
      let nextIndex = indexByKey.get(key);
      if (nextIndex === undefined) {
        nextIndex = nodes.length;
        indexByKey.set(key, nextIndex);
        nodes.push(createNode(next));
        enqueue(nextIndex, next);
      }
      nodes[nextIndex].previous.push(index);
    }
  }

  measureDistances(nodes, goalNodes);
  const isTruncated = nodes.length >= maxStates;
  return {
    unreachable: [...missing],
    isGoalReachable: goalNodes.size > 0,
    isTruncated,
    // Con i blocchi fermi un punto senza uscita non è una trappola: basta spostarli o tenere premuto Giù.
    deadEnds: isTruncated || goalNodes.size === 0 || solution ? [] : findDeadEnds(nodes),
    distances: { keyOf, ...collectDistances(nodes, indexByKey) },
    situations: nodes.length,
  };
}

/** Distanza in mezze caselle dal più vicino degli oggetti da prendere oppure, se non ne mancano, dal traguardo. */
function distanceToMissing({ player, goal }, missing) {
  const targets = missing.size > 0 ? [...missing] : [goal];
  return Math.min(...targets.map(({ x, y }) => Math.hypot(player.x - x, player.y - y))) / CELL_SIZE;
}

function breakAllFragile(world) {
  for (const solid of world.solids) if (solid.type === 'fragile') solid.active = false;
}

/** Istanti della soluzione in cui l'eroe è a terra e i blocchi sono fermi da un po', uno per disposizione. */
function settledWorlds(level, solution, missing) {
  const run = createRun('occhiali');
  const world = createWorld(level, run);
  const settled = new Map();
  let lastKey = blocksKey(world);
  let stillSteps = SETTLED_STEPS;
  const observe = () => {
    removeTouched(missing, world.player);
    const key = blocksKey(world);
    stillSteps = key === lastKey ? stillSteps + 1 : 0;
    lastKey = key;
    const isSettled = stillSteps >= SETTLED_STEPS && world.player.onGround && world.status === 'playing';
    if (isSettled && !settled.has(key)) settled.set(key, emptyWorld(cloneWorld(world)));
  };
  observe();
  for (const move of parseSolution(solution)) applyMove(world, run, move, observe);
  return [...settled.values()];
}

/** Solo la geometria: niente nemici, boss, checkpoint e oggetti, tranne le chiavi che aprono la strada. */
function emptyWorld(world) {
  return Object.assign(world, {
    enemies: [], enemyShots: [], pickups: world.pickups.filter(({ type }) => type === 'key'), projectiles: [], boss: null, npc: null, checkpoint: null, goal: { ...world.goal, active: true },
  });
}

function createNode(world) {
  return { world, position: positionKey(world), isOnGround: world.player.onGround, previous: [], distance: Infinity };
}

/**
 * Senza nemici molte mosse danno per forza lo stesso risultato di una già provata: si saltano.
 * - Tenere il salto conta solo mentre si sale, o se c'è un salto in attesa di toccare terra.
 * - Premere il salto quando non si può saltare conta solo se si tocca terra durante la mossa. L'attesa
 *   (HERO.jumpBufferTime) finisce prima della mossa, quindi non passa a quella dopo.
 */
function isSameAsEarlierMove(world, move, hasLandedAfter) {
  if (!move.jump) return false;
  const { player } = world;
  const isHoldRelevant = player.cutJumpOnRelease || player.jumpBufferLeft > 0;
  if (!move.pressJump) return !isHoldRelevant;

  const canJumpNow = world.level.water || player.onGround || player.coyoteLeft > 0 || player.airJumpAvailable || player.cannonTimeLeft > 0;
  if (canJumpNow) return false;
  const similarMove = [...hasLandedAfter.keys()].find((earlier) => (
    earlier.left === move.left && earlier.right === move.right && !earlier.down && Boolean(earlier.jump) === isHoldRelevant
  ));
  return similarMove !== undefined && !hasLandedAfter.get(similarMove);
}

/** Restituisce true se durante la mossa l'eroe ha toccato terra. */
function applyExplorationMove(world, run, move, missing) {
  if (move === RESET_PUZZLE) {
    // Il secondo di attesa si salta: conta solo l'effetto finale.
    world.time += (move.steps - 1) * STEP_SECONDS;
    world.resetProgress = 0.999;
    stepWorld(world, run, { down: true });
    return world.player.onGround;
  }
  let hasLanded = false;
  applyMove(world, run, move, () => {
    hasLanded ||= world.player.onGround;
    if (missing.size > 0) removeTouched(missing, world.player);
  });
  return hasLanded;
}

function removeTouched(pickups, hero) {
  for (const pickup of pickups) {
    const touches =
      hero.x < pickup.x + pickup.w && hero.x + hero.w > pickup.x &&
      hero.y < pickup.y + pickup.h && hero.y + hero.h > pickup.y;
    if (touches) pickups.delete(pickup);
  }
}

function measureDistances(nodes, goalNodes) {
  let frontier = [...goalNodes];
  frontier.forEach((index) => { nodes[index].distance = 1; });
  while (frontier.length > 0) {
    const nextFrontier = [];
    for (const index of frontier) {
      for (const previous of nodes[index].previous) {
        if (nodes[previous].distance !== Infinity) continue;
        nodes[previous].distance = nodes[index].distance + 1;
        nextFrontier.push(previous);
      }
    }
    frontier = nextFrontier;
  }
}

function findDeadEnds(nodes) {
  // Se dalla stessa posizione qualcuno è uscito, non è una trappola ma solo una rincorsa sbagliata.
  const safePositions = new Set(nodes.filter((node) => node.distance !== Infinity).map((node) => node.position));
  const isStuck = (node) => node.isOnGround && !safePositions.has(node.position);
  const cells = findLastingStates(nodes).filter(isStuck).map(({ position }) => {
    const [x, y] = position.split(',').map((value) => Number(value) * CELL_SIZE);
    // Centro dell'eroe in orizzontale, piedi in verticale.
    return `${Math.floor((x + 17) / TILE_SIZE)},${Math.floor((y + 60) / TILE_SIZE)}`;
  });
  return [...new Set(cells)].map((cell) => {
    const [col, row] = cell.split(',').map(Number);
    return { col, row };
  });
}

/** Situazioni lontane dal traguardo in cui si può restare per sempre, senza farsi male. */
function findLastingStates(nodes) {
  const isLost = (index) => nodes[index].distance === Infinity;
  const exits = new Map(nodes.map((_, index) => [index, 0]).filter(([index]) => isLost(index)));
  for (const index of exits.keys()) {
    for (const previous of nodes[index].previous) if (exits.has(previous)) exits.set(previous, exits.get(previous) + 1);
  }
  const doomed = [...exits.keys()].filter((index) => exits.get(index) === 0);
  while (doomed.length > 0) {
    const index = doomed.pop();
    exits.delete(index);
    for (const previous of nodes[index].previous) {
      if (!exits.has(previous)) continue;
      exits.set(previous, exits.get(previous) - 1);
      if (exits.get(previous) === 0) doomed.push(previous);
    }
  }
  return [...exits.keys()].map((index) => nodes[index]);
}

function collectDistances(nodes, indexByKey) {
  const bySituation = new Map();
  const byPosition = new Map();
  for (const [key, index] of indexByKey) {
    const { distance, position } = nodes[index];
    bySituation.set(key, distance);
    byPosition.set(position, Math.min(distance, byPosition.get(position) ?? Infinity));
  }
  return { bySituation, byPosition };
}

// ---- Fase 2: il livello vero, con i nemici ----

/**
 * Beam search: a ogni mossa conserva le situazioni migliori, premiando chi è più vicino al traguardo e
 * ha perso meno vite. Restituisce { livesLost, seconds, solution } oppure null.
 */
export function findWayToGoal(level, { distances }) {
  let result = null;
  for (const beamWidth of BEAM_WIDTHS) {
    result = searchWithBeam(level, distances, beamWidth) ?? result;
    if (result?.livesLost === 0) break;
  }
  return result;
}

function searchWithBeam(level, distances, beamWidth) {
  const run = createRun('occhiali');
  beginLevel(run);
  let beam = [createCandidate({ world: createWorld(level, run), run, move: null, parent: null }, distances)];
  const maxMoves = MAX_LEVEL_SECONDS / (STEPS_PER_MOVE * STEP_SECONDS);

  for (let moveCount = 0; moveCount < maxMoves && beam.length > 0; moveCount += 1) {
    const candidates = [];
    for (const parent of beam) {
      for (const move of movesFrom(parent.world)) {
        const world = cloneWorld(parent.world);
        const nextRun = cloneRun(parent.run);
        applyMove(world, nextRun, move);
        if (world.status !== 'gameOver') candidates.push(createCandidate({ world, run: nextRun, move, parent }, distances));
      }
      parent.world = null; // restano solo le mosse, per ricostruire il percorso
    }
    candidates.sort((a, b) => a.cost - b.cost);
    const winner = candidates.find(({ world }) => world.status === 'levelComplete');
    if (winner) return summarize(winner);
    beam = keepBest(candidates, beamWidth);
  }
  return null;
}

function createCandidate(candidate, distances) {
  const { world, run } = candidate;
  const key = distances.keyOf(world);
  const exact = distances.bySituation.get(key) ?? Infinity;
  // Situazione mai vista senza nemici (per esempio un rimbalzo): vale la stima per posizione.
  const estimate = (distances.byPosition.get(positionKey(world)) ?? Infinity) + 3;
  const distance = Math.min(exact === Infinity ? estimate : exact, UNKNOWN_DISTANCE);
  return { ...candidate, key, cost: distance + run.stats.livesLost * LIFE_COST_MOVES };
}

function keepBest(sortedCandidates, beamWidth) {
  const bestByKey = new Map();
  for (const candidate of sortedCandidates) {
    if (!bestByKey.has(candidate.key)) bestByKey.set(candidate.key, candidate);
    if (bestByKey.size === beamWidth) break;
  }
  return [...bestByKey.values()];
}

function summarize(winner) {
  const moves = [];
  for (let current = winner; current.parent; current = current.parent) moves.unshift(current.move);
  return { livesLost: winner.run.stats.livesLost, seconds: winner.world.time, solution: formatSolution(moves) };
}
