// Ciclo di gioco dentro a un livello: passi di simulazione, eventi, avvisi e salvataggio automatico.

import { STEP_SECONDS } from '../data/constants.js';
import {
  achievementNotice, pieceNotice, piecesCompleteNotice, saveFailedNotice,
} from '../ui/notices.js';

const AUTOSAVE_SECONDS = 10;
const NOTHING_PRESSED = { jump: false, throw: false, dash: false, hug: false, calm: false };

export function createLevelRunner({ session, input, renderer, audio, hud }) {
  let accumulatedSeconds = 0;
  let secondsSinceSave = 0;
  let hasWarnedAboutSaving = false;

  function save() {
    secondsSinceSave = 0;
    const isSaved = session.save();
    if (!isSaved && !hasWarnedAboutSaving) hud.notify(saveFailedNotice());
    hasWarnedAboutSaving = !isSaved;
  }

  function announce({ newPieces, readyQuestIds, newAchievements }) {
    newPieces.forEach((id) => hud.notify(pieceNotice(id, session.profile().progress)));
    readyQuestIds.forEach((id) => hud.notify(piecesCompleteNotice(id)));
    newAchievements.forEach((id) => hud.notify(achievementNotice(id)));
    if (readyQuestIds.length > 0) audio.playUi('questComplete');
    else if (newAchievements.length > 0) audio.playUi('achievement');
  }

  function simulateStep(held, pressed) {
    const world = session.world();
    session.step({
      left: held.left,
      right: held.right,
      down: held.down,
      jump: held.jump,
      jumpPressed: pressed.jump,
      throwPressed: pressed.throw,
      dashPressed: pressed.dash,
      hugPressed: pressed.hug,
      calmPressed: pressed.calm,
    });
    renderer.drawEvents(world.events);
    audio.playEvents(world.events, world.camera.x);
    announce(session.recordStep());
    secondsSinceSave += STEP_SECONDS;
    const hasReachedCheckpoint = world.events.some((event) => event.type === 'checkpoint');
    if (hasReachedCheckpoint || secondsSinceSave >= AUTOSAVE_SECONDS) save();
  }

  /** Ciò che il villaggio chiede alle schermate, o null. */
  function villageRequest({ events }) {
    const talk = events.find((event) => event.type === 'talk');
    if (talk) return { type: 'talk', npcId: talk.npcId };
    return events.some((event) => event.type === 'villageExit') ? { type: 'villageExit' } : null;
  }

  return {
    reset() {
      accumulatedSeconds = 0;
      secondsSinceSave = 0;
    },
    /**
     * Restituisce cosa è successo: { type } con 'playing', 'pause' (chiesta dal giocatore), 'ended',
     * 'talk' (con npcId) oppure 'villageExit'.
     */
    update(elapsedSeconds) {
      accumulatedSeconds += elapsedSeconds;
      // Senza un passo da eseguire i comandi restano in attesa del prossimo fotogramma.
      if (accumulatedSeconds < STEP_SECONDS) return { type: 'playing' };
      const { held, pressed } = input.consumePressed();
      if (pressed.pause) return { type: 'pause' };
      let pressedInStep = pressed;
      while (accumulatedSeconds >= STEP_SECONDS && session.world().status === 'playing') {
        simulateStep(held, pressedInStep);
        accumulatedSeconds -= STEP_SECONDS;
        const request = villageRequest(session.world());
        if (request) return request;
        // La pressione vale solo per il primo passo del fotogramma.
        pressedInStep = NOTHING_PRESSED;
      }
      return { type: session.world().status === 'playing' ? 'playing' : 'ended' };
    },
  };
}
