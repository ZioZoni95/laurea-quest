// Particelle, onde e punteggi volanti creati dagli eventi di gioco. Quali e quanti: effectCatalogue.js.

import { VIEW_HEIGHT } from '../data/constants.js';
import { BURSTS, WAVES, burstPositions, popupFor } from './effectCatalogue.js';
import { isInView } from './view.js';

const MAX_PARTICLES = 400;
const POPUP_SECONDS = 1;
const DEFAULT_GRAVITY = 500;
const WAVE_GROUND_OFFSET = 32; // dal centro dell'eroe ai suoi piedi

export function createEffects() {
  let particles = [];
  let popups = [];
  let waves = [];

  function clear() {
    particles = [];
    popups = [];
    waves = [];
  }

  function addEvent(event, run) {
    const burst = BURSTS[event.type];
    if (burst) burstPositions(event).forEach((position) => addBurst(burst, visiblePosition(position)));
    const wave = WAVES[event.type];
    if (wave) waves.push({ ...wave, ...visiblePosition(event), age: 0 });
    const popup = popupFor(event, run);
    if (popup) popups.push({ ...popup, ...visiblePosition(event), age: 0 });
  }

  function addBurst(burst, { x, y }) {
    const originY = burst.low ? y + 34 : y;
    for (let index = 0; index < burst.count; index += 1) particles.push(createParticle(burst, x, originY));
    // Con molti eventi ravvicinati si sacrificano le particelle più vecchie.
    if (particles.length > MAX_PARTICLES) particles = particles.slice(-MAX_PARTICLES);
  }

  function update(seconds) {
    for (const particle of particles) moveParticle(particle, seconds);
    for (const popup of popups) popup.age += seconds;
    for (const wave of waves) wave.age += seconds;
    waves = waves.filter((wave) => wave.age < wave.life);
    particles = particles.filter((particle) => particle.age < particle.life);
    popups = popups.filter((popup) => popup.age < POPUP_SECONDS);
  }

  function draw(ctx, cameraX) {
    ctx.save();
    for (const wave of waves) drawWave(ctx, wave);
    for (const particle of particles) {
      if (isInView(cameraX, particle.x, particle.size)) drawParticle(ctx, particle);
    }
    for (const popup of popups) drawPopup(ctx, popup);
    ctx.restore();
  }

  return { addEvent, addBurst, update, draw, clear };
}

/** Chi cade in un buco esce dallo schermo: l'effetto si mostra sul bordo inferiore. */
function visiblePosition({ x, y }) {
  return { x, y: Math.min(y, VIEW_HEIGHT - 40) };
}

function createParticle(burst, x, y) {
  const angle = Math.random() * Math.PI * 2;
  const speed = burst.speed * (0.3 + Math.random() * 0.7);
  const spread = burst.spread ?? 6;
  return {
    x: x + Math.cos(angle) * spread * Math.random(),
    y: y + Math.sin(angle) * spread * Math.random(),
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed - (burst.lift ?? 0),
    gravity: burst.gravity ?? DEFAULT_GRAVITY,
    size: burst.size * (0.6 + Math.random() * 0.6),
    colour: burst.colours[Math.floor(Math.random() * burst.colours.length)],
    life: burst.life * (0.6 + Math.random() * 0.4),
    age: 0,
    isHeart: burst.shape === 'heart',
  };
}

function moveParticle(particle, seconds) {
  particle.vy += particle.gravity * seconds;
  particle.x += particle.vx * seconds;
  particle.y += particle.vy * seconds;
  particle.age += seconds;
}

function drawParticle(ctx, { x, y, size, colour, age, life, isHeart }) {
  ctx.globalAlpha = Math.min(1, (1 - age / life) * 2);
  ctx.fillStyle = colour;
  if (isHeart) drawHeart(ctx, x, y, size);
  else ctx.fillRect(x - size / 2, y - size / 2, size, size);
}

/** Cuore a gradini: due gobbe e una punta. */
function drawHeart(ctx, x, y, size) {
  const step = size / 5;
  ctx.fillRect(x - step * 2.5, y - step * 1.5, step * 2, step * 2);
  ctx.fillRect(x + step * 0.5, y - step * 1.5, step * 2, step * 2);
  ctx.fillRect(x - step * 1.5, y - step * 0.5, step * 3, step * 2);
  ctx.fillRect(x - step * 0.5, y + step * 1.5, step, step);
}

function drawWave(ctx, { x, y, radius, life, colour, isFlat, age }) {
  const progress = age / life;
  const reach = radius * (1 - (1 - progress) ** 2);
  ctx.globalAlpha = 1 - progress;
  ctx.strokeStyle = colour;
  ctx.lineWidth = 3 + (1 - progress) * 9;
  ctx.beginPath();
  ctx.ellipse(x, isFlat ? y + WAVE_GROUND_OFFSET : y, reach, isFlat ? reach * 0.18 : reach, 0, 0, Math.PI * 2);
  ctx.stroke();
}

// ---- Punteggi e scritte ----

function drawPopup(ctx, { x, y, text, colour, age, size = 20, raise = 14 }) {
  const progress = age / POPUP_SECONDS;
  ctx.globalAlpha = Math.min(1, (1 - progress) * 2.5);
  ctx.font = `900 ${size}px "Trebuchet MS", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#14122c';
  ctx.fillStyle = colour;
  const popupY = Math.max(size + 4, y - raise - 44 * (1 - (1 - progress) ** 2));
  ctx.strokeText(text, x, popupY);
  ctx.fillText(text, x, popupY);
}
