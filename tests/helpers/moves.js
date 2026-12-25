// Mosse della ricerca automatica e formato di testo delle soluzioni registrate.
//
// Una soluzione è un elenco di mosse separate da spazi: comandi tenuti premuti e numero di
// passi (60 al secondo). Per esempio "R40 RJ25 .10 D61":
//   R L D   destra, sinistra, giù       .   nessuna direzione
//   J       preme il salto e lo tiene   j   lo tiene senza premerlo di nuovo
//   T       lancia un fiore al primo passo
// Il testo dopo # è un commento.

import { stepWorld } from '../../src/core/world.js';

const TOKEN = /^([LRD]|\.)([Jj]?)(T?)(\d+)$/;

export function parseSolution(text) {
  const tokens = text.replace(/#.*$/gm, '').split(/\s+/).filter(Boolean);
  return tokens.map((token) => {
    const match = token.match(TOKEN);
    if (!match) throw new Error(`Mossa non valida: "${token}"`);
    const [, direction, jump, throwing, steps] = match;
    return {
      left: direction === 'L',
      right: direction === 'R',
      down: direction === 'D',
      jump: jump !== '',
      pressJump: jump === 'J',
      throwFlower: throwing === 'T',
      steps: Number(steps),
    };
  });
}

export function formatSolution(moves) {
  const merged = [];
  for (const move of moves) {
    const last = merged.at(-1);
    const continuesLast = last && !move.pressJump && !move.throwFlower && !last.throwFlower
      && ['left', 'right', 'down', 'jump'].every((key) => Boolean(last[key]) === Boolean(move[key]));
    if (continuesLast) last.steps += move.steps;
    else merged.push({ ...move });
  }
  return merged.map(formatMove).join(' ');
}

function formatMove({ left, right, down, jump, pressJump, throwFlower, steps }) {
  let direction = '.';
  if (left) direction = 'L';
  else if (right) direction = 'R';
  else if (down) direction = 'D';
  let jumpLetter = '';
  if (jump) jumpLetter = pressJump ? 'J' : 'j';
  return `${direction}${jumpLetter}${throwFlower ? 'T' : ''}${steps}`;
}

/** Esegue la mossa con la vera stepWorld. onStep riceve il mondo dopo ogni passo. */
export function applyMove(world, run, move, onStep = () => {}) {
  const held = { left: Boolean(move.left), right: Boolean(move.right), down: Boolean(move.down), jump: Boolean(move.jump) };
  const firstInput = { ...held, jumpPressed: Boolean(move.pressJump), throwPressed: Boolean(move.throwFlower) };
  const nextInput = { ...held, jumpPressed: false, throwPressed: false };
  for (let step = 0; step < move.steps && world.status === 'playing'; step += 1) {
    stepWorld(world, run, step === 0 ? firstInput : nextInput);
    onStep(world);
  }
}
