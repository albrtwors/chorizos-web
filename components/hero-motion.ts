/**
 * Shared, allocation-free motion state for the hero scene.
 *
 * The DOM side (HeroSection) writes pointer + scroll progress, while the
 * WebGL side (ModelScene / OrbitalField) reads it inside `useFrame`. Keeping
 * this out of React state avoids re-rendering the canvas on every pointer or
 * scroll event.
 */
export type HeroMotionState = {
  pointerX: number;
  pointerY: number;
  scrollProgress: number;
  scrollEnergy: number;
};

export const heroMotion: HeroMotionState = {
  pointerX: 0,
  pointerY: 0,
  scrollProgress: 0,
  scrollEnergy: 0,
};

export function setHeroPointer(x: number, y: number) {
  heroMotion.pointerX = Math.max(-1, Math.min(1, x));
  heroMotion.pointerY = Math.max(-1, Math.min(1, y));
}

export function resetHeroPointer() {
  heroMotion.pointerX = 0;
  heroMotion.pointerY = 0;
}

export function resetHeroMotion() {
  resetHeroPointer();
  heroMotion.scrollProgress = 0;
  heroMotion.scrollEnergy = 0;
  resetHeroScrollEnergy();
}

let lastScrollY = 0;
let lastSampleElapsed = -1;
let cachedEnergy = 0;
let hasBaseline = false;

export function resetHeroScrollEnergy() {
  lastScrollY = typeof window === "undefined" ? 0 : window.scrollY;
  lastSampleElapsed = -1;
  cachedEnergy = 0;
  hasBaseline = false;
}

/**
 * Samples native scroll velocity once per rendered frame and smoothly turns it
 * into an "energy" value (0 → ~1.5). Because two scene components ask for it in
 * the same frame, the elapsed-time guard makes the read idempotent.
 */
export function sampleHeroScrollEnergy(elapsed: number, delta: number) {
  if (typeof window === "undefined") return 0;
  if (lastSampleElapsed === elapsed) return cachedEnergy;

  const step = Math.min(Math.max(delta, 1 / 240), 0.1);
  const scrollY = window.scrollY;
  const staleFrame =
    lastSampleElapsed >= 0 && elapsed - lastSampleElapsed > 0.5;

  if (!hasBaseline) {
    lastScrollY = scrollY;
    hasBaseline = true;
  } else if (staleFrame) {
    lastScrollY = scrollY;
  }

  const velocity = Math.abs(scrollY - lastScrollY) / step;

  lastScrollY = scrollY;
  lastSampleElapsed = elapsed;

  const target =
    Math.min(velocity / 2000, 1.25) + heroMotion.scrollProgress * 0.32;
  const blend = 1 - Math.exp(-6 * step);
  cachedEnergy += (target - cachedEnergy) * blend;

  return cachedEnergy;
}
