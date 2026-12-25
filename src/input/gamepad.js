// Lettura dei controller: funzioni pure, senza browser, provate in tests/gamepad.test.js.
//
// Una "mappatura" associa a ogni azione una lista di comandi fisici:
//   { type: 'button', index }
//   { type: 'axis', index, direction: 1 | -1, rest }   rest = valore a riposo
//   { type: 'hat', index, direction: 'up' | 'right' | 'down' | 'left' }

const BASIC_ACTIONS = ['jump', 'throw', 'pause', 'left', 'right', 'up', 'down'];
// Aggiunte dopo: una configurazione salvata in passato può non averle.
const POWER_ACTIONS = ['dash', 'hug', 'calm'];
export const REMAPPABLE_ACTIONS = [...BASIC_ACTIONS, ...POWER_ACTIONS];

const HAT_DIRECTIONS = ['up', 'right', 'down', 'left'];
// Quota della corsa disponibile oltre la quale un asse conta come premuto (zona morta).
const DEAD_ZONE = 0.4;
// Corsa minima per riconoscere un asse durante la riassegnazione: più alta della zona
// morta, così una levetta imprecisa non viene scelta per sbaglio.
const DETECTION_TRAVEL = 0.6;
// Molti controller economici riportano l'intera croce sull'asse 9 come otto valori
// equidistanti fra -1 (su) e 1 (su-sinistra), in senso orario.
const HAT_AXIS = 9;
const HAT_STEP = 2 / 7;
const HAT_TOLERANCE = 0.06;

const button = (index) => ({ type: 'button', index });
const axis = (index, direction) => ({ type: 'axis', index, direction, rest: 0 });
const hat = (direction) => ({ type: 'hat', index: HAT_AXIS, direction });

/** Copia i dati utili: alcuni browser riusano lo stesso oggetto Gamepad a ogni lettura. */
export function snapshotGamepad(gamepad) {
  return {
    id: gamepad.id,
    mapping: gamepad.mapping,
    buttons: gamepad.buttons.map((item) => item.pressed || item.value > 0.5),
    axes: [...gamepad.axes],
  };
}

const STICK_DIRECTIONS = {
  left: [axis(0, -1)],
  right: [axis(0, 1)],
  up: [axis(1, -1)],
  down: [axis(1, 1)],
};

function withExtraDirections(directions, extra) {
  return Object.fromEntries(
    HAT_DIRECTIONS.map((direction) => [direction, [...directions[direction], extra[direction]]]),
  );
}

const BUTTON_CROSS = { up: button(12), down: button(13), left: button(14), right: button(15) };
const AXIS_CROSS = { left: axis(6, -1), right: axis(6, 1), up: axis(7, -1), down: axis(7, 1) };
const HAT_CROSS = { up: hat('up'), right: hat('right'), down: hat('down'), left: hat('left') };

// Le posizioni di Y, LB e RB sono le stesse anche sui controller che il browser non riconosce.
const POWER_BUTTONS = { dash: [button(5)], hug: [button(3)], calm: [button(4)] };

const STANDARD_MAPPING = {
  jump: [button(0)],
  throw: [button(2), button(1)],
  ...POWER_BUTTONS,
  pause: [button(9)],
  ...withExtraDirections(STICK_DIRECTIONS, BUTTON_CROSS),
};

/** Ipotesi migliore per i controller che il browser non riconosce (mapping vuoto). */
function genericMapping({ buttons, axes }) {
  const isLinuxXboxLayout = axes.length === 8 && buttons.length <= 11;
  let directions = STICK_DIRECTIONS;
  if (axes.length === 8) directions = withExtraDirections(directions, AXIS_CROSS);
  if (axes.length > HAT_AXIS) directions = withExtraDirections(directions, HAT_CROSS);
  if (buttons.length >= 16) directions = withExtraDirections(directions, BUTTON_CROSS);
  return {
    jump: [button(0)],
    throw: [button(2), button(1)],
    ...POWER_BUTTONS,
    pause: [button(isLinuxXboxLayout ? 7 : 9)],
    ...directions,
  };
}

export function defaultMapping(snapshot) {
  return snapshot.mapping === 'standard' ? STANDARD_MAPPING : genericMapping(snapshot);
}

/** Direzioni indicate da un asse "hat"; lista vuota se la croce è a riposo. */
export function decodeHat(value) {
  const position = Math.round((value + 1) / HAT_STEP);
  const isKnownPosition = position >= 0 && position <= 7
    && Math.abs(value - (position * HAT_STEP - 1)) <= HAT_TOLERANCE;
  if (!isKnownPosition) return [];
  const first = HAT_DIRECTIONS[Math.floor(position / 2)];
  const isDiagonal = position % 2 === 1;
  return isDiagonal ? [first, HAT_DIRECTIONS[(Math.floor(position / 2) + 1) % 4]] : [first];
}

function isAxisActive({ index, direction, rest }, axes) {
  const value = axes[index];
  if (value === undefined) return false;
  // Un grilletto a riposo su -1 ha corsa 2, una levetta centrata ha corsa 1.
  const availableTravel = Math.max(1 - rest * direction, DEAD_ZONE);
  return (value - rest) * direction > availableTravel * DEAD_ZONE;
}

export function isBindingActive(binding, snapshot) {
  switch (binding.type) {
    case 'button': return snapshot.buttons[binding.index] === true;
    case 'axis': return isAxisActive(binding, snapshot.axes);
    case 'hat': return decodeHat(snapshot.axes[binding.index]).includes(binding.direction);
    default: return false;
  }
}

/** Restituisce { jump: boolean, throw: boolean, … } per tutte le azioni. */
export function readActions(mapping, snapshot) {
  return Object.fromEntries(REMAPPABLE_ACTIONS.map((action) => [
    action,
    mapping[action].some((binding) => isBindingActive(binding, snapshot)),
  ]));
}

function detectButton(rest, current) {
  const index = current.buttons.findIndex((pressed, i) => pressed && !rest.buttons[i]);
  return index === -1 ? null : button(index);
}

function isHatAxis(index, restValue) {
  // Il valore a riposo di un hat è fuori dall'intervallo normale (circa 1,29 o 3,29).
  return index === HAT_AXIS || restValue > 1.1;
}

function detectHat(rest, current) {
  for (const [index, value] of current.axes.entries()) {
    if (!isHatAxis(index, rest.axes[index]) || value === rest.axes[index]) continue;
    const directions = decodeHat(value);
    if (directions.length === 1) return { type: 'hat', index, direction: directions[0] };
  }
  return null;
}

function detectAxis(rest, current) {
  let best = null;
  let bestTravel = DETECTION_TRAVEL;
  for (const [index, value] of current.axes.entries()) {
    const restValue = rest.axes[index];
    if (isHatAxis(index, restValue)) continue;
    const travel = Math.abs(value - restValue);
    if (travel < bestTravel) continue;
    bestTravel = travel;
    best = { type: 'axis', index, direction: value > restValue ? 1 : -1, rest: restValue };
  }
  return best;
}

/** Confronta il controller con la sua posizione a riposo; null se nulla è stato premuto. */
export function detectBinding(rest, current) {
  return detectButton(rest, current) ?? detectHat(rest, current) ?? detectAxis(rest, current);
}

function isSameControl(a, b) {
  return a.type === b.type && a.index === b.index && a.direction === b.direction;
}

/**
 * Assegna un comando a un'azione, togliendolo alle altre. Se un'altra azione resta senza
 * comandi riceve quelli vecchi (scambio), così nessuna azione diventa irraggiungibile.
 */
export function assignBinding(mapping, action, binding) {
  const result = {};
  for (const other of REMAPPABLE_ACTIONS) {
    const remaining = mapping[other].filter((item) => !isSameControl(item, binding));
    const hasLostItsControl = mapping[other].length > 0 && remaining.length === 0;
    result[other] = hasLostItsControl ? mapping[action] : remaining;
  }
  result[action] = [binding];
  return result;
}

function isValidBinding(binding) {
  if (!Number.isInteger(binding?.index) || binding.index < 0) return false;
  switch (binding.type) {
    case 'button': return true;
    case 'axis': return Math.abs(binding.direction) === 1 && Number.isFinite(binding.rest);
    case 'hat': return HAT_DIRECTIONS.includes(binding.direction);
    default: return false;
  }
}

/** Controlla una mappatura letta dai salvataggi, che potrebbe essere rovinata. */
export function isValidMapping(mapping) {
  return BASIC_ACTIONS.every((action) => {
    const bindings = mapping?.[action];
    return Array.isArray(bindings) && bindings.length > 0 && bindings.every(isValidBinding);
  });
}

/**
 * Aggiunge a una mappatura salvata le azioni che non conosceva, con i comandi iniziali.
 * Un comando già usato per altro resta dov'è: l'azione nuova parte senza comando e si assegna a mano.
 */
export function completeMapping(saved, defaults) {
  const isTaken = (binding) => BASIC_ACTIONS.some((action) =>
    saved[action].some((item) => isSameControl(item, binding)));
  const completed = { ...saved };
  for (const action of POWER_ACTIONS) {
    const bindings = saved[action];
    const isUsable = Array.isArray(bindings) && bindings.every(isValidBinding);
    if (!isUsable) completed[action] = defaults[action].filter((binding) => !isTaken(binding));
  }
  return completed;
}

const HAT_LABELS = { up: 'Croce ▲', right: 'Croce ▶', down: 'Croce ▼', left: 'Croce ◀' };

export function describeBinding(binding) {
  switch (binding.type) {
    case 'button': return `Tasto ${binding.index + 1}`;
    case 'axis': return `Asse ${binding.index + 1} ${binding.direction > 0 ? '+' : '−'}`;
    default: return HAT_LABELS[binding.direction];
  }
}
