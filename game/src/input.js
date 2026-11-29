// Input: a slow drag around the moon, or the arrow keys. The ring answers gently
// whatever the player does — a yank still only turns it at a sleepy pace.

import { RING, TURN } from './config.js';
import { beginSession, resetWorld, steerRing } from './world.js';
import { PHASE_PLAY, PHASE_REST, PHASE_TITLE } from './world.js';

/** Wire the canvas and keyboard to the world. Returns the live input state. */
export function bindInput(canvas, world, onFirstGesture, onToggleMute) {
  const input = {
    world,
    dragging: false,
    lastAngle: 0,
    keys: new Set(),
  };

  function pointerAngle(event) {
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 1280;
    const y = ((event.clientY - rect.top) / rect.height) * 720;
    return Math.atan2(y - RING.y, x - RING.x);
  }

  function maybeBegin() {
    if (world.phase === PHASE_TITLE) {
      beginSession(world);
      onFirstGesture();
    } else if (world.phase === PHASE_REST) {
      input.world = resetWorld(world);
      onFirstGesture();
    } else {
      onFirstGesture();
    }
  }

  canvas.addEventListener('pointerdown', (event) => {
    maybeBegin();
    input.dragging = true;
    input.lastAngle = pointerAngle(event);
    canvas.setPointerCapture(event.pointerId);
  });

  canvas.addEventListener('pointermove', (event) => {
    if (!input.dragging) return;
    const angle = pointerAngle(event);
    let delta = angle - input.lastAngle;
    if (delta > Math.PI) delta -= Math.PI * 2;
    if (delta < -Math.PI) delta += Math.PI * 2;
    input.lastAngle = angle;
    // A drag is a speed request, capped by the world's own gentle limit.
    steerRing(input.world, delta * 60);
  });

  function endDrag() {
    input.dragging = false;
    steerRing(input.world, 0);
  }
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  window.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      maybeBegin();
      input.keys.add(event.key);
    } else if (event.key === 'm' || event.key === 'M') {
      onToggleMute();
    } else if ((event.key === 'r' || event.key === 'R') && input.world.phase === PHASE_REST) {
      input.world = resetWorld(input.world);
      onFirstGesture();
    } else if (event.key === 'Enter' || event.key === ' ') {
      maybeBegin();
    }
  });
  window.addEventListener('keyup', (event) => {
    input.keys.delete(event.key);
  });

  return input;
}

/** Each frame, turn the keys the player holds into a gentle ring speed. */
export function applyKeys(input) {
  if (input.dragging) return;
  let speed = 0;
  if (input.keys.has('ArrowLeft')) speed -= TURN.keySpeed;
  if (input.keys.has('ArrowRight')) speed += TURN.keySpeed;
  steerRing(input.world, speed);
}
