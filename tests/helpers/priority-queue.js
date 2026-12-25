/**
 * Coda per priorità: prende prima il valore più basso e, a parità, chi è arrivato prima.
 * Le priorità si arrotondano all'intero; non possono essere negative.
 */
export function createPriorityQueue() {
  const buckets = []; // per ogni priorità: { items, taken }
  let lowest = 0; // sotto questa priorità i gruppi sono vuoti
  return {
    add(item, priority) {
      const index = Math.round(priority);
      buckets[index] ??= { items: [], taken: 0 };
      buckets[index].items.push(item);
      lowest = Math.min(lowest, index);
    },
    take() {
      for (; lowest < buckets.length; lowest += 1) {
        const bucket = buckets[lowest];
        if (!bucket || bucket.taken === bucket.items.length) continue;
        const item = bucket.items[bucket.taken];
        bucket.items[bucket.taken] = undefined; // libera memoria senza spostare gli altri
        bucket.taken += 1;
        return item;
      }
      return null;
    },
  };
}
