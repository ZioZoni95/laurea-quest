// Musiche originali del gioco, scritte come testo.
//
// Un brano ha due o tre sezioni (A, B…) suonate in fila e ripetute. In ogni sezione:
//   chords  un accordo per battuta: C, Am, G7, Bb…
//   melody  una stringa per battuta, un simbolo per ottavo: un nome di nota (E5, F#4) la suona,
//           "-" la prolunga, "." è una pausa
// `accompaniment` è uguale in ogni battuta e segue gli accordi: 1, 3, 5 sono fondamentale, terza e
// quinta, 7 la settima (o l'ottava, se l'accordo non ce l'ha), 8 l'ottava; "1+3+5" le suona insieme.
// `drums` ha una riga per percussione: "x" è un colpo.
// `echo` e `filter` si applicano a tutto il brano. `volume` pareggia l'intensità fra i brani.
// Strumenti e percussioni sono in instruments.js. tests/music.test.js controlla note e lunghezze.

const CHIP_ACCOMPANIMENT = [
  { instrument: 'chipArpeggio', octave: 4, pattern: '1 3 5 3 1 3 5 3' },
  { instrument: 'bass', octave: 2, pattern: '1 - 5 - 1 - 5 -' },
];

export const SONGS = {
  menu: {
    bpm: 112,
    volume: 1,
    lead: 'chipLead',
    accompaniment: CHIP_ACCOMPANIMENT,
    drums: { hat: '..x...x.' },
    sections: [
      {
        chords: 'C Am F G C Em F G',
        melody: [
          'G4 - C5 - E5 - D5 C5', 'E5 - - C5 A4 - . .', 'A4 - C5 - F5 - E5 D5', 'D5 - - B4 G4 - . .',
          'G4 - C5 - E5 - G5 E5', 'B4 - E5 - G5 - - .', 'A5 G5 F5 E5 F5 - D5 -', 'G5 - F5 D5 B4 - . .',
        ],
      },
      {
        chords: 'Am Em F C Dm Am F G',
        melody: [
          'A4 - C5 - E5 - A5 G5', 'G5 - E5 - B4 - . .', 'A4 - C5 - F5 - A5 G5', 'E5 - - D5 C5 - . .',
          'D5 - F5 - A5 - G5 F5', 'E5 - C5 - A4 - . .', 'F5 E5 F5 A5 C6 - A5 -', 'G5 - A5 - B5 - . .',
        ],
      },
    ],
  },

  // ---- Mondo 1 e livelli della versione 1 ----

  campus: {
    bpm: 138,
    volume: 1.05,
    lead: 'chipLead',
    accompaniment: CHIP_ACCOMPANIMENT,
    drums: { kick: 'x...x...', snare: '..x...x.', hat: '.x.x.x.x' },
    sections: [
      {
        chords: 'G C G D Em C D G',
        melody: [
          'D5 . D5 B4 G4 . B4 D5', 'E5 - C5 . G4 . C5 E5', 'D5 . B4 . G5 - D5 B4', 'A4 - B4 C5 D5 - . .',
          'E5 . E5 G5 B5 - G5 E5', 'E5 D5 C5 . E5 - G5 -', 'F#5 . D5 . A4 B4 C5 F#5', 'G5 - . D5 G5 - . .',
        ],
      },
      {
        chords: 'Em Bm C G Am Em C D',
        melody: [
          'G5 - E5 . B4 . E5 G5', 'F#5 - D5 . B4 - . .', 'E5 . E5 G5 C6 - G5 E5', 'D5 - B4 . G4 - . .',
          'C5 . E5 . A5 - E5 C5', 'B4 . E5 . G5 - E5 B4', 'C5 D5 E5 G5 E5 - C5 -', 'D5 - F#5 - A5 - . .',
        ],
      },
    ],
  },
  tramonto: {
    bpm: 126,
    volume: 1,
    lead: 'chipLead',
    accompaniment: CHIP_ACCOMPANIMENT,
    drums: { kick: 'x..x....', hat: '..x...x.' },
    sections: [
      {
        chords: 'F Dm Bb C F Am Bb C',
        melody: [
          'C5 - F5 . A5 - G5 F5', 'D5 - F5 - A4 - . .', 'Bb4 D5 F5 - F5 G5 F5 -', 'E5 - C5 . G4 - . .',
          'A4 C5 F5 - A5 - C6 -', 'E5 - A5 - A5 G5 E5 C5', 'D5 . F5 . Bb5 A5 G5 F5', 'G5 - E5 - C5 - . .',
        ],
      },
      {
        chords: 'Bb C Am Dm Gm C F C',
        melody: [
          'D5 - F5 - Bb5 - A5 G5', 'G5 - E5 - C5 - . .', 'C5 - E5 - A5 - G5 E5', 'F5 - D5 - A4 - . .',
          'G4 Bb4 D5 - G5 - F5 D5', 'E5 - G5 - C6 - Bb5 G5', 'A5 - F5 - C5 - F5 A5', 'G5 - E5 - C5 - . .',
        ],
      },
    ],
  },
  neve: {
    bpm: 120,
    volume: 1.1,
    lead: 'chipLead',
    accompaniment: CHIP_ACCOMPANIMENT,
    drums: { bell: 'x...x...', shaker: '..x...x.' },
    sections: [
      {
        chords: 'D A Bm G D G A D',
        melody: [
          'F#5 . A5 . D6 . A5 .', 'E5 . A5 . C#6 - . .', 'D6 . B5 . F#5 . B5 .', 'G5 . D5 . B4 - . .',
          'A4 . D5 . F#5 . A5 F#5', 'G5 F#5 G5 . B5 - G5 -', 'A5 . E5 . C#5 E5 A5 C#6', 'D6 - - A5 D5 - . .',
        ],
      },
      {
        chords: 'Bm G D A Bm G Em A',
        melody: [
          'B4 . D5 . F#5 . B5 .', 'B5 . G5 . D5 - . .', 'A5 . F#5 . D5 . F#5 .', 'E5 . C#5 . A4 - . .',
          'D5 F#5 B5 . F#5 . B5 .', 'G5 . B5 . D6 - B5 .', 'G5 . E5 . B4 . E5 G5', 'A5 - G5 - E5 C#5 . .',
        ],
      },
    ],
  },
  notte: {
    bpm: 116,
    volume: 1,
    lead: 'chipLead',
    accompaniment: CHIP_ACCOMPANIMENT,
    drums: { kick: 'x.....x.', hat: '..x.x...' },
    sections: [
      {
        chords: 'Am F C G Am Dm E Am',
        melody: [
          'A4 - . C5 E5 - D5 C5', 'F5 - . E5 C5 - A4 -', 'G4 - C5 . E5 - G5 E5', 'D5 - B4 . G4 - . .',
          'A4 . E5 . A5 - G5 E5', 'F5 - D5 . A4 D5 F5 -', 'E5 - G#4 B4 E5 - D5 B4', 'C5 - B4 - A4 - . .',
        ],
      },
      {
        chords: 'F C G Am Dm Am E E',
        melody: [
          'A5 - - G5 F5 - C5 -', 'E5 - G5 . C5 - . .', 'B4 - D5 . G5 - F5 D5', 'C5 - E5 . A4 - . .',
          'D5 - F5 . A5 - F5 D5', 'E5 - C5 . A4 C5 E5 -', 'E5 - D5 - B4 - G#4 -', 'B4 - - D5 E5 - . .',
        ],
      },
    ],
  },
  giungla: {
    bpm: 144,
    volume: 1,
    lead: 'chipLead',
    accompaniment: CHIP_ACCOMPANIMENT,
    drums: { bongoLow: 'x..x..x.', bongo: '..x..x.x', shaker: 'x.x.x.x.' },
    sections: [
      {
        chords: 'Dm Dm C C Bb F C Dm',
        melody: [
          'D5 . . D5 F5 . D5 .', 'A5 . G5 F5 . D5 . .', 'E5 . . E5 G5 . E5 .', 'C5 D5 E5 . G4 . . .',
          'D5 . F5 . Bb5 . F5 D5', 'C5 . F5 . A5 . F5 .', 'G5 . E5 C5 . E5 G5 .', 'F5 E5 D5 . D5 - . .',
        ],
      },
      {
        chords: 'F C Gm Dm Bb C Dm A',
        melody: [
          'C5 . F5 . A5 . . F5', 'G5 . E5 . C5 . . .', 'D5 . G5 . Bb5 . . G5', 'A5 . F5 D5 A4 . . .',
          'F5 . D5 . Bb4 . D5 F5', 'G5 . E5 . C5 . E5 G5', 'A5 G5 F5 . D5 . F5 A5', 'A5 . E5 . C#5 - . .',
        ],
      },
    ],
  },
  aperitivo: {
    bpm: 132,
    volume: 1,
    lead: 'chipLead',
    accompaniment: CHIP_ACCOMPANIMENT,
    drums: { kick: 'x...x...', clap: '..x...x.', shaker: 'xxxxxxxx' },
    sections: [
      {
        chords: 'C A Dm G Em Am F G',
        melody: [
          'E5 - . G5 . E5 C5 .', 'C#5 - . E5 . A5 G5 .', 'F5 - . A5 . F5 D5 .', 'B4 - . D5 . G5 F5 .',
          'E5 . G5 . B5 - G5 E5', 'C6 - A5 . E5 - C5 .', 'A5 G5 F5 . C5 - F5 -', 'G5 . A5 . B5 - . .',
        ],
      },
      {
        chords: 'F G Em Am Dm G C G',
        melody: [
          'A5 - . C6 . A5 F5 .', 'G5 - . B5 . G5 D5 .', 'G5 - . B5 . G5 E5 .', 'A5 - E5 . C5 - . .',
          'F5 . A5 . D6 - A5 F5', 'D5 . G5 . B5 - G5 F5', 'E5 . G5 . C6 - G5 E5', 'D5 F5 G5 . B5 - . .',
        ],
      },
    ],
  },

  // ---- Gli altri mondi e il villaggio ----

  // Minore e lento, con un theremin che trema.
  spettrale: {
    bpm: 92,
    volume: 0.42,
    lead: 'theremin',
    accompaniment: [
      { instrument: 'organ', octave: 3, pattern: '1+3+5 - - - - - - -' },
      { instrument: 'bass', octave: 2, pattern: '1 . . 5 . . 1 .' },
    ],
    drums: { woodblock: '..x....x', kick: 'x.......' },
    echo: { steps: 3, amount: 0.3 },
    sections: [
      {
        chords: 'Am Am Dm Am F Dm E E',
        melody: [
          'A4 - - - E5 - - -', 'C5 - B4 - A4 - - .', 'D5 - - - F5 - - -', 'E5 - - D5 C5 - - .',
          'A4 - C5 - F5 - - -', 'F5 - E5 - D5 - - -', 'B4 - - - G#4 - - -', 'E5 - - - - - . .',
        ],
      },
      {
        chords: 'C G Dm Am Bb F E Am',
        melody: [
          'G5 - - - E5 - - -', 'D5 - - - B4 - - .', 'F5 - - - A5 - G5 F5', 'E5 - - - C5 - - .',
          'D5 - - - F5 - Bb5 -', 'A5 - - - F5 - C5 -', 'B4 - D5 - E5 - G#5 -', 'A5 - - - - - . .',
        ],
      },
    ],
  },
  // Basso pesante e tamburi da fucina.
  lava: {
    bpm: 126,
    volume: 1,
    lead: 'hornLead',
    accompaniment: [
      { instrument: 'heavyBass', octave: 1, pattern: '1 1 . 1 . 1 5 .' },
      { instrument: 'chipArpeggio', octave: 3, pattern: '1 . 5 . 1 . 5 .' },
    ],
    drums: { drum: 'x..x..x.', snare: '....x...', hat: 'x.x.x.x.' },
    sections: [
      {
        chords: 'Em Em F Em Am Em F B',
        melody: [
          'E4 . E4 G4 . E4 B4 .', 'E5 . D5 . B4 - . .', 'F4 . F4 A4 . F4 C5 .', 'B4 . G4 . E4 - . .',
          'A4 . A4 C5 . A4 E5 .', 'G5 . E5 . B4 - . .', 'C5 . A4 . F4 . A4 C5', 'B4 - D#5 - F#5 - . .',
        ],
      },
      {
        chords: 'C D Em Em C D B B',
        melody: [
          'G4 . C5 . E5 - D5 C5', 'D5 . F#5 . A5 - F#5 D5', 'E5 - - G5 B5 - - G5', 'E5 - D5 . B4 - . .',
          'C5 . E5 . G5 - E5 C5', 'A5 . F#5 . D5 - F#5 A5', 'B5 - A5 . F#5 - D#5 .', 'B4 - D#5 . F#5 - . .',
        ],
      },
    ],
  },
  // Flauto e arpa, arioso.
  nuvole: {
    bpm: 108,
    volume: 0.5,
    lead: 'flute',
    accompaniment: [
      { instrument: 'harp', octave: 4, pattern: '1 3 5 8 5 3 5 3' },
      { instrument: 'deepBass', octave: 2, pattern: '1 - - - 5 - - -' },
    ],
    drums: { bell: 'x.......', shaker: '..x...x.' },
    echo: { steps: 3, amount: 0.22 },
    sections: [
      {
        chords: 'F C Dm Bb F C Bb C',
        melody: [
          'C5 - F5 - A5 - C6 -', 'G5 - - E5 C5 - . .', 'F5 - A5 - D6 - C6 A5', 'Bb5 - - A5 F5 - . .',
          'A5 - G5 F5 C5 - F5 -', 'E5 - G5 - C6 - . .', 'D5 - F5 - Bb5 - A5 G5', 'G5 - - - E5 - . .',
        ],
      },
      {
        chords: 'Bb C Am Dm Gm C F C',
        melody: [
          'F5 - Bb5 - D6 - - C6', 'C6 - G5 - E5 - . .', 'E5 - A5 - C6 - A5 -', 'A5 - F5 - D5 - . .',
          'G5 - Bb5 - D6 - Bb5 G5', 'E5 - G5 - C6 - Bb5 G5', 'A5 - C6 - F5 - - -', 'G5 - E5 - C5 - . .',
        ],
      },
    ],
  },
  // Picconi a tempo ed eco di galleria.
  miniera: {
    bpm: 106,
    volume: 1,
    lead: 'hollowLead',
    accompaniment: [
      { instrument: 'bass', octave: 2, pattern: '1 . . 1 5 . 1 .' },
      { instrument: 'organ', octave: 3, pattern: '1+5 - - . . . . .' },
    ],
    drums: { pickaxe: '..x...x.', drum: 'x...x...', woodblock: '.....x.x' },
    echo: { steps: 3, amount: 0.38 },
    sections: [
      {
        chords: 'Dm Dm Gm Dm Bb C Dm A',
        melody: [
          'D4 . F4 . A4 - . A4', 'A4 G4 F4 . D4 - . .', 'G4 . Bb4 . D5 - . D5', 'A4 . F4 . D4 - . .',
          'F4 . Bb4 . D5 - C5 Bb4', 'G4 . C5 . E5 - . .', 'F5 . D5 . A4 - F4 .', 'E4 . A4 . C#5 - . .',
        ],
      },
      {
        chords: 'F C Gm Dm F C A Dm',
        melody: [
          'A4 . C5 . F5 - . E5', 'E5 . C5 . G4 - . .', 'D5 . Bb4 . G4 - Bb4 D5', 'F5 - E5 . D5 - . .',
          'C5 . F5 . A5 - G5 F5', 'G5 . E5 . C5 - . .', 'E5 . C#5 . A4 - C#5 E5', 'D5 - - . D4 - . .',
        ],
      },
    ],
  },
  // Carillon.
  arcobaleno: {
    bpm: 118,
    volume: 0.95,
    lead: 'musicBox',
    accompaniment: [
      { instrument: 'musicBoxHigh', octave: 5, pattern: '1 5 3 5 8 5 3 5' },
      { instrument: 'deepBass', octave: 2, pattern: '1 - - . 5 - - .' },
    ],
    drums: { bell: 'x...x...', shaker: '..x...x.' },
    echo: { steps: 2, amount: 0.16 },
    sections: [
      {
        chords: 'C G Am Em F C F G',
        melody: [
          'C6 . G5 . E5 . G5 .', 'D6 . B5 . G5 - . .', 'C6 . A5 . E5 . A5 .', 'B5 . G5 . E5 - . .',
          'A5 . C6 . F6 . C6 .', 'E6 . C6 . G5 - . .', 'F6 . E6 . C6 . A5 .', 'B5 . D6 . G5 - . .',
        ],
      },
      {
        chords: 'Am Em F G C Em F G',
        melody: [
          'E6 - C6 . A5 . C6 E6', 'B5 - G5 . E5 . G5 B5', 'A5 - C6 . F6 - E6 C6', 'D6 - B5 . G5 - . .',
          'E6 . G6 . E6 . C6 .', 'G5 . B5 . E6 . B5 .', 'F6 . C6 . A5 . C6 .', 'D6 . B5 . D6 G6 . .',
        ],
      },
    ],
  },
  // Funky, con gocce che cadono fuori tempo.
  tubi: {
    bpm: 112,
    volume: 1.3,
    lead: 'funkLead',
    accompaniment: [
      { instrument: 'funkBass', octave: 2, pattern: '1 . 1 7 . 5 7 8' },
      { instrument: 'lute', octave: 4, pattern: '. . 3+7 . . 3+7 . .' },
    ],
    drums: { kick: 'x..x..x.', snare: '..x...x.', hat: 'x.xxx.xx', drop: '...x...x' },
    sections: [
      {
        chords: 'Am D7 Am D7 F7 E7 Am E7',
        melody: [
          'A4 . C5 A4 . E5 . D5', 'D5 . C5 . A4 . F#4 .', 'A4 . C5 A4 . E5 G5 .', 'F#5 D5 . C5 A4 - . .',
          'F5 . Eb5 . C5 . A4 .', 'E5 . D5 . B4 . G#4 .', 'A4 . E5 . A5 . G5 E5', 'E5 - . D5 B4 - . .',
        ],
      },
      {
        chords: 'Dm G7 C F Dm E7 Am E7',
        melody: [
          'F5 . D5 F5 . A5 . F5', 'G5 . F5 . D5 . B4 .', 'E5 . C5 E5 . G5 . E5', 'A5 . F5 . C5 - . .',
          'D5 F5 A5 . D5 . F5 A5', 'G#5 . E5 . B4 . D5 E5', 'A5 . G5 E5 C5 . A4 .', 'B4 - . D5 E5 - . .',
        ],
      },
    ],
  },
  // Lento e ovattato: il filtro si apre e si chiude come le onde.
  abisso: {
    bpm: 80,
    volume: 0.38,
    lead: 'whaleLead',
    accompaniment: [
      { instrument: 'softPad', octave: 3, pattern: '1+3+5 - - - - - - -' },
      { instrument: 'harp', octave: 4, pattern: '1 . 5 . 8 . 5 .' },
      { instrument: 'deepBass', octave: 2, pattern: '1 - - - - - 5 -' },
    ],
    drums: { drop: '.....x..', kick: 'x.......' },
    filter: { frequency: 1100, wobble: { rate: 0.16, depth: 600 } },
    echo: { steps: 3, amount: 0.3 },
    sections: [
      {
        chords: 'Dm Bb F C Dm Bb Gm A',
        melody: [
          'D5 - - - A4 - - -', 'F5 - - - D5 - - -', 'C5 - - - F5 - A5 -', 'G5 - - - E5 - - .',
          'F5 - E5 - D5 - A4 -', 'Bb4 - - - D5 - F5 -', 'G5 - - - Bb5 - - -', 'A5 - - - E5 - . .',
        ],
      },
      {
        chords: 'Bb C Am Dm Bb F Gm A',
        melody: [
          'D5 - - - F5 - - -', 'E5 - - - G5 - - -', 'C5 - E5 - A5 - - -', 'F5 - - - D5 - - .',
          'Bb5 - A5 - F5 - - -', 'A5 - G5 - F5 - C5 -', 'D5 - - - G5 - Bb5 -', 'A5 - - - C#5 - . .',
        ],
      },
    ],
  },
  // Scala frigia dominante: Mi Fa Sol# La Si Do Re.
  deserto: {
    bpm: 104,
    volume: 1,
    lead: 'reed',
    accompaniment: [
      { instrument: 'lute', octave: 3, pattern: '1 . 5 1 . 5 8 5' },
      { instrument: 'bass', octave: 2, pattern: '1 - - 1 . . 5 .' },
    ],
    drums: { bongoLow: 'x..x....', bongo: '..x..xxx', shaker: 'x.x.x.x.' },
    echo: { steps: 2, amount: 0.12 },
    sections: [
      {
        chords: 'E F E F E Dm F E',
        melody: [
          'E5 - F5 E5 G#5 - F5 E5', 'F5 - A5 . C5 - . .', 'B4 - C5 B4 G#4 - B4 -', 'A4 . C5 . F5 - E5 .',
          'E5 F5 G#5 . B5 - A5 G#5', 'A5 - F5 . D5 - . .', 'C5 . A4 . F4 - A4 C5', 'B4 - G#4 - E4 - . .',
        ],
      },
      {
        chords: 'Am E F E Am Dm F E',
        melody: [
          'A5 - G#5 A5 C6 - B5 A5', 'B5 - G#5 . E5 - . .', 'A5 . F5 . C5 - F5 A5', 'G#5 - F5 . E5 - . .',
          'A4 . C5 . E5 - F5 E5', 'D5 . F5 . A5 - G#5 F5', 'C6 B5 A5 . F5 - A5 -', 'G#5 - F5 G#5 E5 - . .',
        ],
      },
    ],
  },
  // Valzerino pizzicato: tre quarti, quindi sei ottavi per battuta.
  dolciumi: {
    bpm: 144,
    volume: 1.3,
    stepsPerBar: 6,
    lead: 'pizzicato',
    accompaniment: [
      { instrument: 'bass', octave: 2, pattern: '1 - . . . .' },
      { instrument: 'lute', octave: 4, pattern: '. . 3+5 . 3+5 .' },
      { instrument: 'musicBoxHigh', octave: 5, pattern: '1 . . . 5 .' },
    ],
    drums: { woodblock: '..x.x.', bell: 'x.....' },
    sections: [
      {
        chords: 'G G D7 G C G Am D7',
        melody: [
          'D5 - G5 . B5 .', 'B5 . A5 . G5 .', 'A5 - F#5 . D5 .', 'G5 - - . D5 .',
          'E5 - G5 . C6 .', 'B5 . G5 . D5 .', 'C5 - E5 . A5 .', 'F#5 - - . D5 .',
        ],
      },
      {
        chords: 'Em Bm C G Am Em D D7',
        melody: [
          'E5 . G5 . B5 .', 'D6 - B5 . F#5 .', 'C6 . B5 . G5 .', 'D5 - G5 . B5 .',
          'A5 . E5 . C5 .', 'B4 - E5 . G5 .', 'F#5 . A5 . D6 .', 'C6 - A5 . F#5 .',
        ],
      },
      {
        chords: 'G D7 Em C G D7 G D7',
        melody: [
          'G5 . B5 . D6 .', 'C6 . A5 . F#5 .', 'G5 . E5 . B4 .', 'C5 . E5 . G5 .',
          'B5 - D6 . G5 .', 'A5 - F#5 . A5 .', 'G5 - - . B4 .', 'D5 . E5 . F#5 .',
        ],
      },
    ],
  },
  // Tappeto sospeso, arpeggi ed eco lunga.
  spazio: {
    bpm: 100,
    volume: 0.55,
    lead: 'spaceLead',
    accompaniment: [
      { instrument: 'softPad', octave: 3, pattern: '1+3+5 - - - - - - -' },
      { instrument: 'chipArpeggio', octave: 4, pattern: '1 5 8 5 3 5 8 5' },
      { instrument: 'deepBass', octave: 2, pattern: '1 - - - - - - -' },
    ],
    drums: { hat: '...x...x', bell: '....x...' },
    echo: { steps: 3, amount: 0.42 },
    sections: [
      {
        chords: 'Em C G D Em C Am B',
        melody: [
          'E5 - - - B5 - - -', 'G5 - - - E5 - . .', 'D5 - - - G5 - B5 -', 'A5 - - - F#5 - . .',
          'E5 - G5 - B5 - - -', 'C6 - - - G5 - . .', 'A5 - - - E5 - C5 -', 'B4 - - - D#5 - . .',
        ],
      },
      {
        chords: 'C D Bm Em C D G B',
        melody: [
          'C6 - - - G5 - - -', 'A5 - - - D5 - F#5 -', 'D6 - - - B5 - - -', 'G5 - - - E5 - . .',
          'E5 - - - C6 - - B5', 'A5 - - - F#5 - D5 -', 'B5 - - - G5 - D5 -', 'F#5 - - - D#5 - . .',
        ],
      },
    ],
  },
  // Marcetta a molla: pianoforte giocattolo, tuba e rullante.
  giocattoli: {
    bpm: 132,
    volume: 1,
    lead: 'toyPiano',
    accompaniment: [
      { instrument: 'tuba', octave: 2, pattern: '1 . . . 5 . . .' },
      { instrument: 'clockwork', octave: 4, pattern: '. . 3+5 . . . 3+5 .' },
      { instrument: 'musicBoxHigh', octave: 5, pattern: '. 1 . 5 . 3 . 5' },
    ],
    drums: { woodblock: 'x.x.x.x.', snare: '..x...xx', kick: 'x...x...' },
    sections: [
      {
        chords: 'C C G G7 C F G7 C',
        melody: [
          'C5 . E5 . G5 . E5 .', 'C5 E5 G5 E5 C5 - . .', 'B4 . D5 . G5 . D5 .', 'F5 E5 D5 C5 B4 - . .',
          'C5 . E5 . G5 . C6 .', 'A5 . F5 . C5 . F5 A5', 'G5 . F5 . D5 . B4 .', 'C5 - G4 - C5 - . .',
        ],
      },
      {
        chords: 'F C G C Am Em F G7',
        melody: [
          'F5 . A5 . C6 . A5 .', 'G5 . E5 . C5 . E5 .', 'D5 . G5 . B5 . G5 .', 'C6 - G5 - E5 - . .',
          'E5 . A5 . C6 . A5 .', 'B5 . G5 . E5 . G5 .', 'A5 G5 F5 A5 C6 - A5 -', 'B5 . G5 . F5 . D5 .',
        ],
      },
    ],
  },
  // Cinque quarti precisi, con il ticchettio su ogni movimento.
  orologi: {
    bpm: 126,
    volume: 1,
    stepsPerBar: 10,
    lead: 'hollowLead',
    accompaniment: [
      { instrument: 'clockwork', octave: 4, pattern: '1 5 8 5 3 5 1 5 3 5' },
      { instrument: 'bass', octave: 2, pattern: '1 - - . 5 . 1 - . .' },
    ],
    drums: { tick: 'x...x...x.', tock: '..x...x...', bell: 'x.........' },
    echo: { steps: 2, amount: 0.14 },
    sections: [
      {
        chords: 'Am F G Em Am F Dm E',
        melody: [
          'A4 - C5 - E5 - C5 - E5 -', 'F5 - - - C5 - A4 - C5 -', 'B4 - D5 - G5 - D5 - B4 -', 'E5 - - - - - B4 - . .',
          'A4 - C5 - E5 - A5 - G5 -', 'A5 - - - F5 - C5 - F5 -', 'D5 - F5 - A5 - F5 - D5 -', 'E5 - - - G#4 - B4 - . .',
        ],
      },
      {
        chords: 'C G F E Am Dm F E',
        melody: [
          'G5 - - - E5 - C5 - E5 -', 'D5 - - - B4 - G4 - B4 -', 'A4 - C5 - F5 - A5 - F5 -', 'G#5 - - - E5 - B4 - . .',
          'C6 - - - A5 - E5 - A5 -', 'F5 - - - D5 - A4 - D5 -', 'C5 - F5 - A5 - C6 - A5 -', 'B5 - - - G#5 - E5 - . .',
        ],
      },
    ],
  },
  // Marcia da circo storta: note fuori scala e tuba sbilenca.
  circo: {
    bpm: 134,
    volume: 1,
    lead: 'accordionLead',
    accompaniment: [
      { instrument: 'tuba', octave: 2, pattern: '1 . . . 5 . . 3' },
      { instrument: 'accordion', octave: 4, pattern: '. . 1+3+5 . . . 1+3+5 .' },
    ],
    drums: { kick: 'x...x...', snare: '..x..xx.', cymbal: 'x.......' },
    sections: [
      {
        chords: 'Dm A7 Dm Dm Gm Dm A7 Dm',
        melody: [
          'D5 C#5 D5 . F5 . D5 .', 'E5 D#5 E5 . G5 . C#5 .', 'D5 C#5 D5 . A5 . F5 .', 'D5 - A4 - D5 - . .',
          'G5 F#5 G5 . Bb5 . G5 .', 'F5 E5 F5 . A5 . D5 .', 'C#5 D5 E5 F5 G5 . E5 .', 'D5 . A4 . D5 - . .',
        ],
      },
      {
        chords: 'F C7 F Bb Gm Dm E7 A7',
        melody: [
          'C6 . A5 . F5 . A5 .', 'Bb5 . G5 . E5 . C5 .', 'A5 G#5 A5 . C6 . F5 .', 'D5 . F5 . Bb5 - . .',
          'D6 . Bb5 . G5 . Bb5 .', 'A5 . F5 . D5 . F5 .', 'E5 D#5 E5 . G#5 . B5 .', 'C#6 . A5 . G5 . E5 .',
        ],
      },
    ],
  },
  // Barocco sussurrato: due clavicembali e nessuno che alza la voce.
  biblioteca: {
    bpm: 88,
    volume: 0.8,
    lead: 'harpsichord',
    accompaniment: [
      { instrument: 'softHarpsichord', octave: 3, pattern: '1 5 8 5 3 5 8 5' },
      { instrument: 'deepBass', octave: 2, pattern: '1 - - - 5 - - -' },
    ],
    drums: { shaker: '....x...' },
    filter: { frequency: 2600 },
    echo: { steps: 2, amount: 0.2 },
    sections: [
      {
        chords: 'Em B Em D G D7 Am B',
        melody: [
          'E5 - G5 F#5 E5 - B4 -', 'D#5 - F#5 E5 D#5 - B4 -', 'E5 F#5 G5 A5 B5 - G5 -', 'A5 - F#5 - D5 - . .',
          'B5 A5 G5 F#5 G5 - D5 -', 'C6 B5 A5 G5 F#5 - D5 -', 'C5 - E5 D5 C5 - A4 -', 'B4 - D#5 - F#5 - . .',
        ],
      },
      {
        chords: 'G D Em Bm C Am B Em',
        melody: [
          'G5 - B5 A5 G5 - D5 -', 'F#5 - A5 G5 F#5 - D5 -', 'G5 - E5 - B4 - E5 -', 'D5 - F#5 - B5 - . .',
          'C6 - B5 A5 G5 - E5 -', 'A5 - G5 F#5 E5 - C5 -', 'D#5 - F#5 A5 B5 - A5 F#5', 'E5 - - - E4 - . .',
        ],
      },
    ],
  },
  // Accogliente: chitarra arpeggiata e fisarmonica.
  villaggio: {
    bpm: 98,
    volume: 0.8,
    lead: 'accordionLead',
    accompaniment: [
      { instrument: 'guitar', octave: 3, pattern: '1 5 8 5 3 5 8 5' },
      { instrument: 'deepBass', octave: 2, pattern: '1 - - . 5 - - .' },
    ],
    drums: { shaker: '..x...x.', bongoLow: 'x.......' },
    sections: [
      {
        chords: 'G C G D Em C D7 G',
        melody: [
          'B4 - D5 - G5 - D5 -', 'E5 - G5 - C6 - G5 -', 'B5 - A5 G5 D5 - . .', 'A5 - F#5 - D5 - . .',
          'G5 - E5 - B4 - E5 G5', 'E5 - D5 C5 G4 - C5 -', 'D5 - F#5 - A5 - C6 -', 'B5 - - - G5 - . .',
        ],
      },
      {
        chords: 'C G Am D Em Bm C D7',
        melody: [
          'C6 - B5 A5 G5 - E5 -', 'D5 - G5 - B5 - . .', 'A5 - G5 - E5 - C5 -', 'F#5 - - - D5 - . .',
          'E5 - G5 - B5 - G5 -', 'F#5 - D5 - B4 - . .', 'C5 - E5 - G5 - A5 G5', 'F#5 - A5 - C6 - . .',
        ],
      },
    ],
  },
  // Synthwave: cassa in quattro e basso a ottavi.
  ciber: {
    bpm: 122,
    volume: 0.9,
    lead: 'synthLead',
    accompaniment: [
      { instrument: 'synthBass', octave: 2, pattern: '1 1 8 1 1 1 8 5' },
      { instrument: 'pad', octave: 4, pattern: '1+3+5 - - - - - - -' },
    ],
    drums: { kick: 'x.x.x.x.', snare: '..x...x.', hat: '.x.x.x.x' },
    echo: { steps: 3, amount: 0.24 },
    sections: [
      {
        chords: 'Cm Ab Eb Bb Cm Ab Fm G',
        melody: [
          'C5 . . C5 Eb5 - G5 -', 'Ab5 - G5 - Eb5 - C5 -', 'Bb4 . . Eb5 G5 - Bb5 -', 'F5 - - - D5 - . .',
          'G5 . . G5 Eb5 - C5 -', 'C5 - Eb5 - Ab5 - C6 -', 'Ab5 - - G5 F5 - C5 -', 'D5 - - - B4 - . .',
        ],
      },
      {
        chords: 'Ab Bb Gm Cm Ab Bb G G',
        melody: [
          'C6 - - - Ab5 - - Eb5', 'D5 - F5 - Bb5 - - -', 'Bb5 - - - G5 - D5 -', 'Eb5 - - - C5 - . .',
          'Eb5 . Ab5 . C6 - Bb5 Ab5', 'F5 . Bb5 . D6 - - -', 'D6 - - B5 G5 - - -', 'B5 - D6 - G5 - . .',
        ],
      },
    ],
  },

  // ---- Boss ----

  boss: {
    bpm: 152,
    volume: 1,
    lead: 'hornLead',
    accompaniment: [
      { instrument: 'heavyBass', octave: 2, pattern: '1 1 5 1 1 1 5 8' },
      { instrument: 'chipArpeggio', octave: 4, pattern: '1 3 5 3 1 3 5 3' },
    ],
    drums: { kick: 'x.x.x.x.', snare: '..x...xx', hat: 'xxxxxxxx' },
    sections: [
      {
        chords: 'Am Am F F Dm Dm E E',
        melody: [
          'A4 . A4 C5 A4 . E5 .', 'A4 . A4 C5 E5 . D5 C5', 'F4 . F4 A4 C5 . F5 .', 'A5 . G5 . F5 . C5 .',
          'D5 . D5 F5 A5 . F5 .', 'D5 . F5 . A5 - G5 F5', 'E5 . E5 G#5 B5 . G#5 .', 'E5 - D5 - B4 - G#4 -',
        ],
      },
      {
        chords: 'F G Am Am F G E E',
        melody: [
          'C6 - A5 . F5 - A5 -', 'B5 - G5 . D5 - G5 -', 'A5 . E5 . C5 . E5 .', 'A5 - - . E5 - . .',
          'F5 . A5 . C6 - A5 F5', 'G5 . B5 . D6 - B5 G5', 'E5 . G#5 . B5 . G#5 .', 'B5 - G#5 - E5 - . .',
        ],
      },
    ],
  },
  'boss-finale': {
    bpm: 160,
    volume: 1,
    lead: 'synthLead',
    accompaniment: [
      { instrument: 'heavyBass', octave: 1, pattern: '1 1 8 1 1 8 1 5' },
      { instrument: 'pad', octave: 4, pattern: '1+3+5 - - - - - - -' },
      { instrument: 'chipArpeggio', octave: 5, pattern: '1 5 3 5 8 5 3 5' },
    ],
    drums: { kick: 'x.xxx.x.', snare: '..x...x.', drum: '......xx', hat: 'xxxxxxxx' },
    echo: { steps: 3, amount: 0.15 },
    sections: [
      {
        chords: 'Dm Bb C A Dm Bb Gm A',
        melody: [
          'D5 . D5 E5 F5 . A5 .', 'Bb5 - A5 . F5 . D5 .', 'G5 . E5 . C5 . E5 G5', 'A5 - G5 . E5 . C#5 .',
          'D5 . F5 . A5 . D6 .', 'D6 - C6 . Bb5 . F5 .', 'G5 . Bb5 . D6 - Bb5 G5', 'A5 - - - C#5 - E5 -',
        ],
      },
      {
        chords: 'F C Gm Dm Bb F A7 A',
        melody: [
          'A5 - - F5 C6 - A5 -', 'G5 - - E5 C5 - . .', 'Bb5 - - G5 D6 - Bb5 -', 'A5 - - F5 D5 - . .',
          'F5 . Bb5 . D6 . Bb5 .', 'C6 . A5 . F5 . C5 .', 'G5 - E5 . C#5 . E5 .', 'A5 . C#6 . E6 - . .',
        ],
      },
    ],
  },
};
