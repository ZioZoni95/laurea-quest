import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import test from 'node:test';
import { createProgress } from '../src/core/progress.js';
import { createRun } from '../src/core/run.js';
import { ACHIEVEMENTS, checkAchievements } from '../src/data/achievements.js';
import { BONUS_LEVELS, LEVELS } from '../src/data/levels.js';
import { POWERS } from '../src/data/powers.js';
import { pieceIdsOf, QUESTS } from '../src/data/quests.js';
import { UPGRADES } from '../src/data/upgrades.js';
import { WORLDS } from '../src/data/worlds.js';

const COMPLETE = { type: 'levelComplete' };
const LAST_LEVEL = LEVELS.length - 1;
const BONUS = { bonusLevelId: BONUS_LEVELS[0].id };
const BOSS_IDS = LEVELS.filter((level) => level.stage === 'boss').map((level) => level.id);
const bossIndex = (worldNumber) => LEVELS.findIndex((level) => level.world === worldNumber && level.stage === 'boss');
const coin = (taken) => ({ type: 'coin', taken });
const glass = (taken) => ({ type: 'glass', taken });

function check({ events = [], pickups = [coin(false)], run = {}, stats = {}, unlocked = [], progress = {} }) {
  const baseRun = createRun('occhiali');
  return checkAchievements({
    events,
    world: { pickups },
    run: { ...baseRun, ...run, stats: { ...baseRun.stats, levelTime: 60, livesLost: 1, livesLostInLevel: 1, ...stats } },
    unlocked: new Set(unlocked),
    progress: { ...createProgress(), ...progress },
  });
}

const medalsIn = (worlds) => Object.fromEntries(worlds.map(({ number }) => [number, { bestSeconds: 200, medal: 'bronzo' }]));
const defeat = (enemyType, method) => ({ type: 'enemyDefeated', enemyType, method });

// Per ogni obiettivo: una situazione che lo sblocca e una vicina che non basta.
const CASES = {
  'matricola': [{ events: [COMPLETE] }, { events: [COMPLETE], run: { levelIndex: 1 } }],
  'riccio-per-capello': [{ events: [defeat('hedgehog', 'stomp')] }, { events: [defeat('hedgehog', 'flower')] }],
  'dillo-con-un-fiore': [{ events: [defeat('bat', 'flower')] }, { events: [defeat('bat', 'stomp')] }],
  'pipistrello-bocciato': [{ events: [defeat('bat', 'stomp')] }, { events: [defeat('hedgehog', 'stomp')] }],
  'suole-consumate': [{ stats: { stomps: 10 } }, { stats: { stomps: 9 } }],
  'borsa-di-studio': [{ run: { coins: 30 } }, { run: { coins: 29 } }],
  'paperone-fuori-corso': [{ run: { coins: 100 } }, { run: { coins: 99 } }],
  'trenta-e-lode': [
    { events: [COMPLETE], pickups: [coin(true), glass(false)] },
    { events: [COMPLETE], pickups: [coin(true), coin(false)] },
  ],
  'promosso-al-primo-appello': [{ events: [COMPLETE], stats: { livesLostInLevel: 0 } }, { events: [COMPLETE] }],
  'cuore-d-oro': [{ run: { lives: 5 } }, { run: { lives: 4 } }],
  'due-salti-in-corridoio': [{ events: [{ type: 'doubleJump' }] }, { events: [{ type: 'jump' }] }],
  'sessione-lampo': [{ events: [COMPLETE], stats: { levelTime: 44 } }, { events: [COMPLETE], stats: { levelTime: 45 } }],
  'cin-cin': [
    { events: [{ type: 'glass' }], pickups: [glass(true), coin(false)], run: BONUS },
    { events: [{ type: 'glass' }], pickups: [glass(true), glass(false)], run: BONUS },
  ],
  'dottore-dottore': [
    { events: [COMPLETE], run: { levelIndex: LAST_LEVEL } },
    { events: [COMPLETE], run: { levelIndex: LAST_LEVEL - 1 } },
  ],
  'centodieci-e-lode': [
    { events: [COMPLETE], run: { levelIndex: LAST_LEVEL }, stats: { livesLost: 0 } },
    { events: [COMPLETE], run: { levelIndex: LAST_LEVEL, mode: 'replay' }, stats: { livesLost: 0 } },
  ],
  'traslocatore': [{ events: [{ type: 'blockPush' }] }, { events: [{ type: 'buttonDown' }] }],
  'apriti-sesamo': [{ events: [{ type: 'doorOpen' }] }, { events: [{ type: 'buttonDown' }] }],
  'molla-tutto': [{ events: [{ type: 'spring' }] }, { events: [{ type: 'jump' }] }],
  'via-del-tubo': [{ events: [{ type: 'pipe' }] }, { events: [{ type: 'jump' }] }],
  'corazza-inutile': [
    { events: [{ type: 'enemyDefeated', enemyType: 'scarab', behavior: 'armored', method: 'flower' }] },
    { events: [{ type: 'armorBlocked' }] },
  ],
  'laurea-in-apnea': [{ events: [COMPLETE], run: { levelIndex: bossIndex(8) } }, { events: [COMPLETE], run: { levelIndex: bossIndex(7) } }],
  'piccolo-passo': [{ events: [COMPLETE], run: { levelIndex: bossIndex(11) } }, { events: [COMPLETE], run: { levelIndex: bossIndex(7) } }],
  'fine-della-lezione': [
    { events: [{ type: 'bossDefeated', bossId: 'gufo' }] },
    { events: [{ type: 'bossDefeated', bossId: 'conte' }] },
  ],
  'esame-senza-macchia': [
    { events: [{ type: 'bossDefeated', bossId: 'conte' }], stats: { livesLostInLevel: 0 } },
    { events: [{ type: 'bossDefeated', bossId: 'conte' }] },
  ],
  'meta-del-corso': [
    { events: [COMPLETE], run: { levelIndex: bossIndex(WORLDS.length / 2) } },
    { events: [COMPLETE], run: { levelIndex: bossIndex(WORLDS.length / 2 - 1) } },
  ],
  'collegio-docenti': [{ progress: { completedLevels: new Set(BOSS_IDS) } }, { progress: { completedLevels: new Set(BOSS_IDS.slice(1)) } }],
  'primo-indizio': [{ progress: { pieces: new Set(['razzo-2']) } }, {}],
  'missione-compiuta': [
    { progress: { deliveredQuests: new Set(['razzo']) } },
    { progress: { pieces: new Set(pieceIdsOf('razzo')) } },
  ],
  'amico-di-tutti': [
    { progress: { metNpcs: new Set(WORLDS.map((world) => world.npc.id)) } },
    { progress: { metNpcs: new Set(['pina']) } },
  ],
  'oggetti-smarriti': [
    { progress: { pieces: new Set(QUESTS.flatMap(({ id }) => pieceIdsOf(id))) } },
    { progress: { pieces: new Set(QUESTS.slice(1).flatMap(({ id }) => pieceIdsOf(id))) } },
  ],
  'offro-io': [{ events: [COMPLETE], run: BONUS }, { events: [COMPLETE] }],
  'quattro-chiacchiere': [{ events: [{ type: 'talk', npcId: 'pina' }] }, { events: [{ type: 'npcMet', npcId: 'pina' }] }],
  'villaggio-in-festa': [
    { progress: { deliveredQuests: new Set(QUESTS.map(({ id }) => id)) } },
    { progress: { deliveredQuests: new Set(QUESTS.slice(1).map(({ id }) => id)) } },
  ],
  'palla-di-cannone': [{ events: [{ type: 'cannon' }] }, { events: [{ type: 'spring' }] }],
  'chiavi-in-mano': [{ events: [{ type: 'lockOpen' }] }, { events: [{ type: 'key' }] }],
  'questione-di-leva': [{ events: [{ type: 'lever' }] }, { events: [{ type: 'buttonDown' }] }],
  'rompiscatole': [{ events: [{ type: 'fragileBreak' }] }, { events: [{ type: 'slam' }] }],
  'primo-potere': [{ progress: { powers: new Set(['abbraccio']) } }, {}],
  'curriculum-completo': [
    { progress: { powers: new Set(POWERS.map(({ id }) => id)) } },
    { progress: { powers: new Set(POWERS.slice(1).map(({ id }) => id)) } },
  ],
  'abbraccio-di-gruppo': [
    { events: [defeat('bat', 'hug'), defeat('bat', 'hug'), defeat('hedgehog', 'hug')] },
    { events: [defeat('bat', 'hug'), defeat('bat', 'hug'), defeat('hedgehog', 'stomp')] },
  ],
  'argomento-pesante': [
    { events: [{ ...defeat('scarab', 'slam'), behavior: 'armored' }] },
    { events: [{ ...defeat('scarab', 'flower'), behavior: 'armored' }] },
  ],
  'un-bel-respiro': [{ events: [{ type: 'calmStart' }] }, { events: [{ type: 'calmEnd' }] }],
  'contro-il-tempo': [{ progress: { trials: { 1: { bestSeconds: 900, medal: null } } } }, {}],
  'oro-colato': [
    { progress: { trials: { 3: { bestSeconds: 60, medal: 'oro' } } } },
    { progress: { trials: { 3: { bestSeconds: 90, medal: 'argento' } } } },
  ],
  'medagliere': [
    { progress: { trials: medalsIn(WORLDS) } },
    { progress: { trials: medalsIn(WORLDS.slice(1)) } },
  ],
};
// Dipende da livelli che possono non essere ancora scritti: ha una prova a parte.
const TESTED_APART = ['logica-applicata'];

test('ogni obiettivo ha un caso di prova e un id unico', () => {
  assert.deepEqual(ACHIEVEMENTS.map(({ id }) => id).sort(), [...Object.keys(CASES), ...TESTED_APART].sort());
});

test('ogni icona esiste', () => {
  const icons = [...ACHIEVEMENTS, ...POWERS, ...UPGRADES].map(({ icon }) => icon);
  const missing = icons.filter((icon) => !existsSync(new URL(`../assets/${icon}.png`, import.meta.url)));
  assert.deepEqual(missing, []);
});

for (const [id, [reached, notReached]] of Object.entries(CASES)) {
  test(`obiettivo ${id}`, () => {
    assert.ok(check(reached).includes(id));
    assert.ok(!check(notReached).includes(id));
    assert.ok(!check({ ...reached, unlocked: [id] }).includes(id), 'non si ripete');
  });
}

test('obiettivo logica-applicata: contano i livelli di logica completati', (context) => {
  const puzzleIds = LEVELS.filter((level) => level.puzzle).map((level) => level.id);
  const isReached = (ids) => check({ progress: { completedLevels: new Set(ids) } }).includes('logica-applicata');
  assert.ok(!isReached(puzzleIds.slice(0, 4)));
  if (puzzleIds.length < 5) context.todo('servono almeno 5 livelli di logica');
  assert.ok(isReached(puzzleIds.slice(0, 5)));
});

test('nei livelli ci sono abbastanza monete e nemici per gli obiettivi', () => {
  const map = LEVELS.flatMap((level) => level.rows).join('');
  const count = (char) => map.split(char).length - 1;
  assert.ok(count('o') >= 100);
  assert.ok(count('r') + count('b') >= 10);
});
