// Riassunto di una partita salvata, per il menu e per le schede.

import { currentLevel } from '../core/run.js';
import { LEVELS, levelLabel } from '../data/levels.js';

const DATE_FORMAT = new Intl.DateTimeFormat('it-IT', {
  day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
});

/** { stage, levelName, lives, pieceCount, lastPlayed }; `stage` è null se non c'è un viaggio in corso. */
export function profileSummary({ progress, updatedAt }) {
  const run = progress.savedRun?.run;
  const level = run ? currentLevel(run) : null;
  return {
    stage: level ? levelLabel(level) : null,
    levelName: level?.name ?? '',
    lives: run?.lives ?? 0,
    pieceCount: progress.pieces.size,
    lastPlayed: DATE_FORMAT.format(updatedAt),
  };
}

export function hasCompletedGame(progress) {
  return progress.completedLevels.has(LEVELS.at(-1).id);
}
