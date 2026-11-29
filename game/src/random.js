// A small deterministic random source, so a seed always builds the same night:
// the same stars, the same mote order, the same screenshot every time.

/** mulberry32: a tiny seeded generator with a long, even period. */
export function makeRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A value between min and max, from the given generator. */
export function range(random, min, max) {
  return min + random() * (max - min);
}

/** A whole number between min and max inclusive, from the given generator. */
export function rangeInt(random, min, max) {
  return min + Math.floor(random() * (max - min + 1));
}

/** A new array with the items in a shuffled order (Fisher-Yates). */
export function shuffle(random, items) {
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}
