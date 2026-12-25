// Corpi solidi: blocchi, porte, serrature, muri alternati, casse fragili, piattaforme mobili,
// nuvole e arcobaleni.
//
// `phase` va da 0 a 1 e anticipa il cambio di stato: qui diventa tremolio o lampeggio, perché
// chi gioca deve poter prevedere quando un appoggio sparisce o ricompare.

import { getSprite } from './spriteLookup.js';
import { drawGlow, isInView } from './view.js';

const OPEN_DOOR_HEIGHT = 10; // della porta aperta resta il bordo, rientrato nel soffitto
const HIDDEN_ALPHA = 0.16;

const PAINTERS = {
  block: (ctx, sprites, solid) => drawBlock(ctx, getSprite(sprites, 'block'), solid),
  slidingBlock: drawSlidingBlock,
  door: drawDoor,
  movingPlatform: drawMovingPlatform,
  cloud: drawCloud,
  rainbow: drawRainbow,
  lock: drawIfClosed('lock'),
  fragile: drawIfClosed('fragile'),
  toggleWall: drawToggleWall,
};

export function drawSolids(ctx, sprites, world) {
  for (const solid of world.solids ?? []) {
    if (isInView(world.camera.x, solid.x, solid.w)) PAINTERS[solid.type](ctx, sprites, solid, world);
  }
}

/** Il bordo superiore della figura coincide con quello del corpo; in basso può sporgere. */
function drawFromTop(ctx, image, solid, { alpha = 1, shiftX = 0, shiftY = 0 } = {}) {
  ctx.save();
  ctx.globalAlpha = alpha;
  const height = (solid.w * image.height) / image.width;
  ctx.drawImage(image, solid.x + shiftX, solid.y + shiftY, solid.w, height);
  ctx.restore();
}

function drawBlock(ctx, image, block) {
  ctx.save();
  // Un blocco non attivo aspetta che si liberi la sua casella di partenza.
  if (!block.active) ctx.globalAlpha = 0.35;
  ctx.drawImage(image, block.x, block.y, block.w, block.h);
  ctx.restore();
}

/** In corsa lascia dietro di sé qualche linea di velocità. */
function drawSlidingBlock(ctx, sprites, block) {
  if (block.vx !== 0) {
    const back = block.vx > 0 ? block.x : block.x + block.w;
    ctx.fillStyle = 'rgba(210, 245, 255, 0.75)';
    [10, 24, 38].forEach((offsetY, index) => {
      const length = 34 - index * 7;
      ctx.fillRect(block.vx > 0 ? back - length : back, block.y + offsetY, length, 3);
    });
  }
  drawBlock(ctx, getSprite(sprites, 'sliding-block'), block);
}

/** Serrature e casse fragili spariscono del tutto: il resto lo fa lo scoppio di particelle. */
function drawIfClosed(spriteName) {
  return (ctx, sprites, solid) => {
    if (solid.active) ctx.drawImage(getSprite(sprites, spriteName), solid.x, solid.y, solid.w, solid.h);
  };
}

/** Aperto resta una sagoma attraversabile; lampeggia se vuole chiudersi ma qualcuno lo occupa. */
function drawToggleWall(ctx, sprites, wall, { time }) {
  ctx.save();
  if (!wall.active) {
    ctx.globalAlpha = wall.phase > 0 ? 0.4 + Math.sin(time * 20) * 0.2 : 0.2;
  }
  ctx.drawImage(getSprite(sprites, wall.group === 'Y' ? 'wall-y' : 'wall-x'), wall.x, wall.y, wall.w, wall.h);
  if (!wall.active) {
    ctx.globalAlpha = 0.7;
    ctx.strokeStyle = wall.group === 'Y' ? '#ffc0a0' : '#a0dcff';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 8]);
    ctx.strokeRect(wall.x + 2, wall.y + 2, wall.w - 4, wall.h - 4);
  }
  ctx.restore();
}

/** Lo sprite è alto due caselle: ogni casella della porta ne mostra la metà alta o quella bassa. */
function drawDoor(ctx, sprites, door, { solids }) {
  const image = getSprite(sprites, 'door');
  const halfHeight = image.height / 2;
  const doorsAbove = countDoorsAbove(door, solids);
  if (door.active) {
    const sourceY = doorsAbove % 2 === 1 ? halfHeight : 0;
    ctx.drawImage(image, 0, sourceY, image.width, halfHeight, door.x, door.y, door.w, door.h);
  } else if (doorsAbove === 0) {
    // Aperta, tutta la colonna è rientrata in alto: ne spunta solo il bordo inferiore.
    const visibleHeight = (halfHeight * OPEN_DOOR_HEIGHT) / door.h;
    ctx.drawImage(image, 0, image.height - visibleHeight, image.width, visibleHeight, door.x, door.y, door.w, OPEN_DOOR_HEIGHT);
  }
}

function countDoorsAbove(door, solids) {
  const isDoorAt = (y) => solids.some((other) => other.type === 'door' && other.x === door.x && other.y === y);
  let count = 0;
  while (isDoorAt(door.y - (count + 1) * door.h)) count += 1;
  return count;
}

function drawMovingPlatform(ctx, sprites, platform) {
  drawFromTop(ctx, getSprite(sprites, 'moving-platform'), platform);
}

/** Trema e sbiadisce dopo il tocco; mentre torna si intravede sempre di più. */
function drawCloud(ctx, sprites, cloud, { time }) {
  const image = getSprite(sprites, 'cloud-platform');
  if (!cloud.active) {
    drawFromTop(ctx, image, cloud, { alpha: HIDDEN_ALPHA + cloud.phase * 0.3 });
    return;
  }
  const isFading = cloud.phase > 0;
  drawFromTop(ctx, image, cloud, {
    alpha: 1 - cloud.phase * 0.55,
    shiftX: isFading ? Math.sin(time * 50) * 2.5 : 0,
    shiftY: isFading ? 0 : Math.sin(time * 2 + cloud.x) * 1.5,
  });
}

/** Sta per spegnersi: lampeggia. Sta per accendersi: la sagoma si rinforza. */
function drawRainbow(ctx, sprites, rainbow, { time }) {
  const image = getSprite(sprites, rainbow.group === 1 ? 'rainbow-b' : 'rainbow-a');
  const isWarning = rainbow.phase > 0;
  if (!rainbow.active) {
    const pulse = isWarning ? 0.12 + 0.12 * Math.sin(time * 24) : 0;
    drawFromTop(ctx, image, rainbow, { alpha: HIDDEN_ALPHA + rainbow.phase * 0.2 + pulse });
    return;
  }
  const isDimmed = isWarning && Math.sin(time * 24) < 0;
  drawGlow(ctx, rainbow.x + rainbow.w / 2, rainbow.y + 8, 40, 'rgba(255, 255, 220, 0.8)', isDimmed ? 0.1 : 0.4);
  drawFromTop(ctx, image, rainbow, { alpha: isDimmed ? 0.5 : 1 });
}
