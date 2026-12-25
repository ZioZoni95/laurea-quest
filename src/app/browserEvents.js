// Eventi del browser che riguardano tutto il gioco: audio, scheda nascosta, rotazione, schermo intero.

/** Restituisce false se il browser rifiuta lo schermo intero. */
export async function toggleFullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    return false;
  }
  // Il blocco dell'orientamento esiste solo su alcuni telefoni: se manca non è un errore.
  screen.orientation?.lock?.('landscape').catch(() => {});
  return true;
}

/** `pauseIfPlaying(motivo)` mette in pausa solo se si sta giocando. */
export function listenToBrowser({ screensRoot, session, input, audio, renderer, pauseIfPlaying }) {
  const portraitQuery = window.matchMedia('(orientation: portrait) and (pointer: coarse)');

  for (const type of ['pointerdown', 'pointerup', 'keydown']) {
    window.addEventListener(type, () => audio.unlock());
  }
  screensRoot.addEventListener('click', (event) => {
    if (event.target.closest('button')) audio.playUi('confirm');
  });

  // La pausa salva la partita. pagehide copre la chiusura della pagina senza passare da una pausa.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pauseIfPlaying('Ti sei allontanato: la partita ti aspetta.');
  });
  window.addEventListener('pagehide', () => session.saveIfChanged());

  portraitQuery.addEventListener('change', () => {
    if (portraitQuery.matches) pauseIfPlaying('Hai ruotato lo schermo.');
  });
  input.onGamepadDisconnect(() => pauseIfPlaying('Controller scollegato: ricollegalo o usa la tastiera.'));
  window.addEventListener('resize', () => renderer.resize());
  // Safari ignora user-scalable=no: lo zoom con due dita va bloccato qui.
  document.addEventListener('gesturestart', (event) => event.preventDefault());
}
