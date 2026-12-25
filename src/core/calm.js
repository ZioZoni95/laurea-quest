// "Calma da esame": per qualche secondo il mondo rallenta, l'eroe no.

import { CALM, STEP_SECONDS } from '../data/constants.js';
import { POWER_IDS } from '../data/powers.js';
import { emitEvent } from './events.js';
import { hasPower } from './run.js';

export function stepCalm(world, run, input) {
  world.calmRecharge = Math.max(0, world.calmRecharge - STEP_SECONDS);
  if (world.slowTime > 0) {
    world.slowTime = Math.max(0, world.slowTime - STEP_SECONDS);
    if (world.slowTime === 0) emitEvent(world, 'calmEnd', world.player);
  } else if (input.calmPressed && world.calmRecharge === 0 && hasPower(run, POWER_IDS.calm)) {
    world.slowTime = CALM.duration;
    world.calmRecharge = CALM.duration + CALM.rechargeTime;
    emitEvent(world, 'calmStart', world.player);
  }
}

/**
 * Vero se in questo passo anche il resto del mondo deve avanzare. Durante la calma ne salta la maggior
 * parte: così nemici, boss e congegni rallentano senza dover conoscere il potere.
 */
export function shouldStepSurroundings(world) {
  if (world.slowTime === 0) {
    world.slowProgress = 0;
    return true;
  }
  world.slowProgress += CALM.worldSpeed;
  if (world.slowProgress < 1) return false;
  world.slowProgress -= 1;
  return true;
}
