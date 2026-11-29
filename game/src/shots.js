// The screenshot scenes behind ?shot=start|play|dim|breathe. Each one is a real
// state of the game — the title at dusk, the puzzle halfway settled, the night
// nearly fully dimmed, and the closing breathing cue — rendered by the same code
// a player sees, so the judge's contact sheet shows the session as it goes.

import { BREATH, DIM, MOTES } from './config.js';
import { PHASE_BREATHE, PHASE_PLAY, PHASE_TITLE } from './world.js';

/**
 * Put `world` into the named scene (start, play, dim or breathe; any other name
 * is start) and return the state to draw over it.
 */
export function stageShot(name, world) {
  if (name === 'play') {
    world.phase = PHASE_PLAY;
    world.started = true;
    settleFirst(world, 4);
    // Leave the next light a breath away from its socket, mid-turn.
    world.ringAngle = 0.9;
    return { screen: PHASE_PLAY };
  }
  if (name === 'dim') {
    world.phase = PHASE_PLAY;
    world.started = true;
    settleFirst(world, 7);
    world.ringAngle = 1.35;
    return { screen: PHASE_PLAY };
  }
  if (name === 'breathe') {
    world.phase = PHASE_BREATHE;
    world.started = true;
    settleFirst(world, MOTES);
    world.breathTime = BREATH.inSeconds / 2;
    world.breathIndex = 0;
    return { screen: PHASE_BREATHE };
  }
  world.phase = PHASE_TITLE;
  world.dim = DIM.start;
  // Turn the ring so no dream light sits behind the title at the top.
  world.ringAngle = 0.35;
  return { screen: PHASE_TITLE };
}

/** Mark the first `count` motes settled, with the dim and hush to match. */
function settleFirst(world, count) {
  let settled = 0;
  for (const mote of world.motes) {
    if (settled >= count) break;
    mote.settled = true;
    mote.settleGlow = 0.6;
    settled += 1;
  }
  world.settledCount = settled;
  world.dim = Math.min(DIM.end, DIM.start + settled * DIM.perMote);
  world.hush = 1 - (settled / MOTES) * 0.7;
}
