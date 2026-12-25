// Dalla mappa di testo al mondo iniziale di un livello.

import { DOOR, TILE_SIZE } from '../data/constants.js';
import { pieceForLevel, QUESTS } from '../data/quests.js';
import { worldByNumber } from '../data/worlds.js';
import { createBlock } from './blocks.js';
import { createBoss } from './boss.js';
import { createDevice } from './devices.js';
import { createEnemy, isEnemyChar } from './enemies.js';
import { createFragile } from './fragileCrates.js';
import { createHero } from './hero.js';
import { createLock, groupLocks } from './locks.js';
import { createCloud, createMovingPlatform, createRainbow } from './movingSolids.js';
import { createNpc, createVillageNpc, setVillageNpcStates } from './npc.js';
import { createPickup } from './pickups.js';
import { createToggleWall } from './toggleWalls.js';

const PICKUP_BY_CHAR = { o: 'coin', f: 'flower', h: 'heart', c: 'glass', a: 'key' };
const DEVICE_BY_CHAR = { u: 'button', S: 'spring', l: 'laser', A: 'cannon', i: 'lever' };
const PIPE_CHARS = '1234';
const BOOKS_WIDTH = 38;
const BOOKS_HEIGHT = 34;

/**
 * ownedPieces: pezzi di missione già presi, che riappaiono "a fantasma".
 * npcStates: solo per il villaggio, stato di ogni personaggio ({ [npcId]: stato }).
 */
export function buildWorld(level, run, { ownedPieces, npcStates }) {
  const world = {
    level,
    width: level.rows[0].length * TILE_SIZE,
    height: level.rows.length * TILE_SIZE,
    time: 0,
    start: null,
    player: null,
    enemies: [],
    enemyShots: [],
    boss: null,
    npc: null, // personaggio della missione, nei livelli normali
    npcs: [], // personaggi del villaggio
    exits: [], // porte del villaggio
    pickups: [],
    projectiles: [],
    friend: null, // l'altro eroe, durante l'abbraccio
    slowTime: 0, // secondi rimasti di calma
    calmRecharge: 0, // secondi prima di poterla riusare
    slowProgress: 0,
    hazards: [],
    solids: [],
    devices: [],
    goal: null,
    checkpoint: null,
    keys: 0, // chiavi raccolte e non ancora usate
    isLeverPulled: false,
    resetProgress: 0,
    camera: { x: 0 },
    status: 'playing',
    events: [],
  };
  level.rows.forEach((rowText, row) => {
    [...rowText].forEach((char, col) => {
      placeEntity(world, char, { x: col * TILE_SIZE, y: row * TILE_SIZE }, ownedPieces);
    });
  });
  if (level.stage === 'village') setVillageNpcStates(world, npcStates);
  groupLocks(world);
  world.player = createHero(world.start, run);
  return world;
}

function placeEntity(world, char, position, ownedPieces) {
  if (isEnemyChar(char)) {
    world.enemies.push(createEnemy(world, world.enemies.length, char, position));
  } else if (char in PICKUP_BY_CHAR) {
    world.pickups.push(createPickup(world.pickups.length, PICKUP_BY_CHAR[char], position));
  } else if (char in DEVICE_BY_CHAR) {
    world.devices.push(createDevice(world.devices.length, DEVICE_BY_CHAR[char], position));
  } else if (PIPE_CHARS.includes(char)) {
    world.devices.push(createDevice(world.devices.length, 'pipe', position, Number(char)));
  } else {
    placeSolid(world, char, position);
    placeUnique(world, char, position, ownedPieces);
  }
}

function placeSolid(world, char, position) {
  const id = world.solids.length;
  switch (char) {
    case 'M':
      world.solids.push(createBlock(id, 'block', position));
      break;
    case 'I':
      world.solids.push(createBlock(id, 'slidingBlock', position));
      break;
    case 'K':
      world.solids.push(createLock(id, position));
      break;
    case 'X':
    case 'Y':
      world.solids.push(createToggleWall(id, char, position));
      break;
    case 'F':
      world.solids.push(createFragile(id, position));
      break;
    case 'D':
      world.solids.push(createDoor(id, position));
      break;
    case 'm':
    case 'e':
      world.solids.push(createMovingPlatform(world, id, char, position));
      break;
    case 'n':
      world.solids.push(createCloud(id, position));
      break;
    case 'x':
    case 'y':
      world.solids.push(createRainbow(id, char, position));
      break;
    default:
  }
}

function placeUnique(world, char, position, ownedPieces) {
  switch (char) {
    case 'P':
      world.start = position;
      break;
    case 'k':
      world.checkpoint = { ...position, active: false };
      break;
    case 'T':
      placeGoal(world, position);
      break;
    case 'L':
      world.hazards.push(createBooks(position));
      break;
    case 'g':
      world.pickups.push(createPiece(world, position, ownedPieces));
      break;
    case 'N':
      if (world.level.stage === 'village') world.npcs.push(createVillageNpc(QUESTS[world.npcs.length], position));
      else world.npc = createNpc(worldByNumber(world.level.world).npc.id, position);
      break;
    case 'B':
      world.boss = createBoss(world, position);
      break;
    default:
  }
}

function placeGoal(world, position) {
  const { stage } = world.level;
  // Alto due caselle, come l'eroe, con la base sulla casella della mappa.
  world.goal = {
    x: position.x, y: position.y - TILE_SIZE, w: TILE_SIZE, h: 2 * TILE_SIZE,
    active: stage !== 'boss' && stage !== 'village', // con il boss compare solo dopo la vittoria
  };
  // Il villaggio non si completa: le sue porte sono uscite e il traguardo resta spento.
  if (stage === 'village') world.exits.push({ ...world.goal, active: true, isTouched: false });
}

function createDoor(id, position) {
  return {
    id, type: 'door', ...position, w: DOOR.width, h: DOOR.height, vx: 0, vy: 0, active: true, phase: 0, previousY: position.y,
  };
}

function createPiece(world, position, ownedPieces) {
  const piece = pieceForLevel(world.level.world, world.level.stage);
  if (!piece) throw new Error(`Il livello ${world.level.id} non può avere un pezzo di missione`);
  return {
    ...createPickup(world.pickups.length, 'piece', position),
    pieceId: piece.id,
    isGhost: ownedPieces.has(piece.id),
  };
}

function createBooks(position) {
  return {
    type: 'books',
    x: position.x + (TILE_SIZE - BOOKS_WIDTH) / 2,
    y: position.y + TILE_SIZE - BOOKS_HEIGHT,
    w: BOOKS_WIDTH,
    h: BOOKS_HEIGHT,
  };
}
