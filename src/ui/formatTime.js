// Tempi delle prove, scritti come 1:05,3.

export function formatTime(seconds) {
  // Si tronca, non si arrotonda: 59,97 non deve sembrare un minuto.
  const tenths = Math.floor(Math.max(0, seconds) * 10 + 1e-6);
  const minutes = Math.floor(tenths / 600);
  const rest = String(Math.floor((tenths % 600) / 10)).padStart(2, '0');
  return `${minutes}:${rest},${tenths % 10}`;
}
