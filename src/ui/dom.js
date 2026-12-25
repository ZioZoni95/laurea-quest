// Piccoli aiuti per costruire HTML senza innerHTML: i testi non possono diventare codice.

import { opaqueBox } from '../render/spriteLookup.js';

/** Crea un elemento. `className`, `text` e `onClick` sono speciali, il resto sono attributi. */
export function element(tag, { className, text, onClick, ...attributes } = {}, children = []) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  if (onClick) node.addEventListener('click', onClick);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  node.append(...children.filter(Boolean));
  return node;
}

export function button(label, onClick, className = '') {
  return element('button', { type: 'button', className: `button ${className}`.trim(), text: label, onClick });
}

/** Immagine decorativa di uno sprite già caricato; null se il nome non esiste. */
export function spriteImage(sprites, name, className = '') {
  const source = sprites[name];
  if (!source) return null;
  return element('img', { src: source.src, alt: '', draggable: 'false', className: `sprite ${className}`.trim() });
}

/** Come spriteImage, ma senza il vuoto attorno: i pezzi delle missioni ne hanno molto. */
export function croppedSprite(sprites, name) {
  const source = sprites[name];
  if (!source) return null;
  const { x, y, w, h } = opaqueBox(source);
  const canvas = element('canvas', { className: 'sprite', width: w, height: h, 'aria-hidden': 'true' });
  canvas.getContext('2d').drawImage(source, x, y, w, h, 0, 0, w, h);
  return canvas;
}

export function formatScore(score) {
  return String(score).padStart(5, '0');
}
