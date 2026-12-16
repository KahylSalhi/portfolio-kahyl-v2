import type { KeyboardEvent, TouchEvent } from "react";
import { useEffect, useRef } from "react";
import type { GalleryItem } from "../../data/galleries";
import { fullSrc } from "../../data/galleries";
import { neighborIndexes, stepIndex, swipeDirection } from "./galleryNavigation";

interface Options {
  index: number | null;
  items: GalleryItem[];
  go: (target: number) => void;
}

/** Keyboard, touch and preloading behavior of the enlarged view. */
export function useGalleryNavigation({ index, items, go }: Options) {
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const count = items.length;
  const atStart = index === null || index <= 0;
  const atEnd = index === null || index >= count - 1;

  const step = (direction: -1 | 1) => {
    if (index === null) return;
    go(stepIndex(index, direction, count));
  };

  // Preload the neighbors' full-size images so that stepping feels immediate.
  useEffect(() => {
    if (index === null) return;
    for (const neighbor of neighborIndexes(index, count)) {
      const image = new Image();
      image.decoding = "async";
      image.src = fullSrc(items[neighbor].media);
    }
  }, [index, count, items]);

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      step(-1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      step(1);
    }
  };

  const onTouchStart = (event: TouchEvent<HTMLElement>) => {
    if (event.touches.length !== 1) {
      touchStart.current = null;
      return;
    }
    touchStart.current = { x: event.touches[0].clientX, y: event.touches[0].clientY };
  };

  const onTouchEnd = (event: TouchEvent<HTMLElement>) => {
    const start = touchStart.current;
    touchStart.current = null;
    const touch = event.changedTouches[0];
    if (!start || !touch) return;
    const scale = typeof window !== "undefined" ? (window.visualViewport?.scale ?? 1) : 1;
    const direction = swipeDirection(touch.clientX - start.x, touch.clientY - start.y, scale);
    if (direction !== 0) step(direction);
  };

  return {
    atStart,
    atEnd,
    previous: () => step(-1),
    next: () => step(1),
    onKeyDown,
    onTouchStart,
    onTouchEnd,
  };
}
