// Riunisce tastiera, controller e tocco in un unico stato dei comandi.

import {
  REMAPPABLE_ACTIONS, assignBinding, completeMapping, defaultMapping, describeBinding,
  detectBinding, isValidMapping, readActions, snapshotGamepad,
} from './gamepad.js';
import { createKeyboard } from './keyboard.js';
import { createTouch } from './touch.js';
import { loadGamepadMappings, saveGamepadMappings } from '../ui/storage.js';

const HELD_ACTIONS = ['left', 'right', 'up', 'down', 'jump', 'throw', 'dash', 'hug', 'calm'];
const PRESSED_ACTIONS = [...HELD_ACTIONS, 'confirm', 'back', 'pause'];
// Nei menu il tasto di salto conferma e quello di lancio torna indietro.
const GAMEPAD_MENU_ALIASES = { jump: 'confirm', throw: 'back' };
// Tempo massimo di attesa del rilascio prima di fotografare la posizione a riposo.
const REST_TIMEOUT_MS = 1000;

const NO_ACTIONS = Object.fromEntries(REMAPPABLE_ACTIONS.map((action) => [action, false]));

function noPresses() {
  return Object.fromEntries(PRESSED_ACTIONS.map((action) => [action, false]));
}

function connectedGamepads() {
  // getGamepads manca o lancia un errore in pagine non sicure o incorporate.
  try {
    return [...navigator.getGamepads()].filter((gamepad) => gamepad?.connected);
  } catch {
    return [];
  }
}

export function createInput(touchRoot) {
  // Le pressioni restano qui finché qualcuno non le consuma: non si perdono fra due fotogrammi.
  let pressed = noPresses();
  const press = (action) => { pressed[action] = true; };

  const keyboard = createKeyboard(press);
  const touch = createTouch(touchRoot, press);

  const savedMappings = loadGamepadMappings();
  const disconnectCallbacks = [];
  let activeIndex = null;
  let snapshot = null;
  let gamepadActions = NO_ACTIONS;
  let remap = null; // { action, onDone, startedAt, rest }

  /** Usa il controller su cui è stato premuto un tasto per ultimo. */
  function findActiveGamepad() {
    const gamepads = connectedGamepads();
    const current = gamepads.find((gamepad) => gamepad.index === activeIndex);
    if (current?.buttons.some((item) => item.pressed)) return current;
    const justUsed = gamepads.find((gamepad) => gamepad.buttons.some((item) => item.pressed));
    return justUsed ?? current ?? gamepads[0] ?? null;
  }

  function currentMapping() {
    const saved = savedMappings[snapshot.id];
    const defaults = defaultMapping(snapshot);
    return isValidMapping(saved) ? completeMapping(saved, defaults) : defaults;
  }

  function updateRemap() {
    if (!remap.rest) {
      const isAtRest = Object.values(readActions(currentMapping(), snapshot)).every((active) => !active);
      const hasWaitedEnough = performance.now() - remap.startedAt > REST_TIMEOUT_MS;
      if (isAtRest || hasWaitedEnough) remap.rest = snapshot;
      return;
    }
    const binding = detectBinding(remap.rest, snapshot);
    if (!binding) return;
    const { action, onDone } = remap;
    remap = null;
    savedMappings[snapshot.id] = assignBinding(currentMapping(), action, binding);
    saveGamepadMappings(savedMappings);
    onDone(binding);
  }

  function pressNewActions(actions) {
    for (const action of REMAPPABLE_ACTIONS) {
      if (!actions[action] || gamepadActions[action]) continue;
      press(action);
      if (GAMEPAD_MENU_ALIASES[action]) press(GAMEPAD_MENU_ALIASES[action]);
    }
  }

  function poll() {
    const gamepad = findActiveGamepad();
    activeIndex = gamepad?.index ?? null;
    snapshot = gamepad ? snapshotGamepad(gamepad) : null;
    if (!snapshot) {
      gamepadActions = NO_ACTIONS;
      return;
    }
    const wasRemapping = remap !== null;
    if (wasRemapping) updateRemap();
    const actions = readActions(currentMapping(), snapshot);
    // Il tasto appena assegnato è ancora premuto: non deve anche confermare o annullare.
    if (!wasRemapping) pressNewActions(actions);
    gamepadActions = actions;
  }

  function consumePressed() {
    const held = Object.fromEntries(HELD_ACTIONS.map((action) => [
      action,
      gamepadActions[action] || keyboard.isHeld(action) || touch.isHeld(action),
    ]));
    const result = { held, pressed };
    pressed = noPresses();
    return result;
  }

  window.addEventListener('gamepaddisconnected', (event) => {
    if (activeIndex !== null && event.gamepad.index !== activeIndex) return;
    disconnectCallbacks.forEach((callback) => callback());
  });

  return {
    poll,
    consumePressed,
    /** Pulsanti a schermo che non servono sempre: fra 'down', 'dash', 'hug' e 'calm'. */
    showOptionalButtons: touch.showOptionalButtons,
    gamepadName: () => snapshot?.id ?? null,
    /** { jump: 'Tasto 1', … } oppure null se non c'è un controller. */
    gamepadBindingLabels() {
      if (!snapshot) return null;
      const mapping = currentMapping();
      return Object.fromEntries(REMAPPABLE_ACTIONS.map((action) => [
        action,
        mapping[action].map(describeBinding).join(' / ') || 'da scegliere',
      ]));
    },
    startGamepadRemap(action, onDone) {
      remap = { action, onDone, startedAt: performance.now(), rest: null };
    },
    cancelGamepadRemap() {
      remap = null;
    },
    resetGamepadMapping() {
      if (!snapshot) return;
      delete savedMappings[snapshot.id];
      saveGamepadMappings(savedMappings);
    },
    onGamepadDisconnect(callback) {
      disconnectCallbacks.push(callback);
    },
  };
}
