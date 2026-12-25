// Cosa serve sapere di un livello prima di giocarlo, ricavato dalla sua mappa.

import { POWER_IDS } from '../data/powers.js';

const BLOCK = 'M';
const SLIDING_BLOCK = 'I';
const PIPES = ['1', '2', '3', '4'];
const RESETTABLE = [BLOCK, SLIDING_BLOCK, 'a', 'i']; // anche chiavi e leve

function contains(level, characters) {
  return level.rows.some((row) => characters.some((character) => row.includes(character)));
}

const isResettable = (level) => contains(level, RESETTABLE);
const hasPipes = (level) => contains(level, PIPES);

/** Il pulsante Giù a schermo compare solo dove serve: altrove ruberebbe spazio al gioco. */
export function needsDownButton(level, powers) {
  return powers.includes(POWER_IDS.slam) || isResettable(level) || hasPipes(level);
}

/** Consigli da mostrare prima di cominciare. */
export function levelHints(level) {
  return [
    level.stage === 'boss' && 'Colpisci il boss saltandogli in testa o con i fiori.',
    level.water && 'Sott’acqua ogni salto è una bracciata.',
    level.lowGravity && 'Qui si pesa poco: i salti sono alti e lenti.',
    contains(level, ['K']) && 'Le chiavi aprono le serrature: basta toccarle.',
    contains(level, ['i']) && 'La leva apre dei muri e ne chiude altri.',
    contains(level, ['A']) && 'Dal cannone si vola: in aria puoi correggere la rotta.',
    isResettable(level) && 'Bloccato? Tieni premuto Giù: tutto torna a posto.',
    hasPipes(level) && 'Sopra a un tubo premi Giù per entrarci.',
    level.doubleJump && !level.water && 'Doppio salto attivo: premi salto in aria.',
  ].filter(Boolean);
}
