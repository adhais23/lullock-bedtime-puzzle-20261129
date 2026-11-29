// Lullock tuning: every number and colour in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to the
// window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** The ring that carries the dream lights, centred on the sleeping moon. */
export const RING = { x: 640, y: 365, radius: 195, moteRadius: 26, socketRadius: 30 };

/** How many dream lights the session settles, one at a time. */
export const MOTES = 8;

/** Gentle turning: the ring never spins fast, however the player drags. */
export const TURN = {
  /** radians per second at full drag — about one slow turn in 25 seconds. */
  maxSpeed: 0.25,
  /** how quickly the ring eases toward the drag speed. */
  ease: 3.2,
  /** keyboard nudge, radians per second while a key is held. */
  keySpeed: 0.22,
};

/** A mote settles when it is within this angle of its socket, in radians. */
export const SETTLE_WINDOW = 0.055;

/** The night dims in one step per settled mote, from dusk to deep night. */
export const DIM = { start: 0.0, end: 0.62, perMote: 0.0775 };

/** The hush pad starts soft and quiets further as the night deepens. */
export const HUSH = { startVolume: 0.16, endVolume: 0.05 };

/** The closing breathing cue: seconds in, seconds out, breaths in total. */
export const BREATH = { inSeconds: 4, outSeconds: 4, breaths: 3 };

/** Soft, low-contrast night palette that stays readable as it darkens. */
export const PALETTE = {
  skyTop: '#2b3560',
  skyBottom: '#141a33',
  hillFar: '#1d2440',
  hillNear: '#12172b',
  moon: '#f4e9c8',
  moonGlow: '#f4e9c8',
  ring: '#8b93b8',
  socket: '#5d678c',
  star: '#e8ecf7',
  text: '#eef1f8',
  muted: '#aab2cc',
  faint: '#7d86a6',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const FONT_UI = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Mote colours: soft pastels, one per dream light, never loud. */
export const MOTE_COLOURS = [
  '#f2c94c', '#a8d8a8', '#9fc3e8', '#e8a8c8',
  '#c8b8e8', '#f0b890', '#a8ddd8', '#e8d8a8',
];

/** The small glyph each mote carries, drawn as a canvas path name. */
export const MOTE_GLYPHS = ['star', 'crescent', 'cloud', 'drop', 'leaf', 'feather', 'bell', 'heart'];
