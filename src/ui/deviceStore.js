// Lettura e scrittura di JSON sul dispositivo. Se localStorage manca, è pieno o contiene
// dati rovinati il gioco prosegue: i dati restano in memoria fino alla chiusura della pagina.

const memoryFallback = new Map();

/** Il valore salvato, oppure null se manca o non è JSON valido. */
export function readJson(key) {
  try {
    return JSON.parse(memoryFallback.get(key) ?? globalThis.localStorage.getItem(key));
  } catch {
    return null;
  }
}

/** Restituisce false se il dato è rimasto solo in memoria e andrà perso chiudendo la pagina. */
export function writeJson(key, value) {
  const text = JSON.stringify(value);
  try {
    globalThis.localStorage.setItem(key, text);
    memoryFallback.delete(key);
    return true;
  } catch {
    memoryFallback.set(key, text);
    return false;
  }
}

export function removeKey(key) {
  memoryFallback.delete(key);
  try {
    globalThis.localStorage.removeItem(key);
  } catch {
    // Senza localStorage la copia in memoria era l'unica, ed è già stata tolta.
  }
}

export function keysStartingWith(prefix) {
  const keys = new Set(memoryFallback.keys());
  try {
    const { localStorage } = globalThis;
    for (let index = 0; index < localStorage.length; index += 1) keys.add(localStorage.key(index));
  } catch {
    // Come sopra: restano le chiavi in memoria.
  }
  return [...keys].filter((key) => key.startsWith(prefix));
}
