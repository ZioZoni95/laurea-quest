import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';

import { createSession } from '../src/app/session.js';
import { BONUS_LEVELS, LEVELS } from '../src/data/levels.js';
import { loadProfile, loadScores } from '../src/ui/storage.js';
import { takeNextNotice } from '../src/ui/noticeQueue.js';
import { createFakeStorage, useStorage } from './helpers/fake-storage.js';

const RUN_RIGHT = { left: false, right: true, down: false, jump: false, jumpPressed: false, throwPressed: false };

let session;

beforeEach(() => {
  useStorage(createFakeStorage());
  session = createSession();
  session.openNewProfile({ name: 'Anna', heroId: 'ricci' });
  session.startNewRun();
});

function play(steps) {
  for (let i = 0; i < steps; i += 1) {
    session.step(RUN_RIGHT);
    session.recordStep();
  }
}

/** Una sessione nuova, come dopo aver ricaricato la pagina. */
function reopen() {
  const reopened = createSession();
  reopened.openLastProfile();
  return reopened;
}

const savedLevelIndex = () => loadProfile(session.profile().id).progress.savedRun.run.levelIndex;

test('uscendo a metà livello si riprende dallo stesso identico punto', () => {
  play(50);
  session.save();
  const reopened = reopen();
  assert.equal(reopened.resumeSavedRun(), 'level');
  assert.deepEqual({ ...reopened.world(), events: [] }, { ...session.world(), events: [] });
  assert.deepEqual(reopened.run(), session.run());
});

test('una scheda ferma non sovrascrive i progressi fatti altrove', () => {
  session.save();
  const other = reopen();
  other.resumeSavedRun();
  other.step(RUN_RIGHT);
  other.recordStep();
  other.save();
  const savedX = other.world().player.x;
  session.saveIfChanged();
  assert.equal(reopen().profile().progress.savedRun.worldSnapshot.state.player.x, savedX);
});

test('finito un livello si salva già la tappa seguente, con la carta ancora da scegliere', () => {
  session.world().status = 'levelComplete';
  session.recordStep();
  session.concludeCompletedLevel();
  assert.equal(savedLevelIndex(), 1);
  assert.equal(loadScores()[0].name, 'Anna');
  const reopened = reopen();
  assert.equal(reopened.resumeSavedRun(), 'upgrade');
  assert.equal(reopened.run().score, session.run().score);
  reopened.chooseUpgrade({ apply() {} });
  assert.equal(reopened.world().level, LEVELS[1]);
  assert.equal(reopen().resumeSavedRun(), 'level');
});

test('dopo un game over si riparte dal primo livello del mondo, con 3 vite e i punti di allora', () => {
  const run = session.run();
  run.levelIndex = 2;
  run.scoreAtWorldStart = 700;
  run.score = 2000;
  run.lives = 0;
  run.stats.livesLost = 3;
  session.world().status = 'gameOver';
  session.concludeLostRun();
  const reopened = reopen();
  assert.equal(reopened.resumeSavedRun(), 'intro');
  assert.equal(reopened.run().levelIndex, 0);
  assert.equal(reopened.run().lives, 3);
  assert.equal(reopened.run().score, 700);
  assert.equal(reopened.run().stats.livesLost, 3);
  assert.equal(loadScores()[0].score, 2000);
});

test('un allenamento dalla mappa salva i pezzi, non la partita né la classifica', () => {
  play(20);
  session.save();
  const mainRun = reopen().profile().progress.savedRun;
  session.startReplay(LEVELS[0]);
  session.world().events = [{ type: 'piece', pieceId: 'razzo-3', x: 0, y: 0 }];
  assert.deepEqual(session.recordStep().newPieces, ['razzo-3']);
  session.world().status = 'levelComplete';
  session.concludeCompletedLevel();
  const { progress } = reopen().profile();
  assert.deepEqual(progress.savedRun, mainRun);
  assert.equal(progress.pieces.has('razzo-3'), true);
  assert.deepEqual(loadScores(), []);
});

test('il livello bonus è un allenamento', () => {
  session.startReplay(BONUS_LEVELS[0]);
  assert.equal(session.world().level, BONUS_LEVELS[0]);
  assert.equal(session.run().mode, 'replay');
});

test('battere un boss dà il suo potere una volta sola', () => {
  session.run().levelIndex = LEVELS.findIndex(({ stage }) => stage === 'boss');
  session.restartLevel();
  session.world().status = 'levelComplete';
  session.recordStep();
  assert.deepEqual(session.newPowers().map(({ id }) => id), ['abbraccio']);
  session.concludeCompletedLevel();
  session.resumeSavedRun();
  session.chooseUpgrade({ apply() {} });
  assert.deepEqual(session.run().powers, ['abbraccio']);
  session.world().status = 'levelComplete';
  session.recordStep();
  assert.deepEqual(session.newPowers(), []);
});

function finishTrialLevel(seconds) {
  session.run().stats.levelTime = seconds;
  session.world().status = 'levelComplete';
  session.recordStep();
  return session.concludeTrialLevel();
}

function runTrial(seconds) {
  session.startTrial(1);
  const levels = LEVELS.filter(({ world, stage }) => world === 1 && stage !== 'boss');
  const results = levels.map(() => finishTrialLevel(seconds));
  assert.deepEqual(results.slice(0, -1), levels.slice(1).map(() => null));
  return results.at(-1);
}

test('la prova a tempo percorre il mondo senza boss, tiene il record e non tocca la partita', () => {
  session.save();
  const mainRun = reopen().profile().progress.savedRun;
  const first = runTrial(100);
  assert.equal(first.previousBest, null);
  assert.equal(first.position, 1);
  assert.ok(first.newAchievements.length > 0, 'gli obiettivi delle prove arrivano subito');
  const slower = runTrial(200);
  assert.equal(slower.previousBest, first.seconds);
  const { progress } = reopen().profile();
  assert.equal(progress.trials[1].bestSeconds, first.seconds);
  assert.deepEqual(progress.savedRun, mainRun);
  assert.deepEqual(loadScores(), []);
});

test('una prova abbandonata non lascia tempi', () => {
  session.startTrial(1);
  session.world().time = 5;
  session.save();
  session.leaveLevel();
  assert.equal(session.trialSeconds(), null);
  assert.deepEqual(reopen().profile().progress.trials, {});
});

test('al villaggio la missione si completa con la consegna, e il premio va alla partita principale', () => {
  const { progress } = session.profile();
  ['campanella-1', 'campanella-2', 'campanella-3'].forEach((id) => progress.pieces.add(id));
  progress.metNpcs.add('pina');
  session.save();
  const scoreBefore = progress.savedRun.run.score;
  session.openVillage();
  const npc = session.world().npcs.find(({ questId }) => questId === 'campanella');
  assert.equal(npc.state, 'ready');
  const { reward, newAchievements } = session.deliver('campanella');
  assert.ok(newAchievements.includes('missione-compiuta'));
  assert.equal(npc.state, 'done');
  const reopened = reopen().profile().progress;
  assert.equal(reopened.deliveredQuests.has('campanella'), true);
  assert.equal(reopened.savedRun.run.score, scoreBefore + reward.score);
});

test('gli obiettivi in attesa si uniscono in un solo avviso, senza scavalcare gli altri', () => {
  const achievement = (text) => ({ kind: 'achievement', title: 'Obiettivo sbloccato!', text });
  const queue = [achievement('Uno'), achievement('Due'), { kind: 'piece', text: 'Pezzo' }, achievement('Tre')];
  assert.equal(takeNextNotice(queue).text, 'Uno, Due');
  assert.equal(takeNextNotice(queue).text, 'Pezzo');
  assert.equal(takeNextNotice(queue).text, 'Tre');
});
