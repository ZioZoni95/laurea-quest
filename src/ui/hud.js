// Barra di gioco (tappa, pezzo, vite, monete, fiori, punti), barra del boss, fumetti e avvisi.

import { levelLabel } from '../data/levels.js';
import { pieceForLevel } from '../data/quests.js';
import { WORLDS } from '../data/worlds.js';
import { createDialogue } from './dialogue.js';
import { element, formatScore, spriteImage } from './dom.js';
import { createNoticeQueue } from './noticeQueue.js';
import { createPowerIndicators } from './powerIndicators.js';
import { pieceIcon } from './questObject.js';
import { createTrialClock } from './trialClock.js';

function counter(sprites, spriteName, label) {
  const value = element('span');
  const node = element('div', { className: 'hud-counter', 'aria-label': label }, [
    spriteImage(sprites, spriteName), value,
  ]);
  return { node, value };
}

function twoDigits(number) {
  return `× ${String(number).padStart(2, '0')}`;
}

function bossName(bossId) {
  return WORLDS.find((world) => world.boss.id === bossId)?.boss.name ?? 'Boss';
}

/** `onTrialJump(seconds)`: nella prova a tempo è arrivata una penalità o un premio. */
export function createHud(root, sprites, { onTrialJump }) {
  const levelTitle = element('div', { className: 'hud-level' });
  const piece = element('div', { className: 'hud-piece' });
  const shield = element('div', { className: 'badge badge-blue', text: 'Scudo attivo' });
  const hearts = element('div', { className: 'hud-hearts' });
  const coins = counter(sprites, 'coin', 'Monete');
  const flowers = counter(sprites, 'flower', 'Fiori');
  const score = element('span', { className: 'hud-score-value' });
  const powers = createPowerIndicators(sprites);
  const clock = createTrialClock(onTrialJump);
  const bar = element('div', { className: 'hud-bar' }, [
    element('div', { className: 'hud-left' }, [levelTitle, shield]),
    piece,
    hearts,
    coins.node,
    flowers.node,
    powers.element,
    element('div', { className: 'hud-score' }, [element('span', { text: 'Punti' }), score]),
  ]);

  const bossTitle = element('strong');
  const bossHits = element('div', { className: 'boss-hits' });
  const bossBar = element('div', { className: 'boss-bar' }, [bossTitle, bossHits]);

  const dialogue = createDialogue(sprites);
  const toastArea = element('div', { className: 'toast-area', role: 'status' });
  const levelLayer = element('div', {}, [bar, clock.element, bossBar, dialogue.element]);
  levelLayer.hidden = true;
  root.replaceChildren(levelLayer, toastArea);
  const notices = createNoticeQueue(toastArea, sprites);

  const shownValues = new Map();

  /** Aggiorna la pagina solo se il valore è cambiato: update gira a ogni fotogramma. */
  function updateWhenChanged(name, value, apply) {
    if (shownValues.has(name) && shownValues.get(name) === value) return;
    shownValues.set(name, value);
    apply(value);
  }

  function showLives(lives) {
    hearts.setAttribute('aria-label', `Vite: ${lives}`);
    hearts.replaceChildren(...Array.from({ length: lives }, () =>
      spriteImage(sprites, 'heart') ?? element('span', { text: '♥' })));
  }

  function updatePiece({ world, stage }, collectedPieces) {
    const levelPiece = pieceForLevel(world, stage);
    const isTaken = levelPiece !== null && collectedPieces.has(levelPiece.id);
    updateWhenChanged('piece', levelPiece && `${levelPiece.id}/${isTaken}`, () => {
      piece.replaceChildren(...(levelPiece ? [pieceIcon(sprites, levelPiece.id, isTaken)] : []));
      piece.hidden = levelPiece === null;
    });
  }

  function updateBoss(boss) {
    const isVisible = Boolean(boss?.alive);
    updateWhenChanged('bossVisible', isVisible, () => { bossBar.hidden = !isVisible; });
    if (!isVisible) return;
    updateWhenChanged('bossName', boss.id, (id) => { bossTitle.textContent = bossName(id); });
    updateWhenChanged('bossHits', `${boss.hits}/${boss.maxHits}`, () => {
      bossHits.setAttribute('aria-label', `Energia ${boss.maxHits - boss.hits} su ${boss.maxHits}`);
      bossHits.replaceChildren(...Array.from({ length: boss.maxHits }, (_, index) =>
        element('span', { className: index < boss.maxHits - boss.hits ? 'boss-hit is-full' : 'boss-hit' })));
    });
  }

  /** `trialSeconds`: tempo della prova in corso, o null. */
  function update(run, world, progress, trialSeconds) {
    updateWhenChanged('mode', run.mode, (mode) => {
      levelLayer.classList.toggle('is-trial', mode === 'trial');
      levelLayer.classList.toggle('is-village', mode === 'village');
    });
    const title = world.level.stage === 'village' ? world.level.name : `${levelLabel(world.level)} ${world.level.name}`;
    updateWhenChanged('title', title, (text) => { levelTitle.textContent = text; });
    updateWhenChanged('shield', Boolean(world.player.shield), (isActive) => { shield.hidden = !isActive; });
    updateWhenChanged('lives', Math.max(0, run.lives), showLives);
    updateWhenChanged('coins', run.coins, (value) => { coins.value.textContent = twoDigits(value); });
    updateWhenChanged('flowers', run.flowers, (value) => { flowers.value.textContent = twoDigits(value); });
    updateWhenChanged('score', run.score, (value) => { score.textContent = formatScore(value); });
    updatePiece(world.level, progress.pieces);
    updateBoss(world.boss);
    powers.update(run, world);
    clock.update(trialSeconds, world.level.world);
    dialogue.update(world, progress);
  }

  return {
    update,
    setVisible(isVisible) { levelLayer.hidden = !isVisible; },
    /** Mostra un avviso di notices.js; più avvisi insieme si mettono in coda. */
    notify: notices.add,
  };
}
