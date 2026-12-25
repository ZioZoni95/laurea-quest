// Avvisi in coda, uno alla volta. Se si accumulano durano meno, e gli obiettivi
// in attesa si raccolgono in un solo avviso.

import { croppedSprite, element } from './dom.js';

const DURATION_MS = 3000;
const DURATION_WHEN_BUSY_MS = 1700;

/** Toglie dalla coda il prossimo avviso, unendo gli obiettivi consecutivi. */
export function takeNextNotice(queue) {
  const first = queue.shift();
  if (first.kind !== 'achievement') return first;
  const others = [];
  while (queue[0]?.kind === 'achievement') others.push(queue.shift());
  if (others.length === 0) return first;
  const all = [first, ...others];
  return { ...first, title: `${all.length} obiettivi sbloccati!`, text: all.map((notice) => notice.text).join(', ') };
}

export function createNoticeQueue(root, sprites) {
  const queue = [];
  let isShowing = false;

  function showNext() {
    isShowing = queue.length > 0;
    if (!isShowing) {
      root.replaceChildren();
      return;
    }
    const { kind, title, text, icon } = takeNextNotice(queue);
    root.replaceChildren(element('div', { className: `toast toast-${kind}` }, [
      croppedSprite(sprites, icon),
      element('div', {}, [
        element('span', { className: 'toast-title', text: title }),
        element('strong', { className: 'toast-text', text }),
      ]),
    ]));
    setTimeout(showNext, queue.length > 0 ? DURATION_WHEN_BUSY_MS : DURATION_MS);
  }

  return {
    add(notice) {
      queue.push(notice);
      if (isShowing) return;
      isShowing = true;
      // Gli eventi dello stesso istante arrivano uno dopo l'altro: si aspetta di averli tutti.
      queueMicrotask(showNext);
    },
  };
}
