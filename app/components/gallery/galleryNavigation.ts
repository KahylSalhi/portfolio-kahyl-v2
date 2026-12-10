/** Pure helpers for the enlarged view; covered by tests/unit/gallery-navigation.test.ts. */

export const SWIPE_THRESHOLD = 50;

/** Next index in a direction, without wrapping past either end. */
export function stepIndex(index: number, direction: -1 | 1, count: number): number {
  return Math.min(Math.max(index + direction, 0), Math.max(count - 1, 0));
}

/** Indexes worth preloading around the current one. */
export function neighborIndexes(index: number, count: number): number[] {
  return [index - 1, index + 1].filter((value) => value >= 0 && value < count);
}

/**
 * Interprets a finished touch gesture. Returns -1 (previous), 1 (next) or 0 (ignored).
 * Ignored when the page is pinch-zoomed, when the move is mostly vertical or too short.
 */
export function swipeDirection(dx: number, dy: number, viewportScale = 1): -1 | 0 | 1 {
  if (viewportScale > 1.01) return 0;
  if (Math.abs(dx) < SWIPE_THRESHOLD || Math.abs(dx) <= Math.abs(dy)) return 0;
  return dx < 0 ? 1 : -1;
}

/** Splits a caption on `code` spans: odd parts are code. */
export function splitCaption(caption: string): { text: string; code: boolean }[] {
  return caption
    .split("`")
    .map((text, index) => ({ text, code: index % 2 === 1 }))
    .filter((part) => part.text.length > 0);
}
