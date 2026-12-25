/**
 * Copia veloce di un mondo per le ricerche automatiche, che ne fanno milioni.
 * Il livello non cambia mai e resta condiviso; tutti i corpi sono oggetti piatti, senza altri
 * oggetti dentro (lo verifica un test), quindi basta copiarne i campi.
 */
export function cloneWorld(world) {
  const copy = { ...world };
  for (const key in copy) {
    const value = copy[key];
    if (key === 'level' || typeof value !== 'object' || value === null) continue;
    copy[key] = Array.isArray(value) ? cloneItems(value) : { ...value };
  }
  return copy;
}

function cloneItems(items) {
  const copies = [];
  for (const item of items) copies.push({ ...item });
  return copies;
}

export function cloneRun(run) {
  return { ...run, stats: { ...run.stats }, upgrades: [...run.upgrades], powers: [...run.powers] };
}
