import { WORLDS } from '../../src/data/worlds.js';

const EXTRA_THEMES = ['tramonto', 'neve', 'notte', 'giungla', 'aperitivo', 'villaggio'];

export const THEMES = [...WORLDS.map((world) => world.theme), ...EXTRA_THEMES];
