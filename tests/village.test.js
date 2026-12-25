import assert from 'node:assert/strict';
import test from 'node:test';
import { createRun, currentLevel } from '../src/core/run.js';
import { setVillageNpcStates } from '../src/core/npc.js';
import { createWorld } from '../src/core/world.js';
import { TILE_SIZE } from '../src/data/constants.js';
import { DIALOGUES } from '../src/data/dialogues.js';
import { levelLabel, VILLAGE_LEVEL } from '../src/data/levels.js';
import { QUESTS } from '../src/data/quests.js';
import { advance, eventTypes, placeHero } from './helpers/fixtures.js';
import { countChar, findMapProblems } from './helpers/level-rules.js';
import { exploreLevel } from './helpers/level-search.js';

function enterVillage(npcStates = {}) {
  const run = createRun('ricci', { mode: 'village' });
  return { run, world: createWorld(currentLevel(run), run, { npcStates }) };
}

function visit(game, npc) {
  placeHero(game, Math.floor(npc.x / TILE_SIZE) - 1, 8);
  advance(game, 1);
}

test('il villaggio ha una casa per missione, nello stesso ordine', () => {
  const { world } = enterVillage({ pina: 'done', stella: 'ready' });
  assert.equal(levelLabel(VILLAGE_LEVEL), 'Villaggio');
  assert.deepEqual(world.npcs.map(({ questId }) => questId), QUESTS.map(({ id }) => id));
  assert.deepEqual(world.npcs.map(({ id }) => id), QUESTS.map(({ npcId }) => npcId));
  const states = Object.fromEntries(world.npcs.map(({ id, state }) => [id, state]));
  assert.deepEqual([states.pina, states.stella, states.zoe], ['done', 'ready', 'away']);
  setVillageNpcStates(world, { stella: 'done' });
  assert.equal(world.npcs.find(({ id }) => id === 'stella').state, 'done');
});

test('la mappa del villaggio è valida e senza pericoli', () => {
  assert.deepEqual(findMapProblems(VILLAGE_LEVEL), []);
  assert.equal(countChar(VILLAGE_LEVEL, 'T'), 2);
  assert.deepEqual(exploreLevel(VILLAGE_LEVEL).deadEnds, []);
  const { world } = enterVillage();
  assert.deepEqual([world.enemies, world.hazards, world.goal.active], [[], [], false]);
});

test('Giù vicino a un personaggio fa parlare, una volta per pressione', () => {
  const game = enterVillage();
  for (const npc of game.world.npcs) {
    visit(game, npc);
    assert.deepEqual(game.world.npcs.filter(({ isNear }) => isNear), [npc]);
    const events = advance(game, 30, { down: true });
    assert.deepEqual(events.filter(({ type }) => type === 'talk').map(({ npcId }) => npcId), [npc.id]);
    advance(game, 1);
  }
});

test('le porte fanno uscire senza completare il livello', () => {
  const game = enterVillage();
  assert.equal(game.world.exits.length, 2);
  for (const exit of game.world.exits) {
    placeHero(game, exit.x / TILE_SIZE, 8);
    const types = eventTypes(advance(game, 20));
    assert.equal(types.filter((type) => type === 'villageExit').length, 1);
    assert.ok(!types.includes('levelComplete'));
    placeHero(game, 30, 8);
    advance(game, 1);
  }
  assert.equal(game.world.status, 'playing');
});

test('ogni personaggio ha tutte le battute, in italiano curato e brevi', () => {
  assert.deepEqual(Object.keys(DIALOGUES).sort(), QUESTS.map(({ npcId }) => npcId).sort());
  const all = Object.values(DIALOGUES).flatMap((lines) => {
    assert.deepEqual(Object.keys(lines), ['greeting', 'missing', 'ready', 'thanks', 'after']);
    return Object.values(lines);
  });
  assert.equal(new Set(all).size, all.length);
  for (const line of all) assert.ok(line.length <= 110 && !line.includes('\''), line);
});
