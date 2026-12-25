// Mostra una schermata alla volta e gestisce lo spostamento del fuoco.
// Il contenuto delle schermate è nei file *Screens.js.

import { findNeighbour, focusableElements } from './focusNavigation.js';
import {
  gameOverScreen, levelCompleteScreen, levelIntroScreen, pauseScreen, upgradeScreen, victoryScreen,
} from './gameScreens.js';
import {
  achievementsScreen, confirmScreen, helpScreen, menuScreen, scoresScreen,
} from './menuScreens.js';
import { controllerScreen, optionsScreen } from './optionsScreens.js';
import { heroScreen, newProfileScreen, profilesScreen } from './profileScreens.js';
import { powerUnlockedScreen, powersScreen } from './powerScreens.js';
import { trialIntroScreen, trialResultScreen, trialsScreen } from './trialScreens.js';
import { deliveryScreen, dialogueScreen } from './villageScreens.js';
import { mapScreen, questsScreen } from './worldScreens.js';
import { element } from './dom.js';

const SCREENS = {
  menu: menuScreen,
  profiles: profilesScreen,
  newProfile: newProfileScreen,
  hero: heroScreen,
  map: mapScreen,
  quests: questsScreen,
  powers: powersScreen,
  powerUnlocked: powerUnlockedScreen,
  dialogue: dialogueScreen,
  delivery: deliveryScreen,
  trials: trialsScreen,
  trialIntro: trialIntroScreen,
  trialResult: trialResultScreen,
  help: helpScreen,
  options: optionsScreen,
  controller: controllerScreen,
  confirm: confirmScreen,
  scores: scoresScreen,
  achievements: achievementsScreen,
  levelIntro: levelIntroScreen,
  pause: pauseScreen,
  upgrade: upgradeScreen,
  levelComplete: levelCompleteScreen,
  gameOver: gameOverScreen,
  victory: victoryScreen,
};

const DIRECTIONS = ['up', 'down', 'left', 'right'];
// Chi sta martellando il salto non deve confermare per sbaglio la schermata appena apparsa.
const CONFIRM_DELAY_MS = 250;

function isSlider(node) {
  return node instanceof HTMLInputElement && node.type === 'range';
}

function moveSlider(slider, direction) {
  if (direction === 'right') slider.stepUp();
  else slider.stepDown();
  slider.dispatchEvent(new Event('input', { bubbles: true }));
}

export function createScreens(root, sprites) {
  let currentName = null;
  let view = null;
  let shownAt = 0;

  function hide() {
    root.hidden = true;
    root.replaceChildren();
    currentName = null;
    view = null;
  }

  function focusDefault() {
    const target = root.querySelector('[data-autofocus]') ?? focusableElements(root)[0];
    target?.focus();
  }

  function show(name, props) {
    view = SCREENS[name](props, sprites);
    currentName = name;
    shownAt = performance.now();
    root.replaceChildren(element('section', { className: `screen screen-${name}` }, [view.element]));
    root.hidden = false;
    focusDefault();
  }

  function focusedElement() {
    return root.contains(document.activeElement) ? document.activeElement : null;
  }

  function move(direction) {
    const focused = focusedElement();
    if (!focused) {
      focusDefault();
      return;
    }
    if (isSlider(focused) && (direction === 'left' || direction === 'right')) {
      moveSlider(focused, direction);
      return;
    }
    findNeighbour(focused, focusableElements(root), direction)?.focus();
  }

  function confirm() {
    if (performance.now() - shownAt < CONFIRM_DELAY_MS) return;
    const focused = focusedElement();
    if (!focused) focusDefault();
    // Col controller il campo del nome non si può scrivere: si passa alla griglia.
    else if (focused.matches('input[type="text"]')) move('down');
    else focused.click();
  }

  /** Una sola azione per volta: dopo una conferma la schermata può essere già cambiata. */
  function navigate(pressed) {
    if (!view) return;
    if (pressed.back) {
      view.onBack?.();
      return;
    }
    if (pressed.confirm) {
      confirm();
      return;
    }
    const direction = DIRECTIONS.find((name) => pressed[name]);
    if (direction) move(direction);
  }

  // Col mouse il fuoco segue il puntatore, così è evidenziata sempre una sola voce.
  root.addEventListener('pointermove', (event) => {
    const hasMoved = event.movementX !== 0 || event.movementY !== 0;
    const target = event.target.closest('button');
    if (event.pointerType === 'mouse' && hasMoved && target && target !== document.activeElement) {
      target.focus({ preventScroll: true });
    }
  });

  return {
    show,
    hide,
    navigate,
    current: () => currentName,
    /** Da chiamare a ogni fotogramma: serve alle schermate che mostrano dati in diretta. */
    update: (held) => view?.update?.(held),
  };
}
