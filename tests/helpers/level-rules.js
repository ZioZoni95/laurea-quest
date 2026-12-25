// Regole di scrittura delle mappe, spiegate in docs/05-guida-livelli.md.

import { LEVEL_ROWS, TILE_SIZE } from '../../src/data/constants.js';
import { createRun } from '../../src/core/run.js';
import { createWorld } from '../../src/core/world.js';
import { QUESTS } from '../../src/data/quests.js';
import { WORLDS, worldByNumber } from '../../src/data/worlds.js';
import { THEMES } from './themes.js';

const KNOWN_CHARS = '.#=CPTofhkrbLcjsqgNBMuDVSmenxyl1234<>AIaKiXYF';
const ENEMY_CHARS = 'rbjsq';
const NEEDS_FLOOR = 'PTkrjsqLNBMuSAIi';
const FLOOR_CHARS = '#=C1234MI<>';
const NEEDS_HEADROOM = 'PTkN1234A';
const SOLID_CHARS = '#C1234MD<>IKXYF';
const PUZZLE_CHARS = 'MIuia';
const PLATFORM_CHARS = 'me';
const MIN_WIDTH = 20; // larghezza della vista

/** Restituisce l'elenco dei problemi, in italiano; vuoto se la mappa è a posto. */
export function findMapProblems(level) {
  const shapeProblems = checkShape(level);
  // Senza una mappa rettangolare gli altri controlli darebbero messaggi fuorvianti.
  if (shapeProblems.length > 0) return shapeProblems;
  const problems = [
    ...checkFields(level), ...checkCounts(level), ...checkEnemies(level), ...checkPlacement(level), ...checkPairs(level),
  ];
  // Per contare le serrature si costruisce il mondo: serve una mappa già corretta.
  return problems.length > 0 ? problems : checkKeys(level);
}

function checkShape({ rows }) {
  const problems = [];
  if (rows.length !== LEVEL_ROWS) problems.push(`le righe sono ${rows.length} invece di ${LEVEL_ROWS}`);
  const width = rows[0].length;
  if (width < MIN_WIDTH) problems.push(`la mappa è larga ${width} caselle: il minimo è ${MIN_WIDTH}`);
  rows.forEach((row, index) => {
    if (row.length !== width) problems.push(`riga ${index}: lunga ${row.length} invece di ${width}`);
    for (const char of new Set(row)) {
      if (!KNOWN_CHARS.includes(char)) problems.push(`riga ${index}: carattere sconosciuto "${char}"`);
    }
  });
  return problems;
}

function checkFields(level) {
  const problems = [];
  for (const field of ['id', 'name', 'objective']) {
    if (typeof level[field] !== 'string' || level[field] === '') problems.push(`manca il campo ${field}`);
  }
  if (!THEMES.includes(level.theme)) problems.push(`tema sconosciuto: ${level.theme}`);
  if (![1, 2, 3].includes(level.difficulty)) problems.push('difficulty deve essere 1, 2 o 3');
  if (level.water && level.lowGravity) problems.push('water e lowGravity non possono stare insieme');
  const isOutsideWorlds = level.stage === 'bonus' || level.stage === 'village';
  if (!isOutsideWorlds && !worldByNumber(level.world)) problems.push(`mondo sconosciuto: ${level.world}`);
  if (level.puzzle && ![...PUZZLE_CHARS].some((char) => countChar(level, char) > 0)) {
    problems.push('un livello di logica (puzzle) ha bisogno di blocchi (M I), pulsanti u, leve i o chiavi a');
  }
  return problems;
}

function checkCounts(level) {
  const isVillage = level.stage === 'village';
  const isBoss = level.stage === 'boss';
  const expected = {
    P: 1,
    T: isVillage ? 2 : 1,
    k: isBoss || isVillage ? 0 : 1,
    B: isBoss ? 1 : 0,
    g: [1, 2, 3].includes(level.stage) ? 1 : 0,
    N: expectedNpcs(level),
  };
  const problems = Object.entries(expected)
    .filter(([char, count]) => countChar(level, char) !== count)
    .map(([char, count]) => `"${char}" compare ${countChar(level, char)} volte invece di ${count}`);
  if (isBoss && countChar(level, 'f') < 2) problems.push('l’arena di un boss ha bisogno di almeno 2 fiori "f"');
  return problems;
}

/** Nel villaggio ci sono tutti, uno per missione; altrove uno nel primo livello di ogni mondo. */
function expectedNpcs(level) {
  if (level.stage === 'village') return QUESTS.length;
  return level.stage === 1 ? 1 : 0;
}

function checkPairs(level) {
  const problems = [];
  for (const pipe of '1234') {
    const count = countChar(level, pipe);
    if (count !== 0 && count !== 2) problems.push(`il tubo ${pipe} compare ${count} volte: devono essere 2`);
  }
  const hasDoors = countChar(level, 'D') > 0;
  const hasButtons = countChar(level, 'u') > 0;
  if (hasDoors && !hasButtons) problems.push('c’è una porta D ma nessun pulsante u');
  if (hasButtons && !hasDoors) problems.push('c’è un pulsante u ma nessuna porta D');
  const hasLevers = countChar(level, 'i') > 0;
  const hasToggleWalls = countChar(level, 'X') + countChar(level, 'Y') > 0;
  if (hasLevers !== hasToggleWalls) problems.push('leve i e muri X/Y vanno usati insieme');
  return problems;
}

function checkKeys(level) {
  if (countChar(level, 'K') === 0) return [];
  const locks = createWorld(level, createRun('occhiali')).solids.filter((solid) => solid.type === 'lock');
  const groupCount = new Set(locks.map((lock) => lock.group)).size;
  const keyCount = countChar(level, 'a');
  return keyCount < groupCount ? [`le serrature sono ${groupCount} ma le chiavi ${keyCount}`] : [];
}

function checkEnemies(level) {
  const { enemies } = worldByNumber(level.world) ?? WORLDS[0];
  return [...ENEMY_CHARS]
    .filter((char) => countChar(level, char) > 0 && !(char in enemies))
    .map((char) => `il mondo ${level.world} non ha il nemico "${char}": vedi src/data/worlds.js`);
}

function checkPlacement({ rows }) {
  const problems = [];
  const at = (row, col) => rows[row]?.[col] ?? '.';
  rows.forEach((text, row) => [...text].forEach((char, col) => {
    const where = `"${char}" alla riga ${row}, colonna ${col}`;
    if (NEEDS_FLOOR.includes(char) && !FLOOR_CHARS.includes(at(row + 1, col))) problems.push(`${where}: manca il pavimento sotto`);
    if (NEEDS_HEADROOM.includes(char) && SOLID_CHARS.includes(at(row - 1, col))) problems.push(`${where}: manca lo spazio sopra`);
    if ('1234'.includes(char) && SOLID_CHARS.includes(at(row - 2, col))) problems.push(`${where}: servono due caselle libere sopra il tubo`);
    if (PLATFORM_CHARS.includes(char)) {
      if (at(row, col + 1) !== '.') problems.push(`${where}: è larga 2 caselle, quella a destra deve essere vuota`);
      if (row > 8 || row === 0) problems.push(`${where}: deve stare fra le righe 1 e 8`);
    }
  }));
  return problems;
}

export function countChar(level, char) {
  return level.rows.join('').split(char).length - 1;
}

export function describePickup(pickup) {
  return `${pickup.type} alla riga ${Math.floor(pickup.y / TILE_SIZE)}, colonna ${Math.floor(pickup.x / TILE_SIZE)}`;
}
