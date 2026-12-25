// Piccoli strumenti comuni ai file di disegno.

import { VIEW_WIDTH } from '../data/constants.js';
import { createCanvas } from './spriteLookup.js';

const GLOW_TEXTURE_RADIUS = 64;
const glowTextures = new Map(); // colore → canvas con la sfumatura già pronta

/** Vero se l'intervallo orizzontale cade, anche in parte, nella porzione inquadrata. */
export function isInView(cameraX, x, width, margin = 60) {
  return x + width > cameraX - margin && x < cameraX + VIEW_WIDTH + margin;
}

export function centreOf(body) {
  return { x: body.x + body.w / 2, y: body.y + body.h / 2 };
}

/**
 * Disegna uno sprite appoggiato a un punto: (centreX, bottomY) è il centro del bordo inferiore.
 * L'altezza segue le proporzioni dell'immagine; squash > 1 schiaccia la figura e la allarga.
 */
export function drawStanding(ctx, image, centreX, bottomY, width, { mirrored = false, tilt = 0, squash = 1 } = {}) {
  const height = (width * image.height) / image.width;
  ctx.save();
  ctx.translate(centreX, bottomY);
  if (tilt) ctx.rotate(tilt);
  ctx.scale(mirrored ? -squash : squash, 1 / squash);
  ctx.drawImage(image, -width / 2, -height, width, height);
  ctx.restore();
}

/** Disegna uno sprite centrato su un punto, per ciò che vola o fluttua. */
export function drawCentred(ctx, image, centreX, centreY, width, { mirrored = false, tilt = 0, stretch = 1 } = {}) {
  const height = (width * image.height) / image.width;
  ctx.save();
  ctx.translate(centreX, centreY);
  if (tilt) ctx.rotate(tilt);
  ctx.scale(mirrored ? -stretch : stretch, 1 / stretch);
  ctx.drawImage(image, -width / 2, -height / 2, width, height);
  ctx.restore();
}

/**
 * Alone luminoso. La sfumatura si dipinge una volta per colore e poi si copia: crearne una
 * nuova per ogni alone a ogni fotogramma pesava sui telefoni.
 */
export function drawGlow(ctx, x, y, radius, colour, alpha) {
  if (alpha <= 0) return;
  ctx.save();
  ctx.globalAlpha *= Math.min(1, alpha);
  ctx.globalCompositeOperation = 'lighter';
  ctx.drawImage(glowTexture(colour), x - radius, y - radius, radius * 2, radius * 2);
  ctx.restore();
}

function glowTexture(colour) {
  if (!glowTextures.has(colour)) {
    const size = GLOW_TEXTURE_RADIUS * 2;
    const canvas = createCanvas(size, size);
    const ctx = canvas.getContext('2d');
    const middle = GLOW_TEXTURE_RADIUS;
    const gradient = ctx.createRadialGradient(middle, middle, 0, middle, middle, GLOW_TEXTURE_RADIUS);
    gradient.addColorStop(0, colour);
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
    glowTextures.set(colour, canvas);
  }
  return glowTextures.get(colour);
}

/** Fumetto con un punto esclamativo: (x, y) è la punta in basso. */
export function drawExclamationBubble(ctx, x, y, { paper, ink, scale = 1 }) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#1a1730';
  ctx.fillRect(-13, -38, 26, 30);
  ctx.fillRect(-5, -8, 10, 4);
  ctx.fillRect(-3, -4, 6, 4);
  ctx.fillStyle = paper;
  ctx.fillRect(-10, -35, 20, 24);
  ctx.fillRect(-3, -11, 6, 6);
  ctx.fillStyle = ink;
  ctx.fillRect(-2, -32, 5, 11);
  ctx.fillRect(-2, -18, 5, 5);
  ctx.restore();
}

/** Freccia gialla. size: 1 punta in giù a grandezza piena; un valore negativo la gira verso l'alto. */
export function drawArrow(ctx, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(Math.abs(size), size);
  for (const [colour, grow] of [['#1a1730', 3], ['#ffe37a', 0]]) {
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.moveTo(-12 - grow * 1.6, -grow);
    ctx.lineTo(12 + grow * 1.6, -grow);
    ctx.lineTo(0, 13 + grow * 1.4);
    ctx.fill();
  }
  ctx.restore();
}

/** Tavola di legno con una scritta breve: x è il centro, top il bordo superiore. */
export function drawPlank(ctx, x, top, text) {
  ctx.fillStyle = '#1a1730';
  ctx.fillRect(x - 54, top - 3, 108, 42);
  ctx.fillStyle = '#8a5a38';
  ctx.fillRect(x - 51, top, 102, 36);
  ctx.fillStyle = '#c48a54';
  ctx.fillRect(x - 51, top, 102, 4);
  ctx.fillStyle = '#fff2d0';
  ctx.font = '900 18px "Trebuchet MS", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(text, x, top + 25);
}
