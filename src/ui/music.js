// Traduce i brani di songs.js, scritti come testo, nelle note da suonare a ogni passo.

const DEFAULT_STEPS_PER_BAR = 8;
const SEMITONES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const ACCIDENTALS = { '#': 1, b: -1 };
const CHORD_NAME = /^([A-G][#b]?)(m|7|)$/;
const NOTE_NAME = /^([A-G][#b]?)([1-7])$/;

// La prova a tempo usa il brano del mondo, più veloce e con il charleston fitto.
const TRIAL_TEMPO = 1.18;

function semitoneOf(name) {
  return SEMITONES[name[0]] + (ACCIDENTALS[name[1]] ?? 0);
}

function frequencyOf(semitone, octave) {
  const semitonesFromA4 = semitone - SEMITONES.A + (octave - 4) * 12;
  return 440 * 2 ** (semitonesFromA4 / 12);
}

/** Gradi dell'accordo in semitoni: { 1, 3, 5, 7, 8 }. */
export function parseChord(name) {
  const match = CHORD_NAME.exec(name);
  if (!match) throw new Error(`Accordo non valido: ${name}`);
  const root = semitoneOf(match[1]);
  const quality = match[2];
  return {
    1: root,
    3: root + (quality === 'm' ? 3 : 4),
    5: root + 7,
    7: root + (quality === '7' ? 10 : 12),
    8: root + 12,
  };
}

export function parseNote(name) {
  const match = NOTE_NAME.exec(name);
  if (!match) throw new Error(`Nota non valida: ${name}`);
  return { semitone: semitoneOf(match[1]), octave: Number(match[2]) };
}

/** Lista di { symbol, length } per ogni passo; null dove non comincia nulla. */
function parseSteps(text) {
  const symbols = text.split(' ');
  return symbols.map((symbol, index) => {
    if (symbol === '.' || symbol === '-') return null;
    let length = 1;
    while (symbols[index + length] === '-') length += 1;
    return { symbol, length };
  });
}

function parseMelody(bars) {
  return parseSteps(bars.join(' ')).map((step) => {
    if (!step) return null;
    const { semitone, octave } = parseNote(step.symbol);
    return { frequency: frequencyOf(semitone, octave), length: step.length };
  });
}

/** Note di accompagnamento della battuta `chord`, passo per passo. */
function parseAccompanimentBar({ instrument, octave, pattern }, chord) {
  return parseSteps(pattern).map((step) => {
    if (!step) return [];
    return step.symbol.split('+').map((degree) => ({
      instrument,
      frequency: frequencyOf(chord[degree], octave),
      length: step.length,
    }));
  });
}

function drumsAt(drums, beat) {
  return Object.keys(drums).filter((name) => drums[name][beat] === 'x');
}

export function trialVersionOf(song) {
  const { stepsPerBar = DEFAULT_STEPS_PER_BAR } = song;
  return { ...song, bpm: song.bpm * TRIAL_TEMPO, drums: { ...song.drums, hat: 'x'.repeat(stepsPerBar) } };
}

/**
 * Restituisce { stepSeconds, steps }: ogni passo ha { notes: [{ instrument, frequency, length }], drums: [nome] },
 * con `length` in passi.
 */
export function parseSong(song) {
  const { bpm, lead, accompaniment, drums, sections, stepsPerBar = DEFAULT_STEPS_PER_BAR } = song;
  const melody = parseMelody(sections.flatMap((section) => section.melody));
  const chords = sections.flatMap((section) => section.chords.split(' ')).map(parseChord);
  const steps = chords.flatMap((chord, bar) => {
    const parts = accompaniment.map((part) => parseAccompanimentBar(part, chord));
    return Array.from({ length: stepsPerBar }, (_, beat) => {
      const melodyNote = melody[bar * stepsPerBar + beat];
      const notes = parts.flatMap((part) => part[beat]);
      if (melodyNote) notes.push({ instrument: lead, ...melodyNote });
      return { notes, drums: drumsAt(drums, beat) };
    });
  });
  return { stepSeconds: 60 / bpm / 2, steps };
}
