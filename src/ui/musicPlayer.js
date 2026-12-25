// Suona un brano in ciclo su un contesto audio, programmando le note poco prima che servano.

import { INSTRUMENTS, PERCUSSION } from './instruments.js';
import { parseSong } from './music.js';
import { playNote, playSoundLayers } from './synth.js';

const START_DELAY_SECONDS = 0.05;
const MAX_ECHO_SECONDS = 2;

/** Oscillatore lento che fa variare un parametro audio (altezza o filtro). */
function createSlowOscillator(context, { rate, depth }) {
  const oscillator = context.createOscillator();
  const amount = context.createGain();
  oscillator.frequency.value = rate;
  amount.gain.value = depth;
  oscillator.connect(amount);
  oscillator.start();
  return { amount, stop: () => oscillator.stop() };
}

export function createMusicPlayer(context, song, destination) {
  const { stepSeconds, steps } = parseSong(song);
  const slowOscillators = [];
  const vibratos = {}; // nome dello strumento -> uscita dell'oscillatore lento condiviso
  let stepIndex = 0;
  let nextStepAt = context.currentTime + START_DELAY_SECONDS;

  const output = context.createGain();
  output.gain.value = song.volume;
  output.connect(destination);
  const input = connectEffects();
  const usedInstruments = [song.lead, ...song.accompaniment.map((part) => part.instrument)];
  for (const name of usedInstruments) {
    if (INSTRUMENTS[name].vibrato) vibratos[name] = addSlowOscillator(INSTRUMENTS[name].vibrato);
  }

  function addSlowOscillator(settings) {
    const oscillator = createSlowOscillator(context, settings);
    slowOscillators.push(oscillator);
    return oscillator.amount;
  }

  /** Collega filtro ed eco del brano e restituisce il nodo in cui entrano le note. */
  function connectEffects() {
    const entry = context.createGain();
    let last = entry;
    if (song.filter) {
      const filter = context.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = song.filter.frequency;
      if (song.filter.wobble) addSlowOscillator(song.filter.wobble).connect(filter.frequency);
      last = last.connect(filter);
    }
    last.connect(output);
    if (song.echo) {
      const delay = context.createDelay(MAX_ECHO_SECONDS);
      const feedback = context.createGain();
      delay.delayTime.value = song.echo.steps * stepSeconds;
      feedback.gain.value = song.echo.amount;
      last.connect(delay).connect(feedback).connect(delay);
      feedback.connect(output);
    }
    return entry;
  }

  function playStep({ notes, drums }, startAt) {
    for (const { instrument, frequency, length } of notes) {
      playNote(context, {
        frequency,
        duration: length * stepSeconds,
        instrument: INSTRUMENTS[instrument],
        vibrato: vibratos[instrument] ?? null,
      }, startAt, input);
    }
    for (const name of drums) playSoundLayers(context, PERCUSSION[name], startAt, input);
  }

  return {
    /** Programma tutte le note che cominciano prima di `time`. */
    scheduleUntil(time) {
      // Dopo un blocco della pagina si riparte da adesso, senza suonare insieme le note arretrate.
      nextStepAt = Math.max(nextStepAt, context.currentTime);
      while (nextStepAt < time) {
        playStep(steps[stepIndex], nextStepAt);
        nextStepAt += stepSeconds;
        stepIndex = (stepIndex + 1) % steps.length;
      }
    },
    stop() {
      // Scollegare l'uscita zittisce anche le note già programmate.
      output.disconnect();
      for (const oscillator of slowOscillators) oscillator.stop();
    },
  };
}
