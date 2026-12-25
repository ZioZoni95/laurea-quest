// Tastiera. Usa event.code (posizione fisica del tasto), indipendente dal layout.
// Ctrl e Alt non sono usati: attivano scorciatoie del browser o del sistema. Lo scatto è anche su K
// perché Maiusc premuto cinque volte di fila apre i Tasti permanenti di Windows.

const KEY_ACTIONS = {
  ArrowLeft: ['left'],
  KeyA: ['left'],
  ArrowRight: ['right'],
  KeyD: ['right'],
  ArrowUp: ['up', 'jump'],
  KeyW: ['up', 'jump'],
  ArrowDown: ['down'],
  KeyS: ['down'],
  Space: ['jump', 'confirm'],
  Enter: ['confirm'],
  NumpadEnter: ['confirm'],
  KeyX: ['throw'],
  KeyJ: ['throw'],
  ShiftLeft: ['dash'],
  KeyK: ['dash'],
  KeyC: ['hug'],
  KeyV: ['calm'],
  Escape: ['pause', 'back'],
  KeyP: ['pause'],
};

export function isTextField(target) {
  return target instanceof HTMLInputElement && target.type === 'text';
}

function isGameKey(event) {
  const hasModifier = event.ctrlKey || event.altKey || event.metaKey;
  return event.code in KEY_ACTIONS && !hasModifier && !isTextField(event.target);
}

/** `onPress(action)` è chiamata una volta per pressione, senza la ripetizione automatica. */
export function createKeyboard(onPress) {
  const heldKeys = new Set();

  window.addEventListener('keydown', (event) => {
    if (!isGameKey(event)) return;
    event.preventDefault();
    if (event.repeat) return;
    heldKeys.add(event.code);
    KEY_ACTIONS[event.code].forEach(onPress);
  });

  window.addEventListener('keyup', (event) => {
    heldKeys.delete(event.code);
    // Firefox attiva i pulsanti con Spazio al rilascio: qui li attiva già il gioco.
    if (isGameKey(event)) event.preventDefault();
  });

  // Se la finestra perde il fuoco il rilascio non arriva: senza questo l'eroe correrebbe da solo.
  window.addEventListener('blur', () => heldKeys.clear());

  return {
    isHeld: (action) => [...heldKeys].some((code) => KEY_ACTIONS[code].includes(action)),
  };
}
