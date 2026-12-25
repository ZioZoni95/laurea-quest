/** Registra un evento al centro di un corpo, a uso di disegno, suoni e obiettivi. */
export function emitEvent(world, type, body, details = {}) {
  world.events.push({ type, x: body.x + body.w / 2, y: body.y + body.h / 2, ...details });
}
