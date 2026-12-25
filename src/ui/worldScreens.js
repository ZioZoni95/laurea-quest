// Mappa dei mondi e schermata delle missioni.

import { isBonusUnlocked } from '../core/progress.js';
import { FLOWERS } from '../data/constants.js';
import { BONUS_LEVELS, LEVELS, levelLabel } from '../data/levels.js';
import { QUESTS, pieceForLevel } from '../data/quests.js';
import { WORLDS, worldByNumber } from '../data/worlds.js';
import { button, element, spriteImage } from './dom.js';
import { buttonRow, heading } from './layout.js';
import { countQuestsAt, npcOfQuest, questPieces, questStage } from './questInfo.js';
import { markedQuestObject, pieceIcon, questObject } from './questObject.js';

// ---- Mappa ----

function levelsOfWorld(world) {
  return LEVELS.filter((level) => level.world === world.number);
}

function isReached(level, progress) {
  return LEVELS.indexOf(level) <= progress.highestLevelIndex;
}

function pieceDots(world, progress) {
  const dots = levelsOfWorld(world)
    .map((level) => pieceForLevel(world.number, level.stage))
    .filter((piece) => piece !== null)
    .map((piece) => element('span', { className: progress.pieces.has(piece.id) ? 'dot is-taken' : 'dot' }));
  return element('span', { className: 'dots', 'aria-hidden': 'true' }, dots);
}

function worldTile(world, { progress, onSelect }, sprites) {
  const levels = levelsOfWorld(world);
  const isLocked = !isReached(levels[0], progress);
  const isBossDefeated = progress.completedLevels.has(levels.at(-1).id);
  const tile = element('button', { type: 'button', className: 'world-tile', onClick: () => onSelect(world) }, [
    element('span', { className: 'world-number', text: world.number }),
    element('span', { className: 'world-state', text: (isLocked && '🔒') || (isBossDefeated && '★') || '' }),
    element('span', { className: 'world-name', text: world.name }),
    pieceDots(world, progress),
  ]);
  tile.disabled = isLocked;
  const background = sprites[`bg-${world.theme}`];
  if (background) tile.style.backgroundImage = `url("${background.src}")`;
  return tile;
}

function stageState(level, { progress, currentLevel }) {
  if (level === currentLevel) return 'Sei qui';
  if (progress.completedLevels.has(level.id)) return 'Superato';
  return isReached(level, progress) ? 'Da superare' : 'Chiuso';
}

function stageButton(level, props, sprites) {
  const piece = pieceForLevel(level.world, level.stage);
  const node = element('button', {
    type: 'button',
    className: level === props.currentLevel ? 'button stage is-current' : 'button stage',
    onClick: () => props.onChooseLevel(level),
  }, [
    element('span', { className: 'stage-label', text: levelLabel(level) }),
    element('span', { className: 'stage-state', text: stageState(level, props) }),
    piece && pieceIcon(sprites, piece.id, props.progress.pieces.has(piece.id)),
    level.stage === 'boss' && spriteImage(sprites, `boss-${worldByNumber(level.world).boss.id}-idle`, 'stage-boss'),
  ]);
  node.setAttribute('title', level.name);
  node.disabled = !isReached(level, props.progress);
  return node;
}

function bonusButton({ progress, onChooseLevel }) {
  const [bonusLevel] = BONUS_LEVELS;
  const isOpen = isBonusUnlocked(progress);
  const node = button(
    isOpen ? `Bonus: ${bonusLevel.name}` : `🔒 Bonus: consegna le ${QUESTS.length} missioni`,
    () => onChooseLevel(bonusLevel),
    isOpen ? 'button-gold' : '',
  );
  node.disabled = !isOpen;
  return node;
}

/** Due righe, qualunque sia il numero dei mondi. */
function worldGrid(tiles) {
  const grid = element('div', { className: 'worlds' }, tiles);
  grid.style.setProperty('--columns', Math.ceil(tiles.length / 2));
  return grid;
}

/** `currentLevel` è la tappa della partita in corso, o null. */
export function mapScreen(props, sprites) {
  const { progress, currentLevel, onVillage, onBack } = props;
  const lastReachedLevel = LEVELS[Math.min(progress.highestLevelIndex, LEVELS.length - 1)];
  const detail = element('div', { className: 'world-detail' });
  const tiles = new Map(WORLDS.map((world) => [world, worldTile(world, { progress, onSelect: selectWorld }, sprites)]));

  function showWorld(world) {
    for (const [other, tile] of tiles) tile.classList.toggle('is-selected', other === world);
    detail.replaceChildren(
      element('h2', { className: 'world-title', text: `Mondo ${world.number} – ${world.name}` }),
      element('div', { className: 'stages' }, levelsOfWorld(world).map((level) => stageButton(level, props, sprites))),
    );
  }

  /** Il fuoco scende sulle tappe: con il controller basta confermare due volte per giocare. */
  function selectWorld(world) {
    showWorld(world);
    const current = detail.querySelector('.stage.is-current') ?? detail.querySelector('.stage');
    current.focus();
  }

  const initialLevel = currentLevel ?? lastReachedLevel;
  const initialWorld = worldByNumber(initialLevel.world);
  showWorld(initialWorld);
  const initialButton = detail.querySelector('.stage.is-current') ?? tiles.get(initialWorld);
  initialButton.setAttribute('data-autofocus', '');
  return {
    onBack,
    element: element('div', { className: 'panel panel-wide map' }, [
      heading('Mappa dei mondi'),
      worldGrid([...tiles.values()]),
      detail,
      element('p', { className: 'hint', text: 'Le tappe già raggiunte si rigiocano quando vuoi: valgono pezzi e obiettivi, non i punti.' }),
      buttonRow(button('Indietro', onBack), button('Villaggio', onVillage), bonusButton(props)),
    ]),
  };
}

// ---- Missioni ----

function pieceRow({ name, place, isTaken }) {
  return element('li', { className: isTaken ? 'quest-piece is-taken' : 'quest-piece' }, [
    element('span', { text: isTaken ? `✔ ${name}` : name }),
    element('span', {
      className: 'quest-piece-place',
      text: isTaken ? 'Trovato' : `${place.world.name}, livello ${place.label}`,
    }),
  ]);
}

function hasMet(quest, progress) {
  return progress.metNpcs.has(quest.npcId);
}

function questMessage(quest, progress) {
  switch (questStage(quest, progress)) {
    case 'delivered': return `Consegnata! Hai ${FLOWERS.perCompletedQuest} fiori in più all’inizio di ogni viaggio.`;
    case 'ready': return 'Hai tutti i pezzi: portali al villaggio!';
    default:
      // Chi non si è ancora incontrato resta un'ombra, ma i pezzi già trovati si vedono lo stesso.
      return hasMet(quest, progress)
        ? `“${quest.request}”`
        : `Qualcuno, nel mondo ${quest.world}, ha perso qualcosa. Vallo a trovare!`;
  }
}

function questDetail(quest, progress, sprites) {
  const npc = npcOfQuest(quest);
  const isKnown = hasMet(quest, progress);
  return [
    element('div', { className: 'quest-heading' }, [
      spriteImage(sprites, `npc-${npc.id}`, isKnown ? 'quest-npc' : 'quest-npc is-unknown'),
      element('div', {}, [
        element('h2', { className: 'world-title', text: isKnown ? npc.name : 'Personaggio misterioso' }),
        element('p', { text: questMessage(quest, progress) }),
      ]),
    ]),
    element('div', { className: 'quest-body' }, [
      questObject(sprites, quest, progress.pieces),
      element('div', { className: 'quest-pieces' }, [
        element('strong', { text: isKnown ? quest.name : 'Oggetto misterioso' }),
        element('ul', {}, questPieces(quest, progress.pieces).map((piece) =>
          pieceRow(isKnown || piece.isTaken ? piece : { ...piece, name: 'Pezzo misterioso' }))),
      ]),
    ]),
  ];
}

const STAGE_TEXTS = { ready: 'Da consegnare', delivered: 'Fatta' };

export function questsScreen({ progress, onVillage, onBack }, sprites) {
  const detail = element('div', { className: 'quest-detail', role: 'status' });
  const tiles = QUESTS.map((quest) => {
    const stage = questStage(quest, progress);
    const pieces = questPieces(quest, progress.pieces);
    const countText = `${pieces.filter(({ isTaken }) => isTaken).length}/${pieces.length}`;
    const tile = element('button', {
      type: 'button',
      className: `quest-tile is-${stage}`,
      'aria-label': `${hasMet(quest, progress) ? quest.name : 'Missione misteriosa'}, ${STAGE_TEXTS[stage] ?? `pezzi ${countText}`}`,
    }, [
      markedQuestObject(sprites, quest, progress),
      element('span', { className: 'quest-tile-count', text: STAGE_TEXTS[stage] ?? countText }),
    ]);
    // Basta il fuoco, che col mouse segue il puntatore; il tocco su Safari non lo sposta e serve il clic.
    for (const type of ['focus', 'click']) tile.addEventListener(type, () => select(quest, tile));
    return tile;
  });

  function select(quest, tile) {
    for (const other of tiles) other.classList.toggle('is-selected', other === tile);
    detail.replaceChildren(...questDetail(quest, progress, sprites));
  }

  const stages = QUESTS.map((quest) => questStage(quest, progress));
  const firstReady = stages.indexOf('ready');
  const firstOpen = QUESTS.findIndex((quest, index) => stages[index] === 'open' && hasMet(quest, progress));
  const initial = [firstReady, firstOpen].find((index) => index !== -1) ?? 0;
  tiles[initial].setAttribute('data-autofocus', '');
  select(QUESTS[initial], tiles[initial]);
  return {
    onBack,
    element: element('div', { className: 'panel panel-wide' }, [
      heading(`Missioni ${countQuestsAt('delivered', progress)} / ${QUESTS.length}`),
      element('div', { className: 'quests' }, [element('div', { className: 'quest-tiles' }, tiles), detail]),
      buttonRow(button('Indietro', onBack), button('Villaggio', onVillage)),
    ]),
  };
}
