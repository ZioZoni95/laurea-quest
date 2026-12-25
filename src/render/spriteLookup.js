// Accesso agli sprite per nome e immagini derivate (segnaposto, sagome, riquadri).
//
// Le immagini derivate costano: si calcolano una volta sola e si tengono da parte.

const PLACEHOLDER_SIZE = 48;
const placeholders = new Map(); // nome mancante → canvas
const silhouettes = new WeakMap(); // immagine → (colore → canvas)
const opaqueBoxes = new WeakMap(); // immagine → { x, y, w, h }

/** Lo sprite richiesto oppure, se manca, un segnaposto ben visibile; avvisa una volta per nome. */
export function getSprite(sprites, name) {
  const image = sprites[name];
  if (image) return image;
  if (!placeholders.has(name)) {
    console.warn(`Sprite mancante: ${name}`);
    placeholders.set(name, createPlaceholder());
  }
  return placeholders.get(name);
}

function createPlaceholder() {
  const canvas = createCanvas(PLACEHOLDER_SIZE, PLACEHOLDER_SIZE);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ff2fd0';
  ctx.fillRect(0, 0, PLACEHOLDER_SIZE, PLACEHOLDER_SIZE);
  ctx.fillStyle = '#1a1730';
  ctx.fillRect(3, 3, PLACEHOLDER_SIZE / 2 - 3, PLACEHOLDER_SIZE / 2 - 3);
  ctx.fillRect(PLACEHOLDER_SIZE / 2, PLACEHOLDER_SIZE / 2, PLACEHOLDER_SIZE / 2 - 3, PLACEHOLDER_SIZE / 2 - 3);
  return canvas;
}

/** Sagoma dello sprite in tinta unita, per lampeggi e scie: evita i lenti filtri del canvas. */
export function silhouette(image, colour) {
  if (!silhouettes.has(image)) silhouettes.set(image, new Map());
  const byColour = silhouettes.get(image);
  if (!byColour.has(colour)) byColour.set(colour, createSilhouette(image, colour));
  return byColour.get(colour);
}

function createSilhouette(image, colour) {
  const canvas = createCanvas(image.width, image.height);
  const ctx = canvas.getContext('2d');
  ctx.drawImage(image, 0, 0);
  ctx.globalCompositeOperation = 'source-in';
  ctx.fillStyle = colour;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  return canvas;
}

/** Riquadro della parte non trasparente: serve ai pezzi di missione, che hanno molto vuoto attorno. */
export function opaqueBox(image) {
  if (!opaqueBoxes.has(image)) opaqueBoxes.set(image, measureOpaqueBox(image));
  return opaqueBoxes.get(image);
}

function measureOpaqueBox(image) {
  const { width, height } = image;
  const ctx = createCanvas(width, height).getContext('2d');
  ctx.drawImage(image, 0, 0);
  const pixels = ctx.getImageData(0, 0, width, height).data;
  let [left, top, right, bottom] = [width, height, -1, -1];
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (pixels[(y * width + x) * 4 + 3] === 0) continue;
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
    }
  }
  if (right < 0) return { x: 0, y: 0, w: width, h: height };
  return { x: left, y: top, w: right - left + 1, h: bottom - top + 1 };
}

export function createCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}
