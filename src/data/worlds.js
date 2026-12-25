// I sedici mondi: nome, numero di livelli (boss escluso), nemici, boss e personaggio che affida la missione secondaria.
//
// `enemies` associa i caratteri della mappa ai nemici del mondo. Il comportamento dipende dal
// carattere: r cammina, b vola, j salta, s spara, q è corazzato (lo sconfiggono solo i fiori).
// Il tipo di nemico, l'id del boss (boss-<id>) e del personaggio (npc-<id>) sono nomi di sprite.

export const WORLDS = [
  {
    number: 1, id: 'universita', name: 'Università', theme: 'campus', levelCount: 3,
    enemies: { r: 'hedgehog', b: 'bat', j: 'backpack' },
    boss: { id: 'gufo', name: 'Professor Gufo', pattern: 'flyer', hits: 4 },
    npc: { id: 'pina', name: 'Pina la bidella' },
  },
  {
    number: 2, id: 'spettrale', name: 'Mondo spettrale', theme: 'spettrale', levelCount: 3,
    enemies: { r: 'skeleton', b: 'ghost', s: 'pumpkin' },
    boss: { id: 'conte', name: 'Conte Fuoricorso', pattern: 'teleporter', hits: 4 },
    npc: { id: 'ettore', name: 'Ettore lo spettro' },
  },
  {
    number: 3, id: 'lava', name: 'Terre di lava', theme: 'lava', levelCount: 3,
    enemies: { r: 'magmaSlug', b: 'fireBird', j: 'lavaBlob' },
    boss: { id: 'drago', name: 'Drago Burocrate', pattern: 'thrower', hits: 5 },
    npc: { id: 'brace', name: 'Brace il fabbro' },
  },
  {
    number: 4, id: 'nuvole', name: 'Regno delle nuvole', theme: 'nuvole', levelCount: 4,
    enemies: { r: 'sheep', b: 'seagull', j: 'cloudling' },
    boss: { id: 'temporale', name: 'Re Temporale', pattern: 'flyer', hits: 5 },
    npc: { id: 'celeste', name: 'Celeste l’aviatrice' },
  },
  {
    number: 5, id: 'miniere', name: 'Miniere profonde', theme: 'miniera', levelCount: 4,
    enemies: { r: 'mole', b: 'caveBat', s: 'dynamiter', q: 'armadillo' },
    boss: { id: 'talpa', name: 'Talpa Meccanica', pattern: 'charger', hits: 6 },
    npc: { id: 'gino', name: 'Gino il minatore' },
  },
  {
    number: 6, id: 'arcobaleni', name: 'Valle degli arcobaleni', theme: 'arcobaleno', levelCount: 3,
    enemies: { r: 'snail', b: 'butterfly', j: 'frog' },
    boss: { id: 'unicorno', name: 'Unicorno Dispettoso', pattern: 'charger', hits: 6 },
    npc: { id: 'iride', name: 'Iride la pittrice' },
  },
  {
    number: 7, id: 'tubi', name: 'Labirinto dei tubi', theme: 'tubi', levelCount: 4,
    enemies: { r: 'rat', b: 'mosquito', j: 'slime', s: 'valve' },
    boss: { id: 'polpo', name: 'Polpo Idraulico', pattern: 'thrower', hits: 6 },
    npc: { id: 'tubo', name: 'Tobia l’idraulico' },
  },
  {
    number: 8, id: 'abisso', name: 'Abisso marino', theme: 'abisso', levelCount: 4,
    enemies: { r: 'crab', b: 'jellyfish', s: 'urchin', q: 'hermitCrab' },
    boss: { id: 'balena', name: 'Balena Bibliotecaria', pattern: 'charger', hits: 6 },
    npc: { id: 'marina', name: 'Marina la palombara' },
  },
  {
    number: 9, id: 'deserto', name: 'Deserto dei faraoni', theme: 'deserto', levelCount: 3,
    enemies: { r: 'scorpion', b: 'vulture', j: 'mummy', q: 'scarab' },
    boss: { id: 'faraone', name: 'Faraone Fuori Sede', pattern: 'teleporter', hits: 6 },
    npc: { id: 'amina', name: 'Amina l’archeologa' },
  },
  {
    number: 10, id: 'dolciumi', name: 'Paese dei dolciumi', theme: 'dolciumi', levelCount: 4,
    enemies: { r: 'cupcake', b: 'candyBee', j: 'pudding', s: 'gumballer' },
    boss: { id: 'torta', name: 'Torta Imperiale', pattern: 'jumper', hits: 7 },
    npc: { id: 'zoe', name: 'Zoe la pasticciera' },
  },
  {
    number: 11, id: 'spazio', name: 'Stazione spaziale', theme: 'spazio', levelCount: 4,
    enemies: { r: 'alien', b: 'saucer', j: 'moonBlob', s: 'laserEye' },
    boss: { id: 'cometa', name: 'Capitan Cometa', pattern: 'flyer', hits: 7 },
    npc: { id: 'stella', name: 'Stella l’astronauta' },
  },
  {
    number: 12, id: 'giocattoli', name: 'Fabbrica dei giocattoli', theme: 'giocattoli', levelCount: 4,
    enemies: { r: 'windupSoldier', b: 'toyPlane', j: 'jackInBox', q: 'toyTank' },
    boss: { id: 'orsacchiotto', name: 'Generale Orsacchiotto', pattern: 'jumper', hits: 7 },
    npc: { id: 'lina', name: 'Lina la giocattolaia' },
  },
  {
    number: 13, id: 'orologi', name: 'Città degli orologi', theme: 'orologi', levelCount: 4,
    enemies: { r: 'clockMouse', b: 'pocketWatch', s: 'cuckoo', q: 'gearBeetle' },
    boss: { id: 'ritardo', name: 'Barone Ritardo', pattern: 'teleporter', hits: 8 },
    npc: { id: 'oreste', name: 'Oreste l’orologiaio' },
  },
  {
    number: 14, id: 'circo', name: 'Circo dei sogni', theme: 'circo', levelCount: 3,
    enemies: { r: 'ballSeal', b: 'balloonMonkey', j: 'acrobat', s: 'juggler' },
    boss: { id: 'baffone', name: 'Direttor Baffone', pattern: 'thrower', hits: 8 },
    npc: { id: 'nina', name: 'Nina l’equilibrista' },
  },
  {
    number: 15, id: 'biblioteca', name: 'Biblioteca infinita', theme: 'biblioteca', levelCount: 4,
    enemies: { r: 'bookworm', b: 'flyingBook', s: 'inkwell', q: 'dictionary' },
    boss: { id: 'silenzio', name: 'Bibliotecario Silenzio', pattern: 'thrower', hits: 8 },
    npc: { id: 'ada', name: 'Ada la scrittrice' },
  },
  {
    number: 16, id: 'ciber', name: 'Ciber-ateneo', theme: 'ciber', levelCount: 5,
    enemies: { r: 'robot', b: 'drone', s: 'turret', q: 'spikeBot' },
    boss: { id: 'relatore', name: 'Relatore 3000', pattern: 'teleporter', hits: 10 },
    npc: { id: 'bit', name: 'Bit l’androide' },
  },
];

export function worldByNumber(number) {
  return WORLDS[number - 1];
}
