import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  assignBinding, completeMapping, decodeHat, defaultMapping, detectBinding, isValidMapping, readActions, snapshotGamepad,
} from '../src/input/gamepad.js';

const HAT_REST = 9 / 7;

function pad({ mapping = 'standard', buttonCount = 17, pressed = [], axes = [0, 0, 0, 0] } = {}) {
  const buttons = Array.from({ length: buttonCount }, (_, index) => pressed.includes(index));
  return { id: 'prova', mapping, buttons, axes };
}

function activeActions(snapshot, mapping = defaultMapping(snapshot)) {
  const actions = readActions(mapping, snapshot);
  return Object.keys(actions).filter((action) => actions[action]);
}

test('mappatura standard: tasti, croce e levetta', () => {
  assert.deepEqual(activeActions(pad({ pressed: [0] })), ['jump']);
  assert.deepEqual(activeActions(pad({ pressed: [2] })), ['throw']);
  assert.deepEqual(activeActions(pad({ pressed: [9] })), ['pause']);
  assert.deepEqual(activeActions(pad({ pressed: [14] })), ['left']);
  assert.deepEqual(activeActions(pad({ axes: [0.9, 0, 0, 0] })), ['right']);
});

test('la zona morta ignora una levetta imprecisa', () => {
  assert.deepEqual(activeActions(pad({ axes: [0.3, -0.25, 0, 0] })), []);
});

test('controller non standard con croce sugli assi 6 e 7', () => {
  const clone = { mapping: '', buttonCount: 11 };
  assert.deepEqual(activeActions(pad({ ...clone, axes: [0, 0, -1, 0, 0, -1, -1, 0] })), ['left']);
  assert.deepEqual(activeActions(pad({ ...clone, axes: [0, 0, -1, 0, 0, -1, 0, 1] })), ['down']);
  assert.deepEqual(activeActions(pad({ ...clone, pressed: [7], axes: [0, 0, -1, 0, 0, -1, 0, 0] })), ['pause']);
});

test('controller non standard con croce su un solo asse hat', () => {
  const withHat = (value) => pad({ mapping: '', buttonCount: 12, axes: [0, 0, 0, 0, 0, 0, 0, 0, 0, value] });
  assert.deepEqual(activeActions(withHat(HAT_REST)), []);
  assert.deepEqual(activeActions(withHat(-1)), ['up']);
  assert.deepEqual(activeActions(withHat(5 / 7)), ['left']);
  assert.deepEqual(activeActions(withHat(-1 / 7)), ['right', 'down']);
});

test('valori hat', () => {
  assert.deepEqual(decodeHat(1), ['left', 'up']);
  assert.deepEqual(decodeHat(1 / 7), ['down']);
  assert.deepEqual(decodeHat(0), []);
  assert.deepEqual(decodeHat(23 / 7), []);
  assert.deepEqual(decodeHat(undefined), []);
});

test('la riassegnazione riconosce un pulsante', () => {
  assert.deepEqual(detectBinding(pad(), pad({ pressed: [5] })), { type: 'button', index: 5 });
  assert.equal(detectBinding(pad({ pressed: [5] }), pad({ pressed: [5] })), null);
});

test('la riassegnazione riconosce un grilletto che a riposo vale -1', () => {
  const rest = pad({ axes: [0, 0, -1, 0] });
  assert.equal(detectBinding(rest, rest), null);
  const binding = detectBinding(rest, pad({ axes: [0, 0, 0.8, 0] }));
  assert.deepEqual(binding, { type: 'axis', index: 2, direction: 1, rest: -1 });

  const mapping = assignBinding(defaultMapping(rest), 'throw', binding);
  assert.deepEqual(activeActions(rest, mapping), []);
  assert.deepEqual(activeActions(pad({ axes: [0, 0, 1, 0] }), mapping), ['throw']);
});

test('un grilletto che a riposo vale 1 funziona al contrario', () => {
  const rest = pad({ axes: [0, 0, 1, 0] });
  const mapping = assignBinding(defaultMapping(rest), 'jump', detectBinding(rest, pad({ axes: [0, 0, -1, 0] })));
  assert.deepEqual(activeActions(rest, mapping), []);
  assert.deepEqual(activeActions(pad({ axes: [0, 0, -1, 0] }), mapping), ['jump']);
});

test('la riassegnazione riconosce la croce hat, non una diagonale', () => {
  const withHat = (value) => pad({ mapping: '', axes: [0, 0, 0, 0, 0, 0, 0, 0, 0, value] });
  assert.deepEqual(detectBinding(withHat(HAT_REST), withHat(1 / 7)), { type: 'hat', index: 9, direction: 'down' });
  assert.equal(detectBinding(withHat(HAT_REST), withHat(-1 / 7)), null);
});

test('assegnare un tasto già usato scambia le due azioni', () => {
  const mapping = assignBinding(defaultMapping(pad()), 'jump', { type: 'button', index: 9 });
  assert.deepEqual(mapping.jump, [{ type: 'button', index: 9 }]);
  assert.deepEqual(mapping.pause, [{ type: 'button', index: 0 }]);
});

test('le mappature salvate rovinate vengono rifiutate', () => {
  assert.equal(isValidMapping(defaultMapping(pad())), true);
  assert.equal(isValidMapping(undefined), false);
  assert.equal(isValidMapping({ jump: [] }), false);
  assert.equal(isValidMapping({ ...defaultMapping(pad()), jump: [{ type: 'button', index: -1 }] }), false);
});

test('i poteri hanno un comando iniziale su Y, LB e RB', () => {
  for (const mapping of ['standard', '']) {
    assert.deepEqual(activeActions(pad({ mapping, pressed: [5] })), ['dash']);
    assert.deepEqual(activeActions(pad({ mapping, pressed: [3] })), ['hug']);
    assert.deepEqual(activeActions(pad({ mapping, pressed: [4] })), ['calm']);
  }
});

test('una configurazione salvata prima dei poteri resta valida e viene completata', () => {
  const defaults = defaultMapping(pad());
  const { dash, hug, calm, ...old } = defaults;
  const saved = { ...old, jump: [{ type: 'button', index: 3 }] };
  assert.equal(isValidMapping(saved), true);
  const completed = completeMapping(saved, defaults);
  assert.deepEqual(completed.jump, saved.jump);
  assert.deepEqual(completed.dash, dash);
  assert.deepEqual(completed.hug, [], 'il tasto 4 è già del salto');
  assert.deepEqual(activeActions(pad({ pressed: [3] }), completed), ['jump']);
});

test('assegnare un comando non ne regala uno a chi non ne aveva', () => {
  const mapping = { ...defaultMapping(pad()), hug: [] };
  const result = assignBinding(mapping, 'dash', { type: 'button', index: 7 });
  assert.deepEqual(result.hug, []);
  assert.deepEqual(result.dash, [{ type: 'button', index: 7 }]);
});

test('la fotografia legge anche i pulsanti analogici', () => {
  const snapshot = snapshotGamepad({
    id: 'x', mapping: '', axes: [0], buttons: [{ pressed: false, value: 0.8 }, { pressed: false, value: 0.1 }],
  });
  assert.deepEqual(snapshot.buttons, [true, false]);
});
