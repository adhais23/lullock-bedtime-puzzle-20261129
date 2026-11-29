// The night, drawn on canvas: a soft indigo sky, a sleeping moon, the slow ring
// of dream lights, and the breathing cue that closes the session. As the night
// dims, the stars come out — the dark is the reward, never a punishment.

import { BREATH, FIELD, FONT, FONT_UI, MOTES, PALETTE, RING } from './config.js';
import { breathSwell, breathingIn, moteAngle, socketAngle } from './world.js';
import { PHASE_BREATHE, PHASE_PLAY, PHASE_REST, PHASE_TITLE } from './world.js';

const TAU = Math.PI * 2;

/** Draw the whole scene for the world's current state. */
export function drawWorld(context, world) {
  drawSky(context, world);
  drawStars(context, world);
  drawHills(context, world);
  drawMoon(context, world);
  drawRing(context, world);
  if (world.phase === PHASE_TITLE) drawTitle(context, world);
  if (world.phase === PHASE_BREATHE) drawBreath(context, world);
  if (world.phase === PHASE_REST) drawRest(context, world);
  if (world.phase === PHASE_PLAY) drawHint(context, world);
  drawSoundNote(context, world);
  drawDim(context, world);
}

function drawSky(context, world) {
  const gradient = context.createLinearGradient(0, 0, 0, FIELD.height);
  gradient.addColorStop(0, PALETTE.skyTop);
  gradient.addColorStop(1, PALETTE.skyBottom);
  context.fillStyle = gradient;
  context.fillRect(0, 0, FIELD.width, FIELD.height);
}

function drawStars(context, world) {
  // The stars brighten as the night dims: darkness reveals them.
  const reveal = 0.25 + world.dim * 1.1;
  for (const star of world.stars) {
    const twinkle = 0.7 + 0.3 * Math.sin(world.time * star.twinkleSpeed + star.twinkle);
    context.globalAlpha = Math.min(1, reveal * twinkle);
    context.fillStyle = PALETTE.star;
    context.beginPath();
    context.arc(star.x, star.y, star.size, 0, TAU);
    context.fill();
  }
  context.globalAlpha = 1;
}

function drawHills(context, world) {
  context.fillStyle = PALETTE.hillFar;
  context.beginPath();
  context.moveTo(0, 640);
  context.quadraticCurveTo(320, 580, 640, 630);
  context.quadraticCurveTo(960, 680, 1280, 620);
  context.lineTo(1280, 720);
  context.lineTo(0, 720);
  context.closePath();
  context.fill();
  context.fillStyle = PALETTE.hillNear;
  context.beginPath();
  context.moveTo(0, 690);
  context.quadraticCurveTo(420, 650, 800, 688);
  context.quadraticCurveTo(1080, 712, 1280, 678);
  context.lineTo(1280, 720);
  context.lineTo(0, 720);
  context.closePath();
  context.fill();
}

function drawMoon(context, world) {
  const glow = context.createRadialGradient(RING.x, RING.y, 40, RING.x, RING.y, 190);
  glow.addColorStop(0, 'rgba(244, 233, 200, 0.30)');
  glow.addColorStop(1, 'rgba(244, 233, 200, 0)');
  context.fillStyle = glow;
  context.beginPath();
  context.arc(RING.x, RING.y, 190, 0, TAU);
  context.fill();
  // A sleeping crescent: a pale disc with a shadow disc laid over it, plus two
  // closed eyes — the moon itself is winding down too.
  context.fillStyle = PALETTE.moon;
  context.beginPath();
  context.arc(RING.x, RING.y, 62, 0, TAU);
  context.fill();
  context.fillStyle = PALETTE.skyBottom;
  context.globalAlpha = 0.9;
  context.beginPath();
  context.arc(RING.x + 26, RING.y - 14, 54, 0, TAU);
  context.fill();
  context.globalAlpha = 1;
  context.strokeStyle = '#8b7f5e';
  context.lineWidth = 2.5;
  context.lineCap = 'round';
  for (const eyeX of [RING.x - 22, RING.x + 2]) {
    context.beginPath();
    context.arc(eyeX, RING.y + 2, 7, 0.15 * Math.PI, 0.85 * Math.PI);
    context.stroke();
  }
}

function drawRing(context, world) {
  // The faint orbit the lights travel on.
  context.strokeStyle = PALETTE.ring;
  context.globalAlpha = 0.5;
  context.lineWidth = 2;
  context.beginPath();
  context.arc(RING.x, RING.y, RING.radius, 0, TAU);
  context.stroke();
  context.globalAlpha = 1;
  // Sockets: quiet outlines waiting for their light.
  for (const mote of world.motes) {
    const angle = socketAngle(mote);
    const x = RING.x + Math.cos(angle) * RING.radius;
    const y = RING.y + Math.sin(angle) * RING.radius;
    context.strokeStyle = mote.settled ? mote.colour : PALETTE.socket;
    context.globalAlpha = mote.settled ? 0.95 : 0.55;
    context.lineWidth = mote.settled ? 3 : 2;
    context.setLineDash(mote.settled ? [] : [4, 6]);
    context.beginPath();
    context.arc(x, y, RING.socketRadius, 0, TAU);
    context.stroke();
    context.setLineDash([]);
  }
  context.globalAlpha = 1;
  // The lights themselves, carried around by the ring.
  for (const mote of world.motes) {
    const angle = moteAngle(world, mote);
    const x = RING.x + Math.cos(angle) * RING.radius;
    const y = RING.y + Math.sin(angle) * RING.radius;
    const glow = mote.settled ? 0.5 + mote.settleGlow * 0.5 : 0.28;
    const halo = context.createRadialGradient(x, y, 4, x, y, RING.moteRadius + 22);
    halo.addColorStop(0, mote.colour);
    halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    context.globalAlpha = glow;
    context.fillStyle = halo;
    context.beginPath();
    context.arc(x, y, RING.moteRadius + 22, 0, TAU);
    context.fill();
    context.globalAlpha = 1;
    context.fillStyle = mote.colour;
    context.beginPath();
    context.arc(x, y, RING.moteRadius, 0, TAU);
    context.fill();
    context.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    context.lineWidth = 2;
    context.stroke();
    drawGlyph(context, mote.glyph, x, y, 13, '#2b2b3a');
  }
}

/** One small glyph inside a mote, drawn from its name. */
function drawGlyph(context, glyph, x, y, size, colour) {
  context.save();
  context.translate(x, y);
  context.fillStyle = colour;
  context.strokeStyle = colour;
  context.lineWidth = 2;
  context.lineCap = 'round';
  context.lineJoin = 'round';
  if (glyph === 'star') {
    context.beginPath();
    for (let i = 0; i < 10; i += 1) {
      const r = i % 2 === 0 ? size : size * 0.45;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      if (i === 0) context.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else context.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    context.closePath();
    context.fill();
  } else if (glyph === 'crescent') {
    context.beginPath();
    context.arc(0, 0, size * 0.8, 0.3, Math.PI * 1.7);
    context.arc(size * 0.45, -size * 0.2, size * 0.65, Math.PI * 1.15, Math.PI * 0.55, true);
    context.closePath();
    context.fill();
  } else if (glyph === 'cloud') {
    context.beginPath();
    context.arc(-size * 0.4, size * 0.2, size * 0.45, 0, TAU);
    context.arc(size * 0.1, -size * 0.2, size * 0.55, 0, TAU);
    context.arc(size * 0.55, size * 0.25, size * 0.4, 0, TAU);
    context.fill();
  } else if (glyph === 'drop') {
    context.beginPath();
    context.moveTo(0, -size);
    context.quadraticCurveTo(size * 0.8, 0, size * 0.55, size * 0.55);
    context.quadraticCurveTo(0, size * 0.95, -size * 0.55, size * 0.55);
    context.quadraticCurveTo(-size * 0.8, 0, 0, -size);
    context.fill();
  } else if (glyph === 'leaf') {
    context.beginPath();
    context.ellipse(0, 0, size * 0.45, size * 0.85, Math.PI / 4, 0, TAU);
    context.fill();
    context.beginPath();
    context.moveTo(-size * 0.5, size * 0.5);
    context.lineTo(size * 0.5, -size * 0.5);
    context.stroke();
  } else if (glyph === 'feather') {
    context.beginPath();
    context.ellipse(0, -size * 0.1, size * 0.4, size * 0.8, -Math.PI / 5, 0, TAU);
    context.fill();
    context.beginPath();
    context.moveTo(0, size * 0.7);
    context.lineTo(size * 0.3, -size * 0.8);
    context.stroke();
  } else if (glyph === 'bell') {
    context.beginPath();
    context.arc(0, -size * 0.1, size * 0.6, Math.PI, 0);
    context.closePath();
    context.fill();
    context.fillRect(-size * 0.6, -size * 0.15, size * 1.2, size * 0.45);
    context.beginPath();
    context.arc(0, size * 0.55, size * 0.22, 0, TAU);
    context.fill();
  } else {
    // heart
    context.beginPath();
    context.moveTo(0, size * 0.7);
    context.bezierCurveTo(-size * 1.1, -size * 0.1, -size * 0.55, -size * 0.9, 0, -size * 0.25);
    context.bezierCurveTo(size * 0.55, -size * 0.9, size * 1.1, -size * 0.1, 0, size * 0.7);
    context.fill();
  }
  context.restore();
}

function drawTitle(context, world) {
  context.textAlign = 'center';
  context.fillStyle = PALETTE.text;
  context.font = `58px ${FONT}`;
  context.fillText('Lullock', FIELD.width / 2, 108);
  context.fillStyle = PALETTE.muted;
  context.font = `19px ${FONT_UI}`;
  context.fillText('a bedtime puzzle that dims you to sleep', FIELD.width / 2, 142);
  context.fillStyle = PALETTE.text;
  context.font = `17px ${FONT_UI}`;
  context.fillText('Drag the ring — or use the arrow keys — to settle each dream light', FIELD.width / 2, 668);
  context.fillText('into its place. No rush. No score. Click to begin.', FIELD.width / 2, 692);
  void world;
}

function drawHint(context, world) {
  context.textAlign = 'center';
  context.fillStyle = PALETTE.muted;
  context.font = `15px ${FONT_UI}`;
  const remaining = MOTES - world.settledCount;
  const line = remaining === 0
    ? 'all lights settled — breathe with the moon'
    : `${remaining} dream light${remaining === 1 ? '' : 's'} still wandering — turn the ring gently`;
  context.fillText(line, FIELD.width / 2, 692);
  // Small lights settled so far, as a quiet row of dots under the moon.
  for (let i = 0; i < MOTES; i += 1) {
    context.fillStyle = i < world.settledCount ? '#f2c94c' : 'rgba(170, 178, 204, 0.4)';
    context.beginPath();
    context.arc(FIELD.width / 2 - 70 + i * 20, 668, 4, 0, TAU);
    context.fill();
  }
}

function drawBreath(context, world) {
  const swell = breathSwell(world);
  const radius = 58 + swell * 72;
  const x = FIELD.width / 2;
  const y = RING.y;
  const halo = context.createRadialGradient(x, y, 10, x, y, radius + 60);
  halo.addColorStop(0, 'rgba(244, 233, 200, 0.35)');
  halo.addColorStop(1, 'rgba(244, 233, 200, 0)');
  context.fillStyle = halo;
  context.beginPath();
  context.arc(x, y, radius + 60, 0, TAU);
  context.fill();
  context.fillStyle = 'rgba(244, 233, 200, 0.9)';
  context.beginPath();
  context.arc(x, y, radius, 0, TAU);
  context.fill();
  context.textAlign = 'center';
  context.fillStyle = PALETTE.text;
  context.font = `30px ${FONT}`;
  const breathNumber = Math.min(world.breathIndex + 1, BREATH.breaths);
  const words = world.phase === PHASE_REST
    ? 'Sleep well.'
    : breathingIn(world)
      ? `Breathe in…  (${breathNumber} of ${BREATH.breaths})`
      : `…breathe out  (${breathNumber} of ${BREATH.breaths})`;
  context.fillText(words, FIELD.width / 2, 668);
  context.fillStyle = PALETTE.muted;
  context.font = `16px ${FONT_UI}`;
  context.fillText('follow the moon as it swells and settles', FIELD.width / 2, 692);
}

function drawRest(context, world) {
  context.textAlign = 'center';
  context.fillStyle = PALETTE.text;
  context.font = `44px ${FONT}`;
  context.fillText('Sleep well.', FIELD.width / 2, 108);
  context.fillStyle = PALETTE.muted;
  context.font = `17px ${FONT_UI}`;
  context.fillText('The night is fully dim now, and quiet too.', FIELD.width / 2, 142);
  context.fillStyle = PALETTE.text;
  context.font = `16px ${FONT_UI}`;
  context.fillText('Press R to dream again.', FIELD.width / 2, 692);
  void world;
}

function drawSoundNote(context, world) {
  context.textAlign = 'right';
  context.fillStyle = PALETTE.faint;
  context.font = `13px ${FONT_UI}`;
  context.fillText(world.muted ? 'sound: off  (M)' : 'sound: on  (M)', FIELD.width - 18, 28);
}

/** The dimming veil: the whole scene darkens smoothly as lights settle. */
function drawDim(context, world) {
  if (world.dim <= 0) return;
  context.fillStyle = `rgba(6, 8, 20, ${world.dim})`;
  context.fillRect(0, 0, FIELD.width, FIELD.height);
}
