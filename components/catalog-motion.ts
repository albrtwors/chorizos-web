export type CardPointer = {
  x: number;
  y: number;
  hover: number;
};

const IDLE: CardPointer = { x: 0, y: 0, hover: 0 };

const pointers = new Map<number, CardPointer>();

/**
 * Shared, render-free state for the catalog: section scroll progress plus the
 * per-card pointer so the 3D scene can tilt only the hovered package without
 * re-rendering React on every mouse move.
 */
export const catalogMotion = {
  progress: 0,
};

export function setCardPointer(
  index: number,
  x: number,
  y: number,
  hover: number
) {
  pointers.set(index, { x, y, hover });
}

export function getCardPointer(index: number): CardPointer {
  return pointers.get(index) ?? IDLE;
}

export function resetCardMotion() {
  pointers.clear();
  catalogMotion.progress = 0;
}
