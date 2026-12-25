// Opzioni e configurazione del controller.

import { button, element } from './dom.js';
import { buttonRow, heading } from './layout.js';

function volumeSlider(label, value, onChange) {
  const input = element('input', { type: 'range', min: 0, max: 100, step: 10, 'aria-label': label });
  input.value = Math.round(value * 100);
  const output = element('output', { text: `${input.value}%` });
  input.addEventListener('input', () => {
    output.textContent = `${input.value}%`;
    onChange(Number(input.value) / 100);
  });
  return element('label', { className: 'option-row' }, [element('span', { text: label }), input, output]);
}

export function optionsScreen({
  settings, isFullscreenAvailable, onMusicChange, onEffectsChange, onFullscreen, onController, onClearScores, onBack,
}) {
  const message = element('p', { className: 'hint', role: 'status' });
  if (!isFullscreenAvailable) {
    message.textContent = 'Su iPhone: Condividi → Aggiungi a schermata Home per giocare a schermo intero.';
  }
  const toggleFullscreen = async () => {
    message.textContent = await onFullscreen()
      ? ''
      : 'Il browser accetta lo schermo intero solo da mouse, tastiera o tocco.';
  };
  return {
    onBack,
    element: element('div', { className: 'panel panel-small' }, [
      heading('Opzioni'),
      volumeSlider('Musica', settings.music, onMusicChange),
      volumeSlider('Effetti', settings.effects, onEffectsChange),
      element('div', { className: 'button-column' }, [
        isFullscreenAvailable && button('Schermo intero', toggleFullscreen),
        button('Controller', onController),
        // Solo dal menu: durante la partita la conferma farebbe perdere il filo.
        onClearScores && button('Azzera la classifica', onClearScores),
        button('Indietro', onBack),
      ]),
      message,
    ]),
  };
}

const ACTION_LABELS = {
  jump: 'Salta / Conferma',
  throw: 'Lancia / Indietro',
  pause: 'Pausa',
  left: 'Sinistra',
  right: 'Destra',
  up: 'Su',
  down: 'Giù',
  dash: 'Scatto',
  hug: 'Abbraccio amico',
  calm: 'Calma da esame',
};
const REMAP_TIMEOUT_MS = 10000;
const HELP_TEXT = 'La voce si illumina quando usi il suo comando. Scegline una per cambiarlo.';

/** `input` è l'oggetto restituito da createInput. */
export function controllerScreen({ input, onBack }) {
  const actions = Object.keys(ACTION_LABELS);
  let remapStartedAt = null;

  const nameText = element('p', { className: 'controller-name' });
  const status = element('p', { className: 'controller-status', role: 'status', text: HELP_TEXT });

  function stopRemap(message) {
    input.cancelGamepadRemap();
    remapStartedAt = null;
    status.classList.remove('is-waiting');
    status.textContent = message;
  }

  function remapInOrder([action, ...nextActions]) {
    if (!action) {
      stopRemap('Fatto! Prova: la voce si illumina quando usi il suo comando.');
      return;
    }
    remapStartedAt = performance.now();
    status.classList.add('is-waiting');
    status.textContent = `Premi sul controller: ${ACTION_LABELS[action].toUpperCase()} (Esc annulla)`;
    input.startGamepadRemap(action, () => remapInOrder(nextActions));
  }

  const bindingTexts = {};
  const actionButtons = actions.map((action) => {
    bindingTexts[action] = element('span', { className: 'binding-value' });
    return element('button', {
      type: 'button',
      className: 'button binding',
      onClick: () => remapInOrder([action]),
    }, [element('span', { text: ACTION_LABELS[action] }), bindingTexts[action]]);
  });
  const remapAllButton = button('Configura tutto', () => remapInOrder(actions), 'button-gold');
  const resetButton = button('Ripristina', () => {
    input.resetGamepadMapping();
    stopRemap('Tasti ripristinati.');
  });
  const controllerOnlyButtons = [...actionButtons, remapAllButton, resetButton];

  function leaveOrCancel() {
    if (remapStartedAt === null) onBack();
    else stopRemap('Annullato.');
  }

  function setTextIfChanged(node, text) {
    if (node.textContent !== text) node.textContent = text;
  }

  function update(held) {
    const name = input.gamepadName();
    setTextIfChanged(nameText, name
      ? `Rilevato: ${name}`
      : 'Nessun controller rilevato. Collegalo e premi un tasto qualsiasi per farlo riconoscere.');
    for (const item of controllerOnlyButtons) item.disabled = name === null;
    const labels = input.gamepadBindingLabels();
    actions.forEach((action, index) => {
      setTextIfChanged(bindingTexts[action], labels?.[action] ?? '—');
      actionButtons[index].classList.toggle('is-held', held[action] === true);
    });
    if (remapStartedAt === null) return;
    if (name === null) stopRemap('Controller scollegato.');
    else if (performance.now() - remapStartedAt > REMAP_TIMEOUT_MS) stopRemap('Nessun tasto premuto: annullato.');
  }

  update({});
  return {
    onBack: leaveOrCancel,
    update,
    element: element('div', { className: 'panel' }, [
      heading('Controller'),
      nameText,
      status,
      element('div', { className: 'bindings' }, actionButtons),
      buttonRow(button('Indietro', leaveOrCancel), resetButton, remapAllButton),
    ]),
  };
}
