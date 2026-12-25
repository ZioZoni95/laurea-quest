// Fotografia di un livello in corso, da salvare e riprendere nello stesso punto.
//
// La mappa non si salva: bastano l'id del livello e un'impronta. Se la mappa o le regole sono cambiate,
// lo snapshot non vale più e si riparte dall'inizio della tappa.

import { levelById } from '../data/levels.js';
import { createRun } from './run.js';
import { createWorld } from './world.js';

export function createSnapshot(world) {
  const { level, events, ...state } = world;
  return structuredClone({ levelId: level.id, levelFingerprint: fingerprint(level), state });
}

/** Restituisce il mondo, oppure null se lo snapshot è rovinato o non corrisponde più al livello. */
export function restoreWorld(snapshot) {
  const level = levelById(snapshot?.levelId);
  if (!level || snapshot.levelFingerprint !== fingerprint(level)) return null;

  const model = createWorld(level, createRun('occhiali'));
  const { level: modelLevel, events, ...modelState } = model;
  if (!hasSameShape(snapshot.state, modelState)) return null;
  return { ...structuredClone(snapshot.state), level, events: [] };
}

function fingerprint(level) {
  const { rows, world, stage, doubleJump, ice, water, lowGravity } = level;
  const text = JSON.stringify([rows, world, stage, doubleJump, ice, water, lowGravity]);
  let hash = 0;
  for (let index = 0; index < text.length; index += 1) hash = (hash * 31 + text.charCodeAt(index)) % 4294967291;
  return hash;
}

// Elenchi che cambiano lunghezza giocando; gli altri devono averla uguale al livello appena creato.
const VARIABLE_LISTS = ['projectiles', 'enemyShots'];

function hasSameShape(value, model, name = '') {
  if (Array.isArray(model)) {
    if (!Array.isArray(value)) return false;
    if (VARIABLE_LISTS.includes(name)) return value.every(isShot);
    return value.length === model.length && model.every((item, index) => hasSameShape(value[index], item));
  }
  if (typeof model === 'object' && model !== null) {
    if (typeof value !== 'object' || value === null) return false;
    return Object.keys(model).every((key) => hasSameShape(value[key], model[key], key));
  }
  return typeof value === typeof model && (typeof model !== 'number' || Number.isFinite(value));
}

function isShot(shot) {
  return typeof shot === 'object' && shot !== null && ['x', 'y', 'w', 'h', 'vx', 'vy'].every((key) => Number.isFinite(shot[key]));
}
