// The puzzle state: one slow ring of dream lights turning around a sleeping moon.
// No score, no timer, no fail state. A mote settles when the ring turns it onto its
// socket; each settled mote dims the night one step and quiets the hush one step.
// When every mote has settled, the session closes on a short breathing cue.

import { BREATH, DIM, MOTES, MOTE_COLOURS, MOTE_GLYPHS, RING, SETTLE_WINDOW, TURN } from './config.js';
import { makeRandom, range, shuffle } from './random.js';

export const PHASE_TITLE = 'title';
export const PHASE_PLAY = 'play';
export const PHASE_BREATHE = 'breathe';
export const PHASE_REST = 'rest';

const TAU = Math.PI * 2;

/** How far apart two angles are, on the short way around the circle. */
export function angleGap(a, b) {
  let d = (a - b) % TAU;
  if (d > Math.PI) d -= TAU;
  if (d < -Math.PI) d += TAU;
  return Math.abs(d);
}

/** A fresh night: stars, sockets and motes placed from the seed. */
export function createWorld(seed) {
  const random = makeRandom(seed);
  const stars = [];
  for (let i = 0; i < 130; i += 1) {
    stars.push({
      x: random() * 1280,
      y: random() * 560,
      size: range(random, 0.6, 2.0),
      twinkle: range(random, 0, TAU),
      twinkleSpeed: range(random, 0.2, 0.7),
    });
  }
  // Sockets sit evenly around the ring; motes start shuffled, so the ring must
  // turn a good way before the first light finds its place.
  const order = shuffle(random, [0, 1, 2, 3, 4, 5, 6, 7]);
  const motes = order.map((socketIndex, slot) => ({
    socketIndex,
    slot,
    colour: MOTE_COLOURS[socketIndex],
    glyph: MOTE_GLYPHS[socketIndex],
    settled: false,
    settleGlow: 0,
  }));
  return {
    seed,
    phase: PHASE_TITLE,
    time: 0,
    ringAngle: range(random, 0.6, 1.4),
    ringSpeed: 0,
    targetSpeed: 0,
    motes,
    settledCount: 0,
    dim: DIM.start,
    hush: 1,
    stars,
    breathTime: 0,
    breathIndex: 0,
    started: false,
  };
}

/** The socket angle for a mote, in radians around the ring. */
export function socketAngle(mote) {
  return (mote.socketIndex / MOTES) * TAU - Math.PI / 2;
}

/** The mote's current angle, carried by the ring. */
export function moteAngle(world, mote) {
  return world.ringAngle + (mote.slot / MOTES) * TAU;
}

/** Begin the session from the title screen. */
export function beginSession(world) {
  world.phase = PHASE_PLAY;
  world.started = true;
}

/** Turn the ring toward a target speed, never faster than a slow drift. */
export function steerRing(world, targetSpeed) {
  const capped = Math.max(-TURN.maxSpeed, Math.min(TURN.maxSpeed, targetSpeed));
  world.targetSpeed = capped;
}

/** Settle every mote that has drifted onto its socket this step. */
function settleMotes(world) {
  for (const mote of world.motes) {
    if (mote.settled) continue;
    if (angleGap(moteAngle(world, mote), socketAngle(mote)) <= SETTLE_WINDOW) {
      mote.settled = true;
      mote.settleGlow = 1;
      world.settledCount += 1;
      world.dim = Math.min(DIM.end, DIM.start + world.settledCount * DIM.perMote);
      world.hush = 1 - (world.settledCount / MOTES) * 0.7;
    }
  }
  if (world.settledCount === MOTES && world.phase === PHASE_PLAY) {
    world.phase = PHASE_BREATHE;
    world.breathTime = 0;
    world.breathIndex = 0;
  }
}

/** Advance the world one fixed step. Returns true when a mote settled this step. */
export function stepWorld(world, dt) {
  world.time += dt;
  const before = world.settledCount;
  // Ease the ring toward its steered speed, then turn it.
  world.ringSpeed += (world.targetSpeed - world.ringSpeed) * Math.min(1, TURN.ease * dt);
  world.ringAngle = (world.ringAngle + world.ringSpeed * dt) % TAU;
  for (const mote of world.motes) {
    if (mote.settleGlow > 0) mote.settleGlow = Math.max(0, mote.settleGlow - dt * 0.35);
  }
  if (world.phase === PHASE_PLAY) settleMotes(world);
  if (world.phase === PHASE_BREATHE) {
    world.breathTime += dt;
    const breathLength = BREATH.inSeconds + BREATH.outSeconds;
    world.breathIndex = Math.floor(world.breathTime / breathLength);
    if (world.breathIndex >= BREATH.breaths) {
      world.phase = PHASE_REST;
      world.breathIndex = BREATH.breaths;
    }
  }
  return world.settledCount > before;
}

/** The breathing cue's current swell, 0 at rest and 1 at a full breath in. */
export function breathSwell(world) {
  if (world.phase !== PHASE_BREATHE && world.phase !== PHASE_REST) return 0;
  const breathLength = BREATH.inSeconds + BREATH.outSeconds;
  const inBreath = world.breathTime % breathLength;
  if (world.phase === PHASE_REST) return 0;
  if (inBreath <= BREATH.inSeconds) {
    const t = inBreath / BREATH.inSeconds;
    return t * t * (3 - 2 * t);
  }
  const t = (inBreath - BREATH.inSeconds) / BREATH.outSeconds;
  return 1 - t * t * (3 - 2 * t);
}

/** Whether the cue is currently asking for a breath in (true) or out (false). */
export function breathingIn(world) {
  const breathLength = BREATH.inSeconds + BREATH.outSeconds;
  return (world.breathTime % breathLength) <= BREATH.inSeconds;
}

/** Start the night over, with the same seed: the same stars, a fresh ring. */
export function resetWorld(world) {
  const fresh = createWorld(world.seed);
  fresh.started = true;
  fresh.phase = PHASE_PLAY;
  return fresh;
}
