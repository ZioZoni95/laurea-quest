import assert from 'node:assert/strict';
import test from 'node:test';
import {
  applyEvents, completeLevel, countCompletedQuests, createProgress, deliverQuest, deserializeProgress, isBonusUnlocked,
  isTrialUnlocked, questStatus, recordTrial, serializeProgress, villageNpcStates,
} from '../src/core/progress.js';
import { beginLevel, createRun, currentLevel, restartWorld, rewardQuest } from '../src/core/run.js';
import { createSnapshot, restoreWorld } from '../src/core/snapshot.js';
import { createWorld, stepWorld } from '../src/core/world.js';
import { FLOWERS, LIVES, SCORE } from '../src/data/constants.js';
import { BONUS_LEVELS, firstLevelIndexOf, LEVELS } from '../src/data/levels.js';
import { pieceForLevel, pieceIdsOf, placeOfPiece, QUEST_REWARD_SCORE, QUESTS } from '../src/data/quests.js';
import { medalTimes } from '../src/data/timeTrials.js';

const piece = (pieceId) => ({ type: 'piece', pieceId });
const throughJson = (value) => JSON.parse(JSON.stringify(value));

test('i pezzi e gli incontri nuovi si contano una volta sola', () => {
  const progress = createProgress();
  const first = applyEvents(progress, [piece('razzo-1'), { type: 'npcMet', npcId: 'stella' }, { type: 'coin' }]);
  assert.deepEqual(first, { newPieces: ['razzo-1'], readyQuestIds: [], newNpcs: ['stella'] });
  assert.deepEqual(applyEvents(progress, [piece('razzo-1'), { type: 'npcMet', npcId: 'stella' }]), {
    newPieces: [], readyQuestIds: [], newNpcs: [],
  });
  assert.deepEqual(applyEvents(progress, [piece('razzo-2')]).readyQuestIds, []);
  assert.deepEqual(applyEvents(progress, [piece('razzo-3')]).readyQuestIds, ['razzo']);
  assert.equal(countCompletedQuests(progress), 0, 'si completa solo alla consegna');
});

test('questStatus dice quali pezzi mancano e quali missioni si conoscono', () => {
  const progress = createProgress();
  assert.ok(questStatus(progress).every(({ isKnown, isComplete }) => !isKnown && !isComplete));
  applyEvents(progress, [piece('razzo-2'), { type: 'npcMet', npcId: 'pina' }]);
  const status = Object.fromEntries(questStatus(progress).map((entry) => [entry.quest.id, entry]));
  assert.deepEqual(status.razzo.pieces, [false, true, false]);
  assert.ok(status.razzo.isKnown && status.campanella.isKnown && !status.chiave.isKnown);
});

test('il bonus si apre con tutte le missioni consegnate', () => {
  const progress = createProgress();
  applyEvents(progress, QUESTS.flatMap(({ id }) => pieceIdsOf(id)).map(piece));
  for (const { id } of QUESTS) {
    assert.equal(isBonusUnlocked(progress), false);
    deliverQuest(progress, id);
  }
  assert.equal(isBonusUnlocked(progress), true);
});

test('completare una tappa apre la seguente; rigiocarla o fare il bonus non torna indietro', () => {
  const progress = createProgress();
  completeLevel(progress, LEVELS[0]);
  completeLevel(progress, LEVELS[1]);
  assert.equal(progress.highestLevelIndex, 2);
  completeLevel(progress, LEVELS[0]);
  completeLevel(progress, BONUS_LEVELS[0]);
  assert.equal(progress.highestLevelIndex, 2);
  completeLevel(progress, LEVELS.at(-1));
  assert.equal(progress.highestLevelIndex, LEVELS.length - 1);
});

test('il progresso salvato e riletto è identico, partita in corso compresa', () => {
  const progress = createProgress();
  applyEvents(progress, [piece('razzo-1'), { type: 'npcMet', npcId: 'pina' }]);
  completeLevel(progress, LEVELS[0]);
  const run = createRun('ricci', { levelIndex: 1 });
  beginLevel(run);
  const world = createWorld(LEVELS[1], run);
  progress.savedRun = { run, worldSnapshot: createSnapshot(world) };
  const restored = deserializeProgress(throughJson(serializeProgress(progress)));
  assert.deepEqual(restored, progress);
  assert.ok(restoreWorld(restored.savedRun.worldSnapshot));
});

test('se si aggiungono livelli in mezzo, si resta alla tappa giusta', () => {
  const data = serializeProgress({ ...createProgress(), highestLevelIndex: 3, savedRun: { run: createRun('ricci', { levelIndex: 3 }), worldSnapshot: null } });
  data.highestLevelIndex = 1; // com'era prima dell'aggiunta di due livelli
  data.savedRun.run.levelIndex = 1;
  const restored = deserializeProgress(data);
  assert.equal(restored.highestLevelIndex, 3);
  assert.equal(restored.savedRun.run.levelIndex, 3);
});

test('dati mancanti o corrotti non bloccano: si salva il salvabile', () => {
  for (const data of [undefined, null, 'testo', 7, [], {}, { pieces: 4, completedLevels: {}, savedRun: 'x', highestLevelIndex: 'due' }]) {
    assert.deepEqual(deserializeProgress(data), createProgress());
  }
  const mixed = deserializeProgress({ highestLevelIndex: 9999, pieces: ['razzo-1', 'finto-1', null], metNpcs: ['pina', 5], completedLevels: ['primo-giorno', 'finto'] });
  assert.equal(mixed.highestLevelIndex, LEVELS.length - 1);
  assert.deepEqual([[...mixed.pieces], [...mixed.metNpcs], [...mixed.completedLevels]], [['razzo-1'], ['pina'], ['primo-giorno']]);

  const brokenRuns = [
    (run) => { delete run.stats; },
    (run) => { run.lives = 0; },
    (run) => { run.score = 'molti'; },
    (run) => { run.heroId = 'altro'; },
    (run) => { run.upgrades = null; },
    (run) => { run.bonusLevelId = 'finto'; },
  ];
  for (const damage of brokenRuns) {
    const run = createRun('ricci');
    damage(run);
    assert.equal(deserializeProgress({ savedRun: { run, worldSnapshot: null } }).savedRun, null);
  }
});

test('createRun: tappa di partenza, bonus e fiori in più per le missioni', () => {
  const run = createRun('ricci', { levelIndex: 2, completedQuests: 3 });
  assert.equal(currentLevel(run), LEVELS[2]);
  assert.equal(run.flowers, FLOWERS.initial + 6);
  assert.equal(currentLevel(createRun('ricci', { bonusLevelId: BONUS_LEVELS[0].id })), BONUS_LEVELS[0]);
});

test('dopo il game over si riparte dal mondo raggiunto con i punti di allora', () => {
  const run = createRun('ricci', { levelIndex: 1 });
  beginLevel(run);
  assert.equal(run.scoreAtWorldStart, 0, 'non è il primo livello del mondo');
  run.levelIndex = firstLevelIndexOf(2);
  run.score = 500;
  beginLevel(run);
  Object.assign(run, { score: 900, lives: 0, flowers: 1, levelIndex: run.levelIndex + 1 });
  restartWorld(run);
  assert.equal(run.levelIndex, firstLevelIndexOf(2));
  assert.deepEqual([run.score, run.lives, run.flowers], [500, LIVES.initial, FLOWERS.initial]);

  const replay = createRun('ricci', { levelIndex: 2, mode: 'replay' });
  restartWorld(replay);
  assert.equal(replay.levelIndex, 2);
});

test('una missione consegnata vale punti e fiori', () => {
  const run = createRun('ricci');
  rewardQuest(run);
  assert.deepEqual([run.score, run.flowers], [QUEST_REWARD_SCORE, FLOWERS.initial + FLOWERS.perCompletedQuest]);
});

test('un pezzo dà punti solo la prima volta; già preso, riappare a fantasma', () => {
  const [level] = LEVELS;
  const expected = pieceForLevel(level.world, level.stage).id;
  const collect = (ownedPieces) => {
    const run = createRun('ricci');
    const world = createWorld(level, run, { ownedPieces });
    const pickup = world.pickups.find(({ type }) => type === 'piece');
    Object.assign(world.player, { x: pickup.x, y: pickup.y });
    stepWorld(world, run, {});
    return { run, pickup, event: world.events.find(({ type }) => type === 'piece') };
  };
  const first = collect(new Set());
  assert.deepEqual([first.pickup.pieceId, first.pickup.isGhost, first.event.pieceId, first.run.score], [expected, false, expected, SCORE.piece]);
  const again = collect(new Set([expected]));
  assert.deepEqual([again.pickup.isGhost, again.event.isGhost, again.run.score], [true, true, 0]);
});

// ---- Consegna delle missioni ----

test('una missione si consegna una volta sola, e solo con tutti i pezzi', () => {
  const progress = createProgress();
  progress.savedRun = { run: createRun('ricci'), worldSnapshot: null };
  applyEvents(progress, [piece('razzo-1'), piece('razzo-2')]);
  assert.equal(deliverQuest(progress, 'razzo'), null);
  assert.equal(deliverQuest(progress, 'inesistente'), null);
  applyEvents(progress, [piece('razzo-3')]);
  assert.deepEqual(deliverQuest(progress, 'razzo'), { reward: { score: QUEST_REWARD_SCORE, flowers: FLOWERS.perCompletedQuest } });
  assert.equal(deliverQuest(progress, 'razzo'), null);
  const { run } = progress.savedRun;
  assert.deepEqual([run.score, run.flowers], [QUEST_REWARD_SCORE, FLOWERS.initial + FLOWERS.perCompletedQuest]);
  assert.equal(countCompletedQuests(progress), 1);
});

test('i personaggi del villaggio seguono la missione', () => {
  const progress = createProgress();
  const state = () => villageNpcStates(progress).stella;
  assert.equal(state(), 'away');
  applyEvents(progress, [{ type: 'npcMet', npcId: 'stella' }]);
  assert.equal(state(), 'waiting');
  applyEvents(progress, pieceIdsOf('razzo').map(piece));
  assert.equal(state(), 'ready');
  deliverQuest(progress, 'razzo');
  assert.equal(state(), 'done');
});

// ---- Poteri e prove ----

test('battere certi boss dà un potere, una volta sola', () => {
  const progress = createProgress();
  const bossOf = (number) => LEVELS.find((level) => level.world === number && level.stage === 'boss');
  assert.deepEqual(completeLevel(progress, LEVELS[0]), []);
  assert.deepEqual(completeLevel(progress, bossOf(1)), [{ type: 'powerUnlocked', powerId: 'abbraccio' }]);
  assert.deepEqual(completeLevel(progress, bossOf(1)), []);
  assert.deepEqual(completeLevel(progress, bossOf(2)), []);
  assert.deepEqual([...progress.powers], ['abbraccio']);
});

test('la prova di un mondo si apre battendone il boss e conserva il tempo migliore', () => {
  const progress = createProgress();
  assert.equal(isTrialUnlocked(progress, 1), false);
  completeLevel(progress, LEVELS.find((level) => level.stage === 'boss'));
  assert.equal(isTrialUnlocked(progress, 1), true);
  assert.equal(isTrialUnlocked(progress, 2), false);
  const { oro, bronzo } = medalTimes(1);
  assert.deepEqual(recordTrial(progress, 1, bronzo), { medal: 'bronzo', isRecord: true });
  assert.deepEqual(recordTrial(progress, 1, oro), { medal: 'oro', isRecord: true });
  assert.deepEqual(recordTrial(progress, 1, bronzo + 1), { medal: null, isRecord: false });
  assert.deepEqual(progress.trials, { 1: { bestSeconds: oro, medal: 'oro' } });
  assert.deepEqual(deserializeProgress(throughJson(serializeProgress(progress))), progress);
});

// ---- Salvataggi delle versioni precedenti ----

test('un salvataggio della versione 2 trova poteri, missioni da consegnare e partita in corso', () => {
  const { mode, powers, hugCharge, ...oldRun } = createRun('ricci', { levelIndex: 4 });
  const old = {
    highestLevelIndex: 4,
    highestLevelId: LEVELS[4].id,
    completedLevels: ['primo-giorno', 'boss-gufo', 'boss-drago'],
    pieces: pieceIdsOf('campanella'),
    metNpcs: ['pina'],
    savedRun: { run: { ...oldRun, isReplay: false, score: 1234 }, worldSnapshot: null, levelId: LEVELS[4].id },
  };
  const progress = deserializeProgress(throughJson(old));
  assert.deepEqual([...progress.powers], ['abbraccio', 'scatto']);
  assert.equal(villageNpcStates(progress).pina, 'ready');
  const { run } = progress.savedRun;
  assert.deepEqual([run.mode, run.score, run.hugCharge, run.powers], ['story', 1234, 0, ['abbraccio', 'scatto']]);
  assert.ok(deliverQuest(progress, 'campanella'));
});

test('con un salvataggio vecchio ogni pezzo resta raggiungibile: i livelli già fatti si rigiocano', () => {
  // I pezzi spostati in altri mondi si trovano comunque in un livello precedente alla tappa raggiunta
  // oppure in uno ancora da fare: basta che ogni pezzo stia in un solo livello, e che i pezzi presi restino.
  const progress = deserializeProgress({ pieces: ['nucleo-1', 'nucleo-2'], completedLevels: ['primo-giorno'] });
  assert.deepEqual([...progress.pieces], ['nucleo-1', 'nucleo-2']);
  const { world, stage } = placeOfPiece('nucleo-3');
  const run = createRun('ricci', { mode: 'replay' });
  const level = LEVELS.find((candidate) => candidate.world === world && candidate.stage === stage);
  if (!level) return; // livello non ancora scritto: ci pensa worlds.test.js
  const pickup = createWorld(level, run, { ownedPieces: progress.pieces }).pickups.find(({ type }) => type === 'piece');
  assert.deepEqual([pickup.pieceId, pickup.isGhost], ['nucleo-3', false]);
});
