// Lullock: one slow rotating puzzle that dims you to sleep.
// Boot the canvas, run the fixed-step loop, and stage a screenshot scene when
// the page is opened with ?shot=start|play|dim|breathe.

import { FIELD, STEP } from './config.js';
import { createHush, hushLevel, playChime, startHush, toggleMute } from './audio.js';
import { applyKeys, bindInput } from './input.js';
import { drawWorld } from './render.js';
import { stageShot } from './shots.js';
import { createWorld, stepWorld } from './world.js';

const canvas = document.getElementById('game');
const context = canvas.getContext('2d');
const status = document.getElementById('status');

canvas.width = FIELD.width;
canvas.height = FIELD.height;

let world = createWorld(20261129);
const hush = createHush();
world.muted = false;

function announceSettled() {
  status.textContent = `${world.settledCount} of 8 dream lights settled. The night grows dimmer and quieter.`;
}

function firstGesture() {
  startHush(hush);
}

function toggleSound() {
  const muted = toggleMute(hush);
  world.muted = muted;
  status.textContent = muted ? 'Sound off.' : 'Sound on.';
}

const input = bindInput(canvas, world, firstGesture, toggleSound);

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  stageShot(shot, world);
  drawWorld(context, world);
  window.__lullockReady = true;
} else {
  let last = performance.now();
  let accumulator = 0;
  function frame(now) {
    const elapsed = Math.min(0.25, (now - last) / 1000);
    last = now;
    accumulator += elapsed;
    while (accumulator >= STEP) {
      accumulator -= STEP;
      applyKeys(input);
      world = input.world;
      const settled = stepWorld(world, STEP);
      if (settled) {
        playChime(hush, world.settledCount - 1);
        announceSettled();
      }
      hushLevel(hush, world.hush);
    }
    drawWorld(context, world);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
