// Dati salvati sul dispositivo: partite (una chiave ciascuna), classifiche, impostazioni, controller.

import { createProgress, deserializeProgress, serializeProgress } from '../core/progress.js';
import { keysStartingWith, readJson, removeKey, writeJson } from './deviceStore.js';

export const MAX_SCORES = 10;
export const MAX_NAME_LENGTH = 12;
export const MAX_PROFILES = 6;

const DEFAULT_NAME = 'Anonimo';
const DEFAULT_HERO = 'occhiali';
const HERO_IDS = [DEFAULT_HERO, 'ricci'];
const DEFAULT_SETTINGS = { music: 0.5, effects: 0.7 };

const PROFILE_PREFIX = 'laurea-quest.profile.';
const KEYS = {
  scores: 'laurea-quest.scores',
  settings: 'laurea-quest.settings',
  gamepads: 'laurea-quest.gamepads',
  trialTimes: 'laurea-quest.trial-times',
  lastProfile: 'laurea-quest.last-profile',
  // Obiettivi della versione 1, quando erano comuni a tutti: passano alla prima partita creata.
  legacyUnlocked: 'laurea-quest.unlocked',
};

function isPlainObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function setOfStrings(value) {
  return new Set(Array.isArray(value) ? value.filter((item) => typeof item === 'string') : []);
}

function finiteOr(value, fallback) {
  return Number.isFinite(value) ? value : fallback;
}

export function cleanName(name) {
  const collapsed = String(name ?? '').replace(/\s+/g, ' ').trim();
  // Array.from conta i caratteri interi: slice sulla stringa può spezzare un'emoji.
  return Array.from(collapsed).slice(0, MAX_NAME_LENGTH).join('').trim();
}

// ---- Partite salvate ----

function profileKey(id) {
  return PROFILE_PREFIX + id;
}

function profileIds() {
  return keysStartingWith(PROFILE_PREFIX).map((key) => key.slice(PROFILE_PREFIX.length));
}

/** La partita salvata, oppure null se manca o è illeggibile. I singoli campi rovinati tornano al valore iniziale. */
export function loadProfile(id) {
  const saved = readJson(profileKey(id));
  if (!isPlainObject(saved)) return null;
  return {
    id,
    name: cleanName(saved.name) || DEFAULT_NAME,
    heroId: HERO_IDS.includes(saved.heroId) ? saved.heroId : DEFAULT_HERO,
    progress: deserializeProgress(saved.progress),
    unlocked: setOfStrings(saved.unlocked),
    bestScore: finiteOr(saved.bestScore, 0),
    createdAt: finiteOr(saved.createdAt, 0),
    updatedAt: finiteOr(saved.updatedAt, 0),
  };
}

/** Partite leggibili, dalla più recente. */
export function listProfiles() {
  return profileIds()
    .map(loadProfile)
    .filter((profile) => profile !== null)
    .sort((a, b) => b.updatedAt - a.updatedAt);
}

/** Id delle partite che esistono ma non si possono aprire: l'interfaccia lo dice, invece di nasconderle. */
export function unreadableProfileIds() {
  return profileIds().filter((id) => loadProfile(id) === null);
}

/** Restituisce false se il dispositivo non ha accettato il salvataggio. */
export function saveProfile(profile) {
  profile.updatedAt = Date.now();
  return writeJson(profileKey(profile.id), {
    ...profile,
    progress: serializeProgress(profile.progress),
    unlocked: [...profile.unlocked],
  });
}

function newProfileId() {
  // crypto.randomUUID manca nelle pagine aperte da telefono via http.
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

/** Crea e salva una partita; null se ce ne sono già MAX_PROFILES. */
export function createProfile({ name, heroId }) {
  if (listProfiles().length >= MAX_PROFILES) return null;
  const profile = {
    id: newProfileId(),
    name: cleanName(name) || DEFAULT_NAME,
    heroId,
    progress: createProgress(),
    unlocked: setOfStrings(readJson(KEYS.legacyUnlocked)),
    bestScore: 0,
    createdAt: Date.now(),
    updatedAt: 0,
  };
  const isSaved = saveProfile(profile);
  if (isSaved) removeKey(KEYS.legacyUnlocked);
  setLastProfileId(profile.id);
  return profile;
}

/** I punteggi già in classifica restano. */
export function deleteProfile(id) {
  removeKey(profileKey(id));
}

export function setLastProfileId(id) {
  writeJson(KEYS.lastProfile, id);
}

/** Ultima partita usata; se non c'è più, la più recente; null se non ce ne sono. */
export function lastProfileId() {
  const id = readJson(KEYS.lastProfile);
  if (typeof id === 'string' && loadProfile(id)) return id;
  return listProfiles()[0]?.id ?? null;
}

// ---- Classifica ----

function isValidScore(entry) {
  return isPlainObject(entry) && typeof entry.name === 'string' && Number.isFinite(entry.score);
}

/** Righe { name, score, level, hero, profileId }. Nella versione 1 `level` era un numero e `profileId` mancava. */
export function loadScores() {
  const saved = readJson(KEYS.scores);
  if (!Array.isArray(saved)) return [];
  return saved
    .filter(isValidScore)
    .sort((a, b) => b.score - a.score)
    .slice(0, MAX_SCORES);
}

/** Tiene in classifica il punteggio migliore della partita. Restituisce la sua posizione (1-10), o null se non c'è. */
export function recordScore(profile, score, levelLabel) {
  if (score > profile.bestScore) profile.bestScore = score;
  const scores = loadScores();
  const previousIndex = scores.findIndex((entry) => entry.profileId === profile.id);
  const isImprovement = score > 0 && (previousIndex === -1 || score > scores[previousIndex].score);
  if (!isImprovement) return previousIndex === -1 ? null : previousIndex + 1;

  if (previousIndex !== -1) scores.splice(previousIndex, 1);
  // A parità di punti resta davanti chi ha giocato prima.
  const position = scores.filter((entry) => entry.score >= score).length + 1;
  if (position > MAX_SCORES) return null;
  scores.splice(position - 1, 0, {
    name: profile.name, score, level: levelLabel, hero: profile.heroId, profileId: profile.id,
  });
  writeJson(KEYS.scores, scores.slice(0, MAX_SCORES));
  return position;
}

/** Azzera punteggi e tempi delle prove. I record di ogni partita restano nella partita. */
export function clearScores() {
  writeJson(KEYS.scores, []);
  writeJson(KEYS.trialTimes, {});
}

// ---- Tempi delle prove ----

function isValidTime(entry) {
  return isPlainObject(entry) && typeof entry.name === 'string' && entry.seconds > 0;
}

function loadAllTrialTimes() {
  const saved = readJson(KEYS.trialTimes);
  return isPlainObject(saved) ? saved : {};
}

/** Tempi di tutte le persone per un mondo, dal migliore: [{ name, seconds, profileId }]. */
export function loadTrialTimes(worldId) {
  const saved = loadAllTrialTimes()[worldId];
  if (!Array.isArray(saved)) return [];
  return saved.filter(isValidTime).sort((a, b) => a.seconds - b.seconds).slice(0, MAX_PROFILES);
}

/** Tiene il tempo migliore di ogni partita. Restituisce la sua posizione (da 1), o null se è fuori classifica. */
export function recordTrialTime(profile, worldId, seconds) {
  const times = loadTrialTimes(worldId);
  const previous = times.find((entry) => entry.profileId === profile.id);
  if (!previous || seconds < previous.seconds) {
    const others = times.filter((entry) => entry !== previous);
    others.push({ name: profile.name, seconds, profileId: profile.id });
    writeJson(KEYS.trialTimes, { ...loadAllTrialTimes(), [worldId]: others });
  }
  const position = loadTrialTimes(worldId).findIndex((entry) => entry.profileId === profile.id) + 1;
  return position || null;
}

// ---- Impostazioni e controller ----

function validVolume(value, fallback) {
  return Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : fallback;
}

export function loadSettings() {
  const saved = readJson(KEYS.settings);
  const settings = isPlainObject(saved) ? saved : {};
  return {
    music: validVolume(settings.music, DEFAULT_SETTINGS.music),
    effects: validVolume(settings.effects, DEFAULT_SETTINGS.effects),
    // Ultimo nome scritto: nella versione 1 serviva per la classifica, ora si propone creando una partita.
    lastName: cleanName(settings.lastName),
  };
}

export function saveSettings(settings) {
  writeJson(KEYS.settings, settings);
}

/** Mappature personalizzate dei controller: { [gamepad.id]: mapping }. */
export function loadGamepadMappings() {
  const saved = readJson(KEYS.gamepads);
  return isPlainObject(saved) ? saved : {};
}

export function saveGamepadMappings(mappings) {
  writeJson(KEYS.gamepads, mappings);
}
