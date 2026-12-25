// Spostamento del fuoco nella direzione premuta, in base alla posizione sullo schermo.
// Così liste, carte affiancate e griglia delle lettere usano la stessa regola.

const FOCUSABLE = 'button:not([disabled]), input:not([disabled]), [tabindex="0"]';
const SIDEWAYS_PENALTY = 3;

export function focusableElements(root) {
  return [...root.querySelectorAll(FOCUSABLE)].filter((node) => node.getClientRects().length > 0);
}

function gapBetween(startA, endA, startB, endB) {
  return Math.max(0, startB - endA, startA - endB);
}

/** Distanza da `from` a `to` lungo la direzione; null se `to` è dalla parte sbagliata. */
function distanceTowards(from, to, direction) {
  const isVertical = direction === 'up' || direction === 'down';
  const sign = direction === 'down' || direction === 'right' ? 1 : -1;
  const center = (rect) => (isVertical ? rect.top + rect.bottom : rect.left + rect.right) / 2;
  const forward = (center(to) - center(from)) * sign;
  const sideways = isVertical
    ? gapBetween(from.left, from.right, to.left, to.right)
    : gapBetween(from.top, from.bottom, to.top, to.bottom);
  // Di lato si resta sulla stessa riga; in verticale si può cambiare colonna.
  if (forward <= 1 || (!isVertical && sideways > 0)) return null;
  const centerOffset = isVertical
    ? Math.abs(from.left + from.right - to.left - to.right) / 2
    : 0;
  return forward + sideways * SIDEWAYS_PENALTY + centerOffset * 0.1;
}

export function findNeighbour(current, candidates, direction) {
  const from = current.getBoundingClientRect();
  let best = null;
  let bestDistance = Infinity;
  for (const candidate of candidates) {
    if (candidate === current) continue;
    const distance = distanceTowards(from, candidate.getBoundingClientRect(), direction);
    if (distance !== null && distance < bestDistance) {
      best = candidate;
      bestDistance = distance;
    }
  }
  return best;
}
