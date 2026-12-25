import assert from 'node:assert/strict';
import { afterEach, beforeEach, test } from 'node:test';

import { createRun } from '../src/core/run.js';
import {
  MAX_PROFILES, cleanName, clearScores, createProfile, deleteProfile, lastProfileId, listProfiles, loadGamepadMappings,
  loadProfile, loadScores, loadSettings, loadTrialTimes, recordScore,
  recordTrialTime, saveGamepadMappings, saveProfile, saveSettings, setLastProfileId,
  unreadableProfileIds,
} from '../src/ui/storage.js';
import { createFakeStorage, useStorage } from './helpers/fake-storage.js';

const SCORES_KEY = 'laurea-quest.scores';
const UNLOCKED_KEY = 'laurea-quest.unlocked';
const PROFILE_PREFIX = 'laurea-quest.profile.';

let storage;

beforeEach(() => {
  storage = createFakeStorage();
  useStorage(storage);
});

// Le copie in memoria valgono per tutto il processo: scrivere su un dispositivo funzionante le toglie.
afterEach(() => {
  useStorage(createFakeStorage());
  [...listProfiles().map(({ id }) => id), ...unreadableProfileIds()].forEach(deleteProfile);
  clearScores();
});

const profileNamed = (name) => createProfile({ name, heroId: 'ricci' });

// ---- Partite ----

test('una partita salvata si rilegge uguale', () => {
  const profile = profileNamed('Anna');
  profile.progress.pieces.add('torta-1');
  profile.progress.savedRun = { run: createRun('ricci', { levelIndex: 1 }), worldSnapshot: null };
  profile.unlocked.add('matricola');
  assert.equal(saveProfile(profile), true);
  assert.deepEqual(loadProfile(profile.id), profile);
});

test('le partite di persone diverse sono separate, anche con lo stesso nome', () => {
  const first = profileNamed('Anna');
  const second = profileNamed('Anna');
  first.progress.pieces.add('torta-1');
  saveProfile(first);
  assert.notEqual(first.id, second.id);
  assert.equal(loadProfile(second.id).progress.pieces.size, 0);
  deleteProfile(second.id);
  assert.deepEqual(listProfiles().map(({ id }) => id), [first.id]);
});

test(`si possono creare al massimo ${MAX_PROFILES} partite`, () => {
  for (let i = 1; i <= MAX_PROFILES; i += 1) assert.ok(profileNamed(`P${i}`));
  assert.equal(profileNamed('Troppi'), null);
});

test('si ricorda l’ultima partita usata, e se è stata eliminata propone la più recente', () => {
  assert.equal(lastProfileId(), null);
  const first = profileNamed('Anna');
  const second = profileNamed('Bruno');
  assert.equal(lastProfileId(), second.id);
  setLastProfileId(first.id);
  assert.equal(lastProfileId(), first.id);
  deleteProfile(first.id);
  assert.equal(lastProfileId(), second.id);
});

test('un salvataggio illeggibile non fa perdere gli altri', () => {
  const good = profileNamed('Anna');
  storage.setItem(`${PROFILE_PREFIX}rotto`, '{"name":');
  storage.setItem(`${PROFILE_PREFIX}lista`, '[]');
  assert.deepEqual(listProfiles().map(({ name }) => name), ['Anna']);
  assert.deepEqual(unreadableProfileIds().sort(), ['lista', 'rotto']);
  assert.ok(loadProfile(good.id));
});

test('i singoli campi rovinati tornano al valore iniziale', () => {
  storage.setItem(`${PROFILE_PREFIX}x`, JSON.stringify({
    name: '', heroId: 'drago', progress: { pieces: ['torta-1', 'boh'], savedRun: { run: {} } }, unlocked: [3, 'matricola'], bestScore: 'tanti',
  }));
  const profile = loadProfile('x');
  assert.equal(profile.name, 'Anonimo');
  assert.equal(profile.heroId, 'occhiali');
  assert.deepEqual([...profile.progress.pieces], ['torta-1']);
  assert.equal(profile.progress.savedRun, null);
  assert.deepEqual([...profile.unlocked], ['matricola']);
  assert.equal(profile.bestScore, 0);
});

test('a memoria piena il salvataggio lo segnala, il gioco prosegue e su disco resta la versione precedente', () => {
  const profile = profileNamed('Anna');
  const savedBefore = storage.getItem(PROFILE_PREFIX + profile.id);
  storage.fillUp();
  profile.progress.pieces.add('torta-1');
  assert.equal(saveProfile(profile), false);
  assert.equal(loadProfile(profile.id).progress.pieces.size, 1);
  assert.equal(storage.getItem(PROFILE_PREFIX + profile.id), savedBefore);
});

test('senza localStorage i dati restano in memoria', () => {
  useStorage(undefined);
  const profile = profileNamed('Anna');
  assert.equal(saveProfile(profile), false);
  assert.deepEqual(listProfiles().map(({ name }) => name), ['Anna']);
  assert.equal(recordScore(profile, 100, '1-1'), 1);
});

// ---- Passaggio dalla versione 1 ----

test('gli obiettivi della versione 1 passano alla prima partita creata', () => {
  storage.setItem(UNLOCKED_KEY, '["matricola","cin-cin"]');
  assert.deepEqual([...profileNamed('Anna').unlocked], ['matricola', 'cin-cin']);
  assert.equal(profileNamed('Bruno').unlocked.size, 0);
});

test('se la prima partita non si salva, gli obiettivi della versione 1 non vanno persi', () => {
  storage.setItem(UNLOCKED_KEY, '["matricola"]');
  storage.fillUp();
  profileNamed('Anna');
  assert.equal(storage.getItem(UNLOCKED_KEY), '["matricola"]');
});

test('la classifica della versione 1 resta insieme ai punteggi nuovi', () => {
  storage.setItem(SCORES_KEY, JSON.stringify([{ name: 'Vecchio', score: 200, level: 3, hero: 'ricci' }]));
  assert.equal(recordScore(profileNamed('Anna'), 100, '1-1'), 2);
  assert.deepEqual(loadScores().map(({ name, level }) => [name, level]), [['Vecchio', 3], ['Anna', '1-1']]);
});

// ---- Classifica ----

test('in classifica ogni partita ha una riga sola, col punteggio migliore', () => {
  const anna = profileNamed('Anna');
  const bruno = profileNamed('Bruno');
  assert.equal(recordScore(anna, 100, '1-1'), 1);
  assert.equal(recordScore(bruno, 300, '2-1'), 1);
  assert.equal(recordScore(anna, 400, '3-1'), 1);
  assert.equal(recordScore(anna, 50, '1-1'), 1);
  assert.deepEqual(loadScores().map(({ name, score }) => [name, score]), [['Anna', 400], ['Bruno', 300]]);
  assert.equal(anna.bestScore, 400);
});

test('a parità di punti resta davanti chi ha giocato prima', () => {
  recordScore(profileNamed('Prima'), 100, '1-1');
  assert.equal(recordScore(profileNamed('Dopo'), 100, '1-1'), 2);
});

test('la classifica tiene i 10 migliori e ignora gli zero punti', () => {
  const rows = Array.from({ length: 10 }, (_, index) => ({ name: `G${index}`, score: 10 + index }));
  storage.setItem(SCORES_KEY, JSON.stringify(rows));
  const profile = profileNamed('Anna');
  assert.equal(recordScore(profile, 0, '1-1'), null);
  assert.equal(recordScore(profile, 5, '1-1'), null);
  assert.equal(recordScore(profile, 15, '1-1'), 6);
  assert.equal(loadScores().length, 10);
});

test('una classifica rovinata riparte vuota', () => {
  for (const text of ['{rotto', 'null', '42', '[null, {"score":"x"}]']) {
    storage.setItem(SCORES_KEY, text);
    assert.deepEqual(loadScores(), []);
  }
});

// ---- Impostazioni ----

test('i tempi delle prove sono per mondo, uno per partita, dal migliore', () => {
  const anna = profileNamed('Anna');
  const bruno = profileNamed('Bruno');
  assert.equal(recordTrialTime(anna, 'lava', 90), 1);
  assert.equal(recordTrialTime(bruno, 'lava', 80), 1);
  assert.equal(recordTrialTime(anna, 'lava', 95), 2);
  assert.deepEqual(loadTrialTimes('lava').map(({ name, seconds }) => [name, seconds]), [['Bruno', 80], ['Anna', 90]]);
  assert.deepEqual(loadTrialTimes('nuvole'), []);
  clearScores();
  assert.deepEqual(loadTrialTimes('lava'), []);
});

test('tempi rovinati vengono ignorati', () => {
  storage.setItem('laurea-quest.trial-times', JSON.stringify({ lava: [{ name: 'Anna', seconds: 'x' }, null], nuvole: 3 }));
  assert.deepEqual(loadTrialTimes('lava'), []);
  assert.deepEqual(loadTrialTimes('nuvole'), []);
});

test('il nome è ripulito e limitato a 12 caratteri', () => {
  assert.equal(cleanName('  Maria   Rossi  '), 'Maria Rossi');
  assert.equal(cleanName('abcdefghijklmnop'), 'abcdefghijkl');
});

test('impostazioni e controller vengono riletti; quelli rovinati tornano ai valori iniziali', () => {
  saveSettings({ music: 0.2, effects: 5, lastName: 'Davide' });
  saveGamepadMappings({ pad: { jump: [] } });
  assert.deepEqual(loadSettings(), { music: 0.2, effects: 1, lastName: 'Davide' });
  assert.deepEqual(loadGamepadMappings(), { pad: { jump: [] } });
  storage.setItem('laurea-quest.settings', '{rotto');
  storage.setItem('laurea-quest.gamepads', '[]');
  assert.deepEqual(loadSettings(), { music: 0.5, effects: 0.7, lastName: '' });
  assert.deepEqual(loadGamepadMappings(), {});
});
