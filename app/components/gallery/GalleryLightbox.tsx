import { motion, useReducedMotion } from "motion/react";
import type { CSSProperties, KeyboardEvent, MouseEvent } from "react";
import { useEffect, useId, useRef, useState } from "react";
import type { GalleryItem } from "../../data/galleries";
import { fullSrc, GALLERY_STAGES } from "../../data/galleries";
import { CaptionText, plainCaption } from "./CaptionText";
import { useGalleryNavigation } from "./useGalleryNavigation";

interface GalleryLightboxProps {
  items: GalleryItem[];
  /** Index of the capture shown, or null when the view is closed. */
  index: number | null;
  onNavigate: (index: number) => void;
  onClose: () => void;
}

export function GalleryLightbox({ items, index, onNavigate, onClose }: GalleryLightboxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const reduceMotion = useReducedMotion();
  const captionId = useId();
  const [failed, setFailed] = useState<number | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const isOpen = index !== null;
  const item = index !== null ? items[index] : undefined;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) {
      setAnnouncement("");
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  // Every way of closing goes through onClose synchronously (button, backdrop, Escape),
  // so that the queued native close event can never undo a quick reopening.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const handleCancel = () => onClose();
    dialog.addEventListener("cancel", handleCancel);
    return () => dialog.removeEventListener("cancel", handleCancel);
  }, [onClose]);

  const go = (target: number) => {
    if (index === null || target === index) return;
    onNavigate(target);
    setAnnouncement(`Capture ${target + 1} sur ${items.length}. ${plainCaption(items[target].caption)}`);
  };

  const { atStart, atEnd, previous, next, onKeyDown, onTouchStart, onTouchEnd } =
    useGalleryNavigation({ index, items, go });

  const close = () => {
    dialogRef.current?.close();
    onClose();
  };

  const onDialogClick = (event: MouseEvent<HTMLDialogElement>) => {
    const target = event.target as HTMLElement;
    // A click on the backdrop or on an empty area around the image and text closes the view.
    const emptyAreas = ["lightbox__layout", "lightbox__stage", "lightbox__bar", "lightbox__footer"];
    if (target === event.currentTarget || emptyAreas.some((name) => target.classList.contains(name))) {
      close();
    }
  };

  const onDialogKeyDown = (event: KeyboardEvent<HTMLDialogElement>) => {
    if (event.key === "Tab") {
      // Keep keyboard focus cycling inside the view instead of leaving for the browser UI.
      const focusable = [
        ...event.currentTarget.querySelectorAll<HTMLElement>("button, a[href]"),
      ];
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
      return;
    }
    onKeyDown(event);
  };

  const stageLabel = item ? GALLERY_STAGES.find((entry) => entry.stage === item.stage)?.label : "";

  return (
    <dialog
      aria-labelledby={captionId}
      className="lightbox"
      onClick={onDialogClick}
      onKeyDown={onDialogKeyDown}
      ref={dialogRef}
    >
      {item ? (
        <div className="lightbox__layout">
          <div className="lightbox__bar">
            <p className="lightbox__position">
              <span>
                {String(item.index + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
              </span>
              <span className="lightbox__stage-label">{stageLabel}</span>
            </p>
            <button className="lightbox__button lightbox__close" onClick={close} type="button">
              Fermer
            </button>
          </div>

          <div className="lightbox__stage" onTouchEnd={onTouchEnd} onTouchStart={onTouchStart}>
            {failed === item.index ? (
              <p className="lightbox__error" role="alert">
                Cette capture n’a pas pu être chargée.
              </p>
            ) : (
              <motion.img
                alt={item.alt}
                style={
                  {
                    "--media-width": item.media.width,
                    "--media-height": item.media.height,
                  } as CSSProperties
                }
                animate={{ opacity: 1, scale: 1 }}
                className="lightbox__image"
                height={item.media.height}
                initial={reduceMotion ? false : { opacity: 0, scale: 0.985 }}
                key={item.id}
                onError={() => setFailed(item.index)}
                src={fullSrc(item.media)}
                transition={{ duration: reduceMotion ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
                width={item.media.width}
              />
            )}
          </div>

          <div className="lightbox__footer">
            <div className="lightbox__text">
              <p className="lightbox__caption" id={captionId}>
                <CaptionText caption={item.caption} />
              </p>
              <a
                className="lightbox__full"
                href={fullSrc(item.media)}
                rel="noopener"
                target="_blank"
              >
                Ouvrir l’image en taille réelle
                <span className="visually-hidden"> (nouvel onglet)</span>
              </a>
            </div>
            <div className="lightbox__nav">
              <button
                aria-disabled={atStart}
                className="lightbox__button"
                onClick={previous}
                type="button"
              >
                Précédente
              </button>
              <button
                aria-disabled={atEnd}
                className="lightbox__button"
                onClick={next}
                type="button"
              >
                Suivante
              </button>
            </div>
          </div>
          <p aria-live="polite" className="visually-hidden">
            {announcement}
          </p>
        </div>
      ) : null}
    </dialog>
  );
}
