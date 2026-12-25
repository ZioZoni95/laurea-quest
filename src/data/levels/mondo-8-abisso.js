// Mondo 8: caratteri e regole in docs/05-guida-livelli.md.

export default [
  {
    id: 'boss-balena',
    name: 'La sala lettura della Balena',
    world: 8,
    stage: 'boss',
    theme: 'abisso',
    difficulty: 2,
    objective: 'Nuota sopra la balena quando carica e lasciati cadere sulla sua testa.',
    doubleJump: true,
    water: true,
    rows: [
      '..........................',
      '..........................',
      '..........................',
      '..........................',
      '....f...........f.........',
      '...===....h....===........',
      '.........===..............',
      '..........................',
      '..P..............B......T.',
      '##########################',
      '##########################',
    ],
  },
];
