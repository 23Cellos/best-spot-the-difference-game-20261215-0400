// Deterministic number helpers. Both panels of a scene are drawn from the same
// fixed seeds, so decoration never differs by accident: a hash of the element
// index places every star, book and flower identically in the twin picture.

/** Stable 0..1 hash of an integer, for placing decoration by index. */
export function hash01(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

/** Mulberry32 seeded generator, for one-off shuffles that must repeat exactly. */
export function seededRandom(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Clamp a value into a range. */
export function clamp(value, lo, hi) {
  return Math.min(hi, Math.max(lo, value));
}

/** Linear interpolation between two values. */
export function lerp(a, b, t) {
  return a + (b - a) * t;
}
