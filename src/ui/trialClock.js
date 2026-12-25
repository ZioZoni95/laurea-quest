// Cronometro della prova a tempo: tempo, medaglia ancora possibile, penalità e premi appena presi.

import { medalTimes } from '../data/timeTrials.js';
import { element } from './dom.js';
import { formatTime } from './formatTime.js';
import { MEDALS, MEDAL_NAMES } from './medals.js';

// Uno scatto del tempo più grande di così non è lo scorrere dei fotogrammi: è una penalità o un premio.
const MINIMUM_JUMP_SECONDS = 0.5;

/** La medaglia migliore ancora raggiungibile. */
function goalText(worldNumber, seconds) {
  const times = medalTimes(worldNumber);
  const medal = MEDALS.find((candidate) => seconds <= times[candidate]);
  return medal ? `${MEDAL_NAMES[medal]} entro ${formatTime(times[medal])}` : 'Arriva al traguardo!';
}

/** `onJump(seconds)`: penalità (positiva) o premio (negativo). */
export function createTrialClock(onJump) {
  const time = element('strong', { className: 'trial-clock-time' });
  const goal = element('span', { className: 'trial-clock-goal' });
  const root = element('div', { className: 'trial-clock' }, [time, goal]);
  root.hidden = true;
  let previousSeconds = null;

  function showJump(jump) {
    const seconds = Math.round(Math.abs(jump));
    const isPenalty = jump > 0;
    root.querySelector('.trial-clock-change')?.remove();
    root.append(element('span', {
      className: `trial-clock-change ${isPenalty ? 'is-penalty' : 'is-bonus'}`, text: `${isPenalty ? '+' : '−'}${seconds} s`,
    }));
    onJump(jump);
  }

  return {
    element: root,
    /** `seconds` null: non si sta correndo una prova. */
    update(seconds, worldNumber) {
      if (root.hidden !== (seconds === null)) root.hidden = seconds === null;
      if (seconds !== null) {
        const isRunning = previousSeconds !== null && seconds > 1;
        const jump = seconds - previousSeconds;
        if (isRunning && Math.abs(jump) > MINIMUM_JUMP_SECONDS) showJump(jump);
        const timeText = formatTime(seconds);
        if (time.textContent !== timeText) {
          time.textContent = timeText;
          goal.textContent = goalText(worldNumber, seconds);
        }
      }
      previousSeconds = seconds;
    },
  };
}
