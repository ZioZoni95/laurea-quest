// Atmosfera del tema: neve, lucciole, bolle, cenere, codice. È solo decorazione, disegnata sopra a tutto.

import { VIEW_HEIGHT, VIEW_WIDTH } from '../data/constants.js';

// drift e fall sono velocità in px/s; glows fa pulsare la luminosità; shape è una chiave di SHAPES.
const AMBIENCES = {
  campus: { count: 14, colours: ['#ffffff', '#ffd9e6'], size: 3, drift: 24, fall: 14, alpha: 0.7 },
  tramonto: { count: 18, colours: ['#ffc2dc', '#ff9cc4', '#ffe0a0'], size: 4, drift: -34, fall: 24, alpha: 0.8 },
  neve: { count: 90, colours: ['#ffffff', '#e4f3ff'], size: 4, drift: -30, fall: 70, alpha: 0.9 },
  notte: { count: 22, colours: ['#ffe37a', '#fff6c0'], size: 4, drift: 12, fall: -8, alpha: 0.9, glows: true },
  giungla: { count: 26, colours: ['#c8f58a', '#8fe0a0'], size: 4, drift: 14, fall: 10, alpha: 0.75, glows: true },
  aperitivo: { count: 18, colours: ['#ffd98a', '#ffb870'], size: 4, drift: 10, fall: -14, alpha: 0.8, glows: true },
  spettrale: { count: 24, colours: ['#c9f7a0', '#c0a8ff', '#a0f0d0'], size: 5, drift: -16, fall: -16, alpha: 0.75, glows: true },
  lava: { count: 46, colours: ['#ffb040', '#ff7a2a', '#a08890', '#6c5660'], size: 4, drift: 22, fall: -46, alpha: 0.85 },
  nuvole: { count: 20, colours: ['#ffffff', '#fff2c0'], size: 4, drift: -46, fall: 12, alpha: 0.8 },
  miniera: { count: 24, colours: ['#d8b880', '#9adcf0', '#e0b0ff'], size: 3, drift: 6, fall: 12, alpha: 0.7, glows: true },
  arcobaleno: { count: 30, colours: ['#ff8fa0', '#ffd070', '#a0e890', '#8ad0ff', '#d0a0ff'], size: 4, drift: 18, fall: 26, alpha: 0.85 },
  tubi: { count: 16, colours: ['#a0e8d0', '#b8f070'], size: 3, drift: 0, fall: 330, alpha: 0.6, shape: 'streak' },
  abisso: { count: 34, colours: ['#c4f4ff', '#ffffff'], size: 8, drift: 6, fall: -44, alpha: 0.65, shape: 'bubble' },
  deserto: { count: 40, colours: ['#fff0c0', '#f0c878'], size: 3, drift: -190, fall: 16, alpha: 0.6, shape: 'dash' },
  dolciumi: { count: 44, colours: ['#ffffff', '#ffffff', '#ff9cc0', '#8ad8f0', '#ffe070'], size: 4, drift: -12, fall: 40, alpha: 0.9 },
  spazio: { count: 34, colours: ['#ffffff', '#b8e0ff', '#ffe8b0'], size: 5, drift: -10, fall: 4, alpha: 0.85, glows: true, shape: 'star' },
  giocattoli: { count: 26, colours: ['#fff4c0', '#ff9c8c', '#8cd0f0', '#ffffff'], size: 4, drift: 10, fall: 18, alpha: 0.75 },
  orologi: { count: 24, colours: ['#ffd880', '#f0b060', '#fff0c0'], size: 4, drift: 14, fall: -12, alpha: 0.8, glows: true },
  circo: { count: 40, colours: ['#ff6c7c', '#ffd84a', '#6cc8ff', '#a0e890', '#d0a0ff'], size: 4, drift: 14, fall: 44, alpha: 0.85 },
  biblioteca: { count: 24, colours: ['#fff0c8', '#ffd890', '#b8d8f0'], size: 3, drift: 8, fall: -7, alpha: 0.75, glows: true },
  villaggio: { count: 26, colours: ['#ffe89c', '#ffc2b0', '#fff6d8'], size: 4, drift: -14, fall: 9, alpha: 0.85, glows: true },
  ciber: { count: 30, colours: ['#38e8f0', '#6cf0b0', '#ff6cb8'], size: 4, drift: 0, fall: 90, alpha: 0.55, shape: 'code' },
};
const CODE_ROWS = 5;

const SHAPES = {
  square: (ctx, x, y, size) => ctx.fillRect(x, y, size, size),
  streak: (ctx, x, y, size) => ctx.fillRect(x, y, size - 1, size * 5),
  dash: (ctx, x, y, size) => ctx.fillRect(x, y, size * 5, size - 1),
  star: drawStar,
  bubble: drawBubble,
  code: drawCode,
};

export function createAmbience(theme) {
  const settings = AMBIENCES[theme] ?? AMBIENCES.campus;
  const drawShape = SHAPES[settings.shape ?? 'square'];
  const flakes = Array.from({ length: settings.count }, () => createFlake(settings));
  let time = 0;

  function draw(ctx, seconds, cameraX) {
    time += seconds;
    ctx.save();
    for (const flake of flakes) {
      flake.x += settings.drift * flake.depth * seconds;
      flake.y += settings.fall * flake.depth * seconds;
      const sway = settings.shape === 'streak' || settings.shape === 'code' ? 0 : Math.sin(time * 1.3 + flake.phase) * 10;
      // I fiocchi vicini (depth alta) scorrono più in fretta con la telecamera.
      const x = wrap(flake.x + sway - cameraX * flake.depth, VIEW_WIDTH);
      const y = wrap(flake.y, VIEW_HEIGHT);
      const pulse = settings.glows ? 0.35 + 0.65 * Math.abs(Math.sin(time * 1.6 + flake.phase)) : 1;
      ctx.globalAlpha = settings.alpha * pulse;
      ctx.fillStyle = flake.colour;
      drawShape(ctx, x, y, flake.size, flake.phase + Math.floor(time * 5));
    }
    ctx.restore();
  }

  return { draw };
}

function createFlake({ colours, size }) {
  const depth = 0.5 + Math.random() * 0.7;
  return {
    x: Math.random() * VIEW_WIDTH,
    y: Math.random() * VIEW_HEIGHT,
    depth,
    size: Math.max(2, Math.round(size * depth)),
    phase: Math.random() * Math.PI * 2,
    colour: colours[Math.floor(Math.random() * colours.length)],
  };
}

function drawStar(ctx, x, y, size) {
  ctx.fillRect(x - size, y, size * 2 + 2, 2);
  ctx.fillRect(x, y - size, 2, size * 2 + 2);
}

/** Cerchietto vuoto a pixel, con un riflesso. */
function drawBubble(ctx, x, y, size) {
  ctx.fillRect(x + 2, y, size - 4, 2);
  ctx.fillRect(x + 2, y + size - 2, size - 4, 2);
  ctx.fillRect(x, y + 2, 2, size - 4);
  ctx.fillRect(x + size - 2, y + 2, 2, size - 4);
  ctx.fillRect(x + 3, y + 3, 2, 2);
}

/** Colonnina di "bit" che cambiano: larghi o stretti secondo un disegno pseudocasuale. */
function drawCode(ctx, x, y, size, seed) {
  for (let row = 0; row < CODE_ROWS; row += 1) {
    const isWide = Math.sin(seed * 12.9 + row * 78.2) > 0;
    ctx.fillRect(x, y + row * (size + 4), isWide ? size * 2 : size, size);
  }
}

function wrap(value, length) {
  return ((value % length) + length) % length;
}
