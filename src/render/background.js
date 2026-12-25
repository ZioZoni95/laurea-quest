// Sfondo in parallasse: due strisce ripetute che scorrono più piano del livello.

import { VIEW_HEIGHT, VIEW_WIDTH } from '../data/constants.js';
import { getSprite } from './spriteLookup.js';

const LAYERS = [
  { prefix: 'bg', speed: 0.2 },
  { prefix: 'mid', speed: 0.5 },
];

// Velo d'aria sopra allo sfondo: allontana il paesaggio e fa risaltare ciò con cui si gioca.
const HAZE = {
  campus: 'rgba(190, 230, 255, 0.2)',
  tramonto: 'rgba(255, 170, 190, 0.14)',
  neve: 'rgba(200, 225, 250, 0.18)',
  notte: 'rgba(70, 70, 150, 0.16)',
  giungla: 'rgba(130, 200, 170, 0.16)',
  aperitivo: 'rgba(255, 190, 150, 0.14)',
  spettrale: 'rgba(70, 50, 120, 0.2)',
  lava: 'rgba(70, 14, 30, 0.24)',
  nuvole: 'rgba(110, 165, 235, 0.18)',
  miniera: 'rgba(46, 48, 88, 0.22)',
  arcobaleno: 'rgba(214, 214, 250, 0.26)',
  tubi: 'rgba(16, 52, 60, 0.26)',
  abisso: 'rgba(24, 92, 150, 0.22)',
  deserto: 'rgba(255, 224, 170, 0.22)',
  dolciumi: 'rgba(255, 226, 238, 0.28)',
  spazio: 'rgba(24, 20, 60, 0.2)',
  giocattoli: 'rgba(210, 240, 230, 0.24)',
  orologi: 'rgba(40, 34, 66, 0.24)',
  circo: 'rgba(60, 34, 110, 0.2)',
  biblioteca: 'rgba(28, 28, 66, 0.24)',
  villaggio: 'rgba(255, 196, 170, 0.16)',
  ciber: 'rgba(34, 18, 70, 0.26)',
};

export function drawBackground(ctx, sprites, world) {
  const { theme } = world.level;
  for (const { prefix, speed } of LAYERS) {
    drawRepeated(ctx, getSprite(sprites, `${prefix}-${theme}`), world.camera.x * speed);
  }
  ctx.fillStyle = HAZE[theme] ?? 'transparent';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
}

function drawRepeated(ctx, image, scroll) {
  const width = (image.width * VIEW_HEIGHT) / image.height;
  for (let x = -(scroll % width); x < VIEW_WIDTH; x += width) {
    ctx.drawImage(image, x, 0, width, VIEW_HEIGHT);
  }
}
