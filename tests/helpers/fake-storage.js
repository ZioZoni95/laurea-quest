// localStorage finto per i test dei salvataggi.

export function createFakeStorage() {
  const values = new Map();
  let isFull = false;
  return {
    get length() { return values.size; },
    key: (index) => [...values.keys()][index] ?? null,
    getItem: (key) => values.get(key) ?? null,
    setItem(key, value) {
      if (isFull) throw new Error('QuotaExceededError');
      values.set(key, value);
    },
    removeItem: (key) => values.delete(key),
    fillUp() { isFull = true; },
    keys: () => [...values.keys()],
  };
}

export function useStorage(storage) {
  Object.defineProperty(globalThis, 'localStorage', { value: storage, configurable: true });
}
