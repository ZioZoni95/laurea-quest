// Coerenza fra mondi, livelli e missioni.

import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { BONUS_LEVELS, firstLevelIndexOf, levelById, levelLabel, LEVELS } from '../src/data/levels.js';
import { pieceForLevel, pieceIdsOf, placeOfPiece, QUESTS } from '../src/data/quests.js';
import { WORLDS } from '../src/data/worlds.js';
import { countChar } from './helpers/level-rules.js';

const V1_LEVEL_IDS = {
  'primo-giorno': '1-1', 'salto-piu-alto': '2-1', 'giungla-e-rovine': '3-1', 'mondo-notturno': '1-2', 'mondo-innevato': '1-4',
  'aperitivo-in-terrazza': 'Bonus',
};

test('i mondi sono numerati in ordine, con 3-5 livelli ciascuno', () => {
  assert.deepEqual(WORLDS.map((world) => world.number), WORLDS.map((_, index) => index + 1));
  assert.ok(WORLDS.every((world) => world.levelCount >= 3 && world.levelCount <= 5));
});

test('le tappe sono in ordine: mondo per mondo, prima i livelli e poi il boss', () => {
  let previousWorld = 1;
  let previousStage = 0;
  for (const level of LEVELS) {
    const world = WORLDS[level.world - 1];
    const stage = level.stage === 'boss' ? world.levelCount + 1 : level.stage;
    assert.ok(level.stage === 'boss' || (stage >= 1 && stage <= world.levelCount), level.id);
    assert.ok(level.world > previousWorld || (level.world === previousWorld && stage > previousStage), level.id);
    previousWorld = level.world;
    previousStage = stage;
  }
  for (const world of WORLDS) {
    assert.equal(LEVELS.filter((level) => level.world === world.number && level.stage === 'boss').length, 1, world.name);
  }
});

test('ci sono tutte le tappe previste', (context) => {
  const planned = WORLDS.flatMap((world) => [...Array.from({ length: world.levelCount }, (_, index) => `${index + 1}-${world.number}`), `Boss ${world.number}`]);
  const present = LEVELS.map(levelLabel);
  const missing = planned.filter((label) => !present.includes(label));
  if (missing.length > 0) context.todo(`da scrivere: ${missing.join(', ')}`);
  assert.deepEqual(missing, []);
});

test('ogni mondo dal 2 in poi ha un livello di logica', (context) => {
  const missing = WORLDS.slice(1)
    .filter((world) => !LEVELS.some((level) => level.world === world.number && level.puzzle))
    .map((world) => world.name);
  if (missing.length > 0) context.todo(`manca in: ${missing.join(', ')}`);
  assert.deepEqual(missing, []);
});

test('gli id dei livelli sono unici e quelli della versione 1 sono rimasti', () => {
  const ids = [...LEVELS, ...BONUS_LEVELS].map((level) => level.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const [id, label] of Object.entries(V1_LEVEL_IDS)) assert.equal(levelLabel(levelById(id)), label);
  assert.equal(levelById('inesistente'), null);
  assert.equal(LEVELS[firstLevelIndexOf(2)].world, 2);
});

test('il doppio salto c’è ovunque tranne nel primo livello', () => {
  assert.deepEqual(LEVELS.filter((level) => !level.doubleJump).map((level) => level.id), ['primo-giorno']);
});

test('i pezzi sono distribuiti uno per livello, ogni missione in tre mondi diversi', () => {
  const places = WORLDS.flatMap((world) => [1, 2, 3].map((stage) => ({ world: world.number, stage, piece: pieceForLevel(world.number, stage) })));
  assert.deepEqual(places.map(({ piece }) => piece.id).sort(), QUESTS.flatMap(({ id }) => pieceIdsOf(id)).sort());
  for (const quest of QUESTS) {
    const ownPlaces = places.filter(({ piece }) => piece.questId === quest.id);
    const worlds = ownPlaces.map(({ world }) => world);
    for (const { world, stage, piece } of ownPlaces) assert.deepEqual(placeOfPiece(piece.id), { world, stage });
    assert.equal(new Set(worlds).size, 3, quest.id);
    assert.ok(worlds.includes(quest.world), quest.id);
  }
  assert.equal(pieceForLevel(1, 'boss'), null);
  assert.equal(pieceForLevel(1, 4), null);
});

test('ogni missione ha il suo personaggio, unico', () => {
  assert.deepEqual(QUESTS.map((quest) => quest.npcId), WORLDS.map((world) => world.npc.id));
  assert.equal(new Set(QUESTS.map((quest) => quest.npcId)).size, WORLDS.length);
});

test('nella prima metà del gioco si trovano abbastanza vite', () => {
  assert.ok(LEVELS.filter((level) => countChar(level, 'h') > 0).length >= 4);
});

test('ogni livello ha il suo file di prove in tests/livelli', () => {
  const directory = new URL('./livelli/', import.meta.url);
  const tested = readdirSync(directory, { recursive: true })
    .filter((path) => path.endsWith('.test.js'))
    .map((path) => readFileSync(new URL(path, directory), 'utf8').match(/testLevel\('(.+)'\)/)?.[1]);
  const expected = [...LEVELS, ...BONUS_LEVELS].map((level) => level.id);
  assert.deepEqual(tested.sort(), expected.sort());
});
