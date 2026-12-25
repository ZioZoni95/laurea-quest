// Pulsanti a schermo. Ogni dito (pointerId) tiene premuta al massimo un'azione.

import { element } from '../ui/dom.js';

function touchButton(action, label, symbol) {
  return element('div', { className: `touch-button touch-${action}`, 'aria-label': label, role: 'button' }, [
    element('span', { text: symbol }),
  ]);
}

function showControlsWhenTouchIsUsed() {
  const enable = () => document.body.classList.add('has-touch');
  if (window.matchMedia('(pointer: coarse)').matches) enable();
  window.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'touch') enable();
  });
}

export function createTouch(root, onPress) {
  const actionByPointer = new Map();
  const directionPad = element('div', { className: 'touch-directions' }, [
    touchButton('left', 'Sinistra', '◀'),
    touchButton('right', 'Destra', '▶'),
  ]);
  const jumpButton = touchButton('jump', 'Salta', 'SALTA');
  const throwButton = touchButton('throw', 'Lancia', 'LANCIA');
  const pauseButton = touchButton('pause', 'Pausa', 'II');
  // Servono solo in certi livelli o dopo aver ottenuto un potere: all'inizio sono nascosti.
  const optionalButtons = {
    down: touchButton('down', 'Giù', '▼'),
    calm: touchButton('calm', 'Calma da esame', 'CALMA'),
    hug: touchButton('hug', 'Abbraccio amico', '♥'),
    dash: touchButton('dash', 'Scatto', '»'),
  };
  for (const node of Object.values(optionalButtons)) node.hidden = true;
  const { down, ...powerButtons } = optionalButtons;
  const powerRow = element('div', { className: 'touch-powers' }, Object.values(powerButtons));
  root.replaceChildren(directionPad, down, powerRow, throwButton, jumpButton, pauseButton);

  function refreshPressedStyle() {
    const heldActions = new Set(actionByPointer.values());
    for (const action of ['left', 'right', 'jump', 'throw', 'pause', ...Object.keys(optionalButtons)]) {
      root.querySelector(`.touch-${action}`).classList.toggle('is-pressed', heldActions.has(action));
    }
  }

  function hold(pointerId, action) {
    if (actionByPointer.get(pointerId) === action) return;
    actionByPointer.set(pointerId, action);
    onPress(action);
    refreshPressedStyle();
  }

  function release(event) {
    if (actionByPointer.delete(event.pointerId)) refreshPressedStyle();
  }

  function directionUnder(event) {
    const { left, width } = directionPad.getBoundingClientRect();
    return event.clientX < left + width / 2 ? 'left' : 'right';
  }

  function listen(target, actionFor) {
    target.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      // La cattura mantiene il comando anche se il dito esce dal bordo del pulsante.
      target.setPointerCapture(event.pointerId);
      hold(event.pointerId, actionFor(event));
    });
    target.addEventListener('pointermove', (event) => {
      if (actionByPointer.has(event.pointerId)) hold(event.pointerId, actionFor(event));
    });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      target.addEventListener(type, release);
    }
  }

  listen(directionPad, directionUnder);
  listen(jumpButton, () => 'jump');
  listen(throwButton, () => 'throw');
  listen(pauseButton, () => 'pause');
  for (const [action, node] of Object.entries(optionalButtons)) listen(node, () => action);
  root.addEventListener('contextmenu', (event) => event.preventDefault());
  showControlsWhenTouchIsUsed();

  return {
    isHeld: (action) => [...actionByPointer.values()].includes(action),
    /** `actions`: quali fra 'down', 'dash', 'hug' e 'calm' mostrare adesso. */
    showOptionalButtons(actions) {
      for (const [action, node] of Object.entries(optionalButtons)) node.hidden = !actions.includes(action);
    },
  };
}
