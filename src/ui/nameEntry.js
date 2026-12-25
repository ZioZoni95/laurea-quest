// Inserimento del nome: si può scrivere con la tastiera oppure scegliere le lettere
// dalla griglia con controller, mouse o tocco.

import { button, element } from './dom.js';
import { MAX_NAME_LENGTH, cleanName } from './storage.js';

// Disposizione QWERTY a dieci colonne: Cancella chiude la terza riga, Spazio e OK la quarta.
const NUMBER_ROW = '1234567890';
const TOP_ROW = 'QWERTYUIOP';
const MIDDLE_ROW = 'ASDFGHJKL';
const BOTTOM_ROW = 'ZXCVBNM';

/** `preferGrid`: parte dalla griglia, senza aprire la tastiera del telefono. */
export function createNameEntry({ initialName, preferGrid, onSave, onCancel }) {
  const input = element('input', {
    type: 'text',
    className: 'name-input',
    maxlength: MAX_NAME_LENGTH,
    autocomplete: 'off',
    autocapitalize: 'words',
    spellcheck: 'false',
    enterkeyhint: 'done',
    'aria-label': 'Il tuo nome',
    placeholder: 'Il tuo nome',
  });
  input.value = initialName;
  const message = element('p', { className: 'hint name-message', role: 'status' });

  function save() {
    const name = cleanName(input.value);
    if (name) onSave(name);
    else message.textContent = 'Scrivi almeno una lettera.';
  }
  const append = (character) => { input.value = (input.value + character).slice(0, MAX_NAME_LENGTH); };
  const deleteLast = () => { input.value = input.value.slice(0, -1); };

  const characterKeys = (row) => [...row].map((character) =>
    button(character, () => append(character), 'key'));
  const topKeys = characterKeys(TOP_ROW);
  const [firstKey] = topKeys;
  const spaceKey = button('␣', () => append(' '), 'key');
  const deleteKey = button('⌫', deleteLast, 'key');
  spaceKey.setAttribute('aria-label', 'Spazio');
  deleteKey.setAttribute('aria-label', 'Cancella');
  const grid = element('div', { className: 'name-grid' }, [
    ...characterKeys(NUMBER_ROW),
    ...topKeys,
    ...characterKeys(MIDDLE_ROW), deleteKey,
    ...characterKeys(BOTTOM_ROW), spaceKey, button('OK', save, 'key key-ok'),
  ]);

  // Nel campo di testo i comandi di gioco sono sospesi: questi tasti vanno gestiti qui.
  const keyActions = { Enter: save, ArrowDown: () => firstKey.focus(), Escape: onCancel };
  input.addEventListener('keydown', (event) => {
    const action = keyActions[event.key];
    if (!action) return;
    event.preventDefault();
    action();
  });

  (preferGrid ? firstKey : input).setAttribute('data-autofocus', '');
  return {
    element: element('div', { className: 'name-entry' }, [input, message, grid]),
    /** "Indietro" sul controller: cancella una lettera e, a campo vuoto, torna alla schermata precedente. */
    deleteLastOrCancel() {
      if (input.value === '') onCancel();
      else deleteLast();
    },
  };
}
