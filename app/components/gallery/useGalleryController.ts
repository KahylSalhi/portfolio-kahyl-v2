import { useCallback, useRef, useState } from "react";

/**
 * Shared state of a project's enlarged view, so that the gallery and other evidence
 * (such as the Cisco addressing plan) can open the same view.
 */
export function useGalleryController() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const currentIndex = useRef<number | null>(null);
  const triggers = useRef(new Map<number, HTMLElement>());
  const opener = useRef<{ element: HTMLElement | null; index: number } | null>(null);

  const open = useCallback((index: number, element?: HTMLElement | null) => {
    opener.current = { element: element ?? null, index };
    currentIndex.current = index;
    setOpenIndex(index);
  }, []);

  const navigate = useCallback((index: number) => {
    currentIndex.current = index;
    setOpenIndex(index);
  }, []);

  /** Closes the view and returns focus to the opener, or to the capture shown last. */
  const close = useCallback(() => {
    const last = currentIndex.current;
    currentIndex.current = null;
    setOpenIndex(null);
    if (last === null) return;
    const origin = opener.current;
    const target =
      origin && origin.index === last && origin.element
        ? origin.element
        : triggers.current.get(last);
    requestAnimationFrame(() => target?.focus());
  }, []);

  const registerTrigger = useCallback(
    (index: number) => (element: HTMLElement | null) => {
      if (element) triggers.current.set(index, element);
      else triggers.current.delete(index);
    },
    [],
  );

  return { openIndex, open, navigate, close, registerTrigger };
}

export type GalleryController = ReturnType<typeof useGalleryController>;
