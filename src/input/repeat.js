// Ripete lo spostamento nei menu quando una direzione resta premuta, come fa la tastiera.

const DIRECTIONS = ['left', 'right', 'up', 'down'];
const FIRST_DELAY_MS = 400;
const NEXT_DELAY_MS = 110;

export function createDirectionRepeater() {
  let direction = null;
  let nextRepeatAt = 0;

  /** Restituisce `pressed` con l'eventuale direzione ripetuta. */
  return function withRepeats({ held, pressed }, now) {
    const newDirection = DIRECTIONS.find((name) => pressed[name]);
    if (newDirection) {
      direction = newDirection;
      nextRepeatAt = now + FIRST_DELAY_MS;
      return pressed;
    }
    if (direction === null || !held[direction]) {
      direction = null;
      return pressed;
    }
    if (now < nextRepeatAt) return pressed;
    nextRepeatAt = now + NEXT_DELAY_MS;
    return { ...pressed, [direction]: true };
  };
}
