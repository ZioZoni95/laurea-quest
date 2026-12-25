// Cerca la soluzione di un livello di logica una tappa alla volta.
//
// Provare tutte le disposizioni dei blocchi richiederebbe troppo tempo. Chi ha disegnato il livello
// però sa in che ordine si risolve: indica le tappe e la ricerca trova i movimenti esatti.
//   M2@48     il secondo blocco (normale o scivoloso, in ordine di lettura della mappa) alla colonna 48
//   M2@48,9   come sopra, e alla riga 9
//   E@30,8    l'eroe a terra, con i piedi nella casella di colonna 30 e riga 8
//   D         la porta aperta
//   a K i     un'altra chiave presa, un'altra serratura aperta, la leva azionata una volta
//   T         il traguardo

import { TILE_SIZE } from '../../src/data/constants.js';
import { isBlock } from '../../src/core/blocks.js';
import { beginLevel, createRun } from '../../src/core/run.js';
import { createWorld } from '../../src/core/world.js';
import { cloneRun, cloneWorld } from './clone-world.js';
import { conveyorUnder } from '../../src/core/conveyors.js';
import { blockKey, movesFrom, preciseSituationKey, RESET_PUZZLE, situationKey } from './level-search.js';
import { applyMove, formatSolution } from './moves.js';
import { createPriorityQueue } from './priority-queue.js';

const STAGE = /^(?:M(\d+)@(\d+)(?:,(\d+))?|E@(\d+),(\d+)|([DTaKi]))$/;
const DEFAULT_MAX_STATES = 120_000;
// Distanza percorsa in una mossa correndo e spingendo un blocco, per stimare quanto manca.
const RUN_PER_MOVE = 37;
const PUSH_PER_MOVE = 16;
// Oltre 1 la ricerca è più veloce ma può trovare un percorso un po' più lungo.
const ESTIMATE_WEIGHT = 1.5;

/** Restituisce { solution } oppure { failedStage }. */
export function solvePuzzle(level, stagesText, { maxStates = DEFAULT_MAX_STATES } = {}) {
  const run = createRun('occhiali');
  beginLevel(run);
  let state = { world: createWorld(level, run), run, move: null, parent: null };
  for (const text of stagesText.split(/\s+/).filter(Boolean)) {
    const stage = parseStage(state.world, text);
    // La chiave normale basta quasi sempre; quella precisa trova anche chi nei passaggi bassi riparte da fermo.
    const reached = searchStage(state, stage, maxStates, situationKey) ?? searchStage(state, stage, maxStates, preciseSituationKey);
    if (!reached) return { failedStage: text };
    state = reached;
  }
  return { solution: formatSolution(movesTo(state)) };
}

function parseStage(world, text) {
  const match = text.match(STAGE);
  if (!match) throw new Error(`Tappa non valida: "${text}"`);
  const [, blockNumber, blockCol, blockRow, heroCol, heroRow, letter] = match;
  if (letter === 'T') return { isReached: ({ status }) => status === 'levelComplete', estimate: ({ player, goal }) => runMoves(player.x - goal.x) };
  if (letter === 'D') return { isReached: ({ solids }) => solids.some((solid) => solid.type === 'door' && !solid.active), estimate: () => 0 };
  if (letter in PROGRESS_STAGES) return progressStage(world, PROGRESS_STAGES[letter]);
  if (heroCol !== undefined) {
    return {
      isReached: ({ player }) => player.onGround && isInCell(player, Number(heroCol), Number(heroRow)),
      estimate: ({ player }) => runMoves(player.x - heroCol * TILE_SIZE),
    };
  }
  const block = blocksOf(world)[Number(blockNumber) - 1];
  if (!block) throw new Error(`Il blocco M${blockNumber} non esiste`);
  return {
    blockId: block.id,
    estimate: ({ player, solids }) => {
      const { x } = solids[block.id];
      return runMoves(player.x - x) + Math.abs(x - blockCol * TILE_SIZE) / PUSH_PER_MOVE;
    },
    isReached: ({ solids }) => {
      const { x, y, targetX, vy, active } = solids[block.id];
      const isStill = active && x === targetX && vy === 0;
      return isStill && x === blockCol * TILE_SIZE && (blockRow === undefined || y === blockRow * TILE_SIZE);
    },
  };
}

// Per ogni lettera: quanto conta il progresso e quali corpi conviene raggiungere.
const PROGRESS_STAGES = {
  a: {
    count: ({ pickups }) => pickups.filter(({ type, taken }) => type === 'key' && taken).length,
    targets: ({ pickups }) => pickups.filter(({ type, taken }) => type === 'key' && !taken),
  },
  K: {
    count: ({ solids }) => solids.filter(({ type, active }) => type === 'lock' && !active).length,
    targets: ({ solids }) => solids.filter(({ type, active }) => type === 'lock' && active),
  },
  i: {
    count: ({ isLeverPulled }) => Number(isLeverPulled),
    targets: ({ devices }) => devices.filter(({ type }) => type === 'lever'),
  },
};

function progressStage(startWorld, { count, targets }) {
  if (targets(startWorld).length === 0) throw new Error('In questo livello non ci sono (altre) chiavi, serrature o leve');
  const startCount = count(startWorld);
  return {
    isReached: (world) => count(world) !== startCount,
    estimate: (world) => Math.min(...targets(startWorld).map((target) => runMoves(world.player.x - target.x))),
  };
}

function runMoves(distance) {
  return Math.abs(distance) / RUN_PER_MOVE;
}

function blocksOf(world) {
  return world.solids.filter(isBlock);
}

function isInCell(body, col, row) {
  const centreX = body.x + body.w / 2;
  return Math.floor(centreX / TILE_SIZE) === col && Math.floor((body.y + body.h - 1) / TILE_SIZE) === row;
}

/**
 * Prova per prime le situazioni più promettenti, nel livello vero con i nemici.
 * Gli altri blocchi non si devono muovere, a meno che non li porti un nastro. Restituisce lo stato
 * raggiunto oppure null.
 */
function searchStage(start, stage, maxStates, keyOf) {
  if (stage.isReached(start.world)) return start;
  const others = blocksOf(start.world).filter((block) => block.id !== stage.blockId);
  const visited = new Set([keyOf(start.world)]);
  const queue = createPriorityQueue();
  // La copia serve perché la ricerca cancella i mondi già visitati, e start può servire a una seconda ricerca.
  queue.add({ ...start, moveCount: 0 }, 0);
  for (let parent = queue.take(); parent && visited.size < maxStates; parent = queue.take()) {
    for (const move of movesFrom(parent.world)) {
      if (move === RESET_PUZZLE && isResetLosingProgress(parent.world)) continue;
      const world = cloneWorld(parent.world);
      const run = cloneRun(parent.run);
      applyMove(world, run, move);
      if (run.stats.livesLost > start.run.stats.livesLost) continue;
      const state = { world, run, move, parent, moveCount: parent.moveCount + 1 };
      if (stage.isReached(world)) return state;
      const key = keyOf(world);
      if (world.status !== 'playing' || visited.has(key) || others.some((block) => hasBeenPushed(world, block))) continue;
      visited.add(key);
      queue.add(state, state.moveCount + ESTIMATE_WEIGHT * stage.estimate(world));
    }
    parent.world = null; // per il percorso bastano le mosse
  }
  return null;
}

/** Il ripristino serve a rimediare a una spinta sbagliata, non a rilasciare leve e chiavi delle tappe già fatte. */
function isResetLosingProgress(world) {
  return world.isLeverPulled || world.keys > 0;
}

function hasBeenPushed(world, blockAtStart) {
  const block = world.solids[blockAtStart.id];
  return blockKey(block) !== blockKey(blockAtStart) && conveyorUnder(world, block) === 0 && conveyorUnder(world, blockAtStart) === 0;
}

function movesTo(state) {
  const moves = [];
  for (let current = state; current.parent; current = current.parent) moves.unshift(current.move);
  return moves;
}
