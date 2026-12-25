// Soluzioni registrate dei livelli di logica: tests/solutions/<id del livello>.txt.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { beginLevel, createRun } from '../../src/core/run.js';
import { createWorld } from '../../src/core/world.js';
import { applyMove, parseSolution } from './moves.js';

export function solutionPath(levelId) {
  return fileURLToPath(new URL(`../solutions/${levelId}.txt`, import.meta.url));
}

/** Testo della soluzione, oppure null se non è ancora stata registrata. */
export function readSolution(levelId) {
  const path = solutionPath(levelId);
  return existsSync(path) ? readFileSync(path, 'utf8') : null;
}

export function writeSolution(level, solution) {
  const lines = solution.match(/.{1,100}(?:\s|$)/g).map((line) => line.trim());
  mkdirSync(dirname(solutionPath(level.id)), { recursive: true });
  writeFileSync(solutionPath(level.id), `# ${level.name}. Formato in tests/helpers/moves.js.\n${lines.join('\n')}\n`);
}

/** Gioca la soluzione nel livello vero, nemici compresi. */
export function playSolution(level, text) {
  const run = createRun('occhiali');
  beginLevel(run);
  const world = createWorld(level, run);
  for (const move of parseSolution(text)) applyMove(world, run, move);
  return { isComplete: world.status === 'levelComplete', livesLost: run.stats.livesLost, seconds: world.time, world };
}
