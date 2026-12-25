import assert from 'node:assert/strict';
import { test } from 'node:test';

import { WORLDS } from '../src/data/worlds.js';
import { INSTRUMENTS, PERCUSSION } from '../src/ui/instruments.js';
import { parseChord, parseNote, parseSong, trialVersionOf } from '../src/ui/music.js';
import { SONGS } from '../src/ui/songs.js';

const EXTRA_SONGS = ['menu', 'villaggio', 'tramonto', 'neve', 'notte', 'giungla', 'aperitivo', 'boss', 'boss-finale'];
const MINIMUM_BARS = 16;
// Ottavi su cui cade l'accento: quattro quarti, tre quarti e cinque quarti (tre più due).
const STRONG_BEATS = { 6: [0], 8: [0, 4], 10: [0, 6] };

const pitchClass = (semitone) => ((semitone % 12) + 12) % 12;

function forEachBar(song, check) {
  for (const { chords, melody } of song.sections) {
    const chordNames = chords.split(' ');
    assert.equal(melody.length, chordNames.length, 'una battuta di melodia per accordo');
    melody.forEach((bar, index) => check(bar.split(' '), chordNames[index]));
  }
}

test('ogni mondo, il menu e i boss hanno il proprio brano', () => {
  const expected = [...WORLDS.map((world) => world.theme), ...EXTRA_SONGS].sort();
  assert.deepEqual(Object.keys(SONGS).sort(), expected);
});

test('la versione per la prova a tempo è più veloce, con le stesse note', () => {
  const normal = parseSong(SONGS.orologi);
  const trial = parseSong(trialVersionOf(SONGS.orologi));
  assert.ok(trial.stepSeconds < normal.stepSeconds);
  assert.deepEqual(trial.steps.map((step) => step.notes), normal.steps.map((step) => step.notes));
});

for (const [name, song] of Object.entries(SONGS)) {
  const stepsPerBar = song.stepsPerBar ?? 8;

  test(`${name}: sezioni, battute e percussioni hanno la lunghezza giusta`, () => {
    assert.ok(song.sections.length >= 2);
    let bars = 0;
    forEachBar(song, (steps) => {
      bars += 1;
      assert.equal(steps.length, stepsPerBar, steps.join(' '));
    });
    assert.ok(bars >= MINIMUM_BARS);
    for (const { pattern } of song.accompaniment) assert.equal(pattern.split(' ').length, stepsPerBar, pattern);
    for (const pattern of Object.values(song.drums)) {
      assert.match(pattern, /^[x.]+$/);
      assert.equal(pattern.length, stepsPerBar, pattern);
    }
  });

  test(`${name}: la melodia segue gli accordi sui tempi forti`, () => {
    forEachBar(song, (steps, chordName) => {
      const chordTones = Object.values(parseChord(chordName)).map(pitchClass);
      const strongBeats = STRONG_BEATS[stepsPerBar];
      for (const beat of strongBeats) {
        if (steps[beat] === '.' || steps[beat] === '-') continue;
        const note = pitchClass(parseNote(steps[beat]).semitone);
        assert.ok(chordTones.includes(note), `${steps[beat]} su ${chordName}: ${steps.join(' ')}`);
      }
    });
  });

  test(`${name}: strumenti esistenti e note in un registro udibile`, () => {
    const { steps } = parseSong(song);
    for (const { notes, drums } of steps) {
      for (const { instrument, frequency, length } of notes) {
        assert.ok(INSTRUMENTS[instrument], instrument);
        assert.ok(frequency >= 32 && frequency <= 2100, `${instrument}: ${frequency} Hz`);
        assert.ok(length >= 1);
      }
      for (const drum of drums) assert.ok(PERCUSSION[drum], drum);
    }
  });
}
