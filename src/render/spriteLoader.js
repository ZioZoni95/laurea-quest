// Caricamento degli sprite elencati in assets/sprites.json.

const INDEX_URL = new URL('../../assets/sprites.json', import.meta.url);

/**
 * Restituisce una Promise con un oggetto: nome dello sprite → HTMLImageElement già pronta.
 * Le immagini partono tutte insieme. Una che manca non ferma il gioco: resta fuori
 * dall'oggetto e getSprite() la sostituisce con un segnaposto.
 */
export async function loadSprites() {
  const response = await fetch(INDEX_URL);
  if (!response.ok) throw new Error(`Impossibile leggere l'elenco degli sprite (${response.status})`);
  const index = await response.json();
  const names = Object.keys(index);
  const results = await Promise.allSettled(names.map((name) => loadImage(index[name].src)));
  const sprites = {};
  results.forEach((result, position) => {
    if (result.status === 'fulfilled') sprites[names[position]] = result.value;
    else console.warn(result.reason.message);
  });
  return sprites;
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Immagine non trovata: ${src}`));
    // I percorsi in sprites.json partono dalla cartella principale del gioco.
    image.src = new URL(`../../${src}`, import.meta.url);
  });
}
