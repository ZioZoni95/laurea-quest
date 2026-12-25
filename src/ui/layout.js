// Elementi comuni a tutte le schermate.

import { element } from './dom.js';

export function heading(text) {
  return element('h1', { className: 'title', text });
}

export function buttonRow(...buttons) {
  return element('div', { className: 'button-row' }, buttons);
}
