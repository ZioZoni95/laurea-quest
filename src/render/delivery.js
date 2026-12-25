// Animazione di consegna: i tre pezzi volano al centro, si ricompongono e l'oggetto intero brilla.
//
// La usa il dialogo del villaggio, su una tela sua. Lo spazio di disegno è sempre alto 300
// unità, qualunque sia la misura della tela.

import { pieceIdsOf } from '../data/quests.js';
import { BURSTS } from './effectCatalogue.js';
import { createEffects } from './effects.js';
import { getSprite, opaqueBox } from './spriteLookup.js';
import { drawCentred, drawGlow } from './view.js';

const STAGE_HEIGHT = 300;
const OBJECT_SIZE = 170;
const JOIN_SECONDS = 1.7; // i pezzi si toccano: lampo e coriandoli
const TOTAL_SECONDS = 3;
const FLASH_SECONDS = 0.35;
const START_DISTANCE = 100;
const MAX_FRAME_SECONDS = 0.05;
const RAY_COUNT = 12;

/**
 * start(onDone) fa partire l'animazione; onDone arriva una volta sola, alla fine o quando si
 * chiama skip(). Dopo, l'oggetto continua a brillare finché la tela resta nella pagina.
 */
export function createDeliveryAnimation(canvas, sprites, questId) {
  const ctx = canvas.getContext('2d');
  const effects = createEffects();
  const pieces = pieceIdsOf(questId).map((pieceId) => getSprite(sprites, `piece-${pieceId}`));
  const wholeObject = getSprite(sprites, `quest-${questId}`);
  let seconds = 0;
  let previousFrameAt = 0;
  let hasJoined = false;
  let isDone = false;
  let onDone = null;

  function start(callback) {
    onDone = callback;
    previousFrameAt = performance.now();
    requestAnimationFrame(advance);
  }

  function skip() {
    seconds = Math.max(seconds, TOTAL_SECONDS);
    finishOnce();
  }

  function finishOnce() {
    if (isDone) return;
    isDone = true;
    onDone?.();
  }

  function advance(now) {
    if (!canvas.isConnected) return;
    const elapsed = Math.min((now - previousFrameAt) / 1000, MAX_FRAME_SECONDS);
    previousFrameAt = now;
    seconds += elapsed;
    effects.update(elapsed);
    if (seconds >= JOIN_SECONDS && !hasJoined) {
      hasJoined = true;
      effects.addBurst(BURSTS.delivery, { x: stageWidth() / 2, y: STAGE_HEIGHT / 2 });
    }
    drawFrame();
    if (seconds >= TOTAL_SECONDS) finishOnce();
    requestAnimationFrame(advance);
  }

  function stageWidth() {
    return (canvas.width * STAGE_HEIGHT) / canvas.height;
  }

  function drawFrame() {
    const scale = canvas.height / STAGE_HEIGHT;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, stageWidth(), STAGE_HEIGHT);
    ctx.save();
    ctx.translate(stageWidth() / 2, STAGE_HEIGHT / 2);
    if (seconds < JOIN_SECONDS) pieces.forEach((piece, index) => drawFlyingPiece(ctx, piece, index, seconds));
    else drawWholeObject(ctx, wholeObject, seconds - JOIN_SECONDS);
    ctx.restore();
    effects.draw(ctx, 0);
  }

  return { start, skip };
}

/** Prima ondeggia al suo posto, poi gira attorno al centro stringendo fino a incastrarsi. */
function drawFlyingPiece(ctx, image, index, seconds) {
  const progress = seconds / JOIN_SECONDS;
  const pull = Math.max(0, (progress - 0.25) / 0.75) ** 2;
  const apart = 1 - pull;
  const angle = -Math.PI / 2 + (index * Math.PI * 2) / 3 + pull * Math.PI * 1.5;
  const arrival = Math.min(1, progress * 6);

  // I pezzi sono disegnati al loro posto nell'oggetto: lontani si centrano, vicini si riallineano.
  const unit = OBJECT_SIZE / image.width;
  const box = opaqueBox(image);
  const boxX = (box.x + box.w / 2 - image.width / 2) * unit;
  const boxY = (box.y + box.h / 2 - image.height / 2) * unit;
  const x = Math.cos(angle) * START_DISTANCE * apart - boxX * apart;
  const y = Math.sin(angle) * START_DISTANCE * 0.72 * apart - boxY * apart + Math.sin(seconds * 5 + index * 2) * 6 * apart;

  drawGlow(ctx, x + boxX, y + boxY, 75, 'rgba(255, 236, 140, 0.9)', 0.6 * arrival);
  ctx.save();
  ctx.globalAlpha = arrival;
  drawCentred(ctx, image, x, y, OBJECT_SIZE, { tilt: Math.sin(pull * Math.PI) * 0.7 });
  ctx.restore();
}

function drawWholeObject(ctx, image, secondsSinceJoin) {
  const flash = Math.max(0, 1 - secondsSinceJoin / FLASH_SECONDS);
  drawRays(ctx, secondsSinceJoin);
  drawGlow(ctx, 0, 0, 150, 'rgba(255, 226, 120, 0.9)', 0.6 + Math.sin(secondsSinceJoin * 4) * 0.15);
  // Rimbalzo all'incastro, poi un respiro leggero.
  const bounce = Math.exp(-secondsSinceJoin * 5) * Math.cos(secondsSinceJoin * 18) * 0.25;
  drawCentred(ctx, image, 0, Math.sin(secondsSinceJoin * 2.4) * 4, OBJECT_SIZE * (1 + bounce));
  if (flash > 0) drawGlow(ctx, 0, 0, 260, 'rgba(255, 255, 255, 1)', flash);
}

function drawRays(ctx, seconds) {
  ctx.save();
  ctx.rotate(seconds * 0.35);
  ctx.fillStyle = 'rgba(255, 236, 150, 0.22)';
  for (let ray = 0; ray < RAY_COUNT; ray += 1) {
    ctx.rotate((Math.PI * 2) / RAY_COUNT);
    ctx.beginPath();
    ctx.moveTo(-3, 0);
    ctx.lineTo(-17, -148);
    ctx.lineTo(17, -148);
    ctx.lineTo(3, 0);
    ctx.fill();
  }
  ctx.restore();
}
