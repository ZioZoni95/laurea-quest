// Avvio: crea i pezzi del gioco, li collega e fa partire i fotogrammi.
// I passaggi fra le schermate sono in app/menuFlow.js e app/playFlow.js.

import { listenToBrowser, toggleFullscreen } from './app/browserEvents.js';
import { createFrameClock } from './app/frameClock.js';
import { createMenuFlow } from './app/menuFlow.js';
import { createPlayFlow } from './app/playFlow.js';
import { createSession } from './app/session.js';
import { createStateMachine } from './app/stateMachine.js';
import { createInput } from './input/input.js';
import { createDirectionRepeater } from './input/repeat.js';
import { createRenderer, loadSprites } from './render/renderer.js';
import { createAudio } from './ui/audio.js';
import { createHud } from './ui/hud.js';
import { createScreens } from './ui/screens.js';
import { loadSettings } from './ui/storage.js';

const byId = (id) => document.getElementById(id);

function showMessage(text) {
  byId('message').textContent = text;
  byId('message').hidden = false;
}

function startGame(sprites) {
  const settings = loadSettings();
  const session = createSession();
  const input = createInput(byId('touch'));
  const audio = createAudio(settings);
  const screens = createScreens(byId('screens'), sprites);
  const hud = createHud(byId('hud'), sprites, {
    onTrialJump: (seconds) => audio.playUi(seconds > 0 ? 'trialPenalty' : 'trialBonus'),
  });
  const renderer = createRenderer(byId('game'), sprites);
  const withRepeats = createDirectionRepeater();
  const clock = createFrameClock();
  const states = createStateMachine(enterState);

  const context = { settings, session, states, input, audio, hud, renderer, toggleFullscreen };
  // I due flussi si chiamano a vicenda: le funzioni freccia rimandano la lettura di `menus` all'uso.
  const play = createPlayFlow(context, {
    openMenu: () => menus.openMenu(),
    openMap: () => menus.openMap(),
    openTrials: (world) => menus.openTrials(world),
    confirm: (question) => menus.confirm(question),
    openOptions: (goBack) => menus.openOptions(goBack),
  });
  const menus = createMenuFlow(context, play);

  function enterState(state, screenProps) {
    const isInLevel = state === 'playing' || state === 'ending';
    const isLevelVisible = session.world() !== null;
    byId('touch').hidden = state !== 'playing';
    document.body.classList.toggle('is-over-level', isLevelVisible);
    hud.setVisible(isLevelVisible);
    if (isInLevel) screens.hide();
    else screens.show(state, screenProps);
  }

  function updateScreen(now) {
    const commands = input.consumePressed();
    screens.update(commands.held);
    if (states.current() === 'pause' && commands.pressed.pause) {
      play.resume();
      return;
    }
    const focusedBefore = document.activeElement;
    screens.navigate(withRepeats(commands, now));
    const hasMovedFocus = screens.current() !== null && document.activeElement !== focusedBefore;
    if (hasMovedFocus) audio.playUi('move');
  }

  function drawLevel() {
    const world = session.world();
    if (!world) return;
    renderer.draw(world, session.run(), session.profile().progress);
    hud.update(session.run(), world, session.profile().progress, session.trialSeconds());
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const elapsedSeconds = clock.elapsedSeconds(now);
    input.poll();
    if (states.current() === 'playing') play.updatePlaying(elapsedSeconds);
    else if (states.current() === 'ending') play.updateEnding(elapsedSeconds);
    else updateScreen(now);
    drawLevel();
  }

  listenToBrowser({
    screensRoot: byId('screens'), session, input, audio, renderer, pauseIfPlaying: play.pauseIfPlaying,
  });
  byId('message').hidden = true;
  renderer.resize();
  session.openLastProfile();
  menus.openMenu();
  requestAnimationFrame(frame);
}

loadSprites().then(startGame).catch((error) => {
  console.error(error);
  showMessage('Non riesco a caricare il gioco. Controlla che il server sia acceso (npm start) e ricarica la pagina.');
});
