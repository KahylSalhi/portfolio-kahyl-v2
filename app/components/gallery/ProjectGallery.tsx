import type { CSSProperties, KeyboardEvent, MouseEvent } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ProjectGallery as ProjectGalleryData } from "../../data/galleries";
import { fullSrc, srcSetFor } from "../../data/galleries";
import { GalleryLightbox } from "./GalleryLightbox";
import { CaptionText } from "./CaptionText";

/** Column width used to pick a variant: the gallery never shows a capture wider than 68rem. */
const SIZES = "(min-width: 80rem) 68rem, calc(100vw - 5rem)";

const pad = (value: number) => String(value).padStart(2, "0");

export function ProjectGallery({ gallery }: { gallery: ProjectGalleryData }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const triggers = useRef<(HTMLAnchorElement | null)[]>([]);
  const total = gallery.items.length;
  // Marks the gallery as interactive once hydrated; before that, triggers are plain links.
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

  const open = (index: number) => setOpenIndex(index);

  const onTriggerClick = (index: number) => (event: MouseEvent<HTMLAnchorElement>) => {
    // Let modified clicks open the image in a new tab, as a plain link would.
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    open(index);
  };

  const onTriggerKeyDown = (index: number) => (event: KeyboardEvent<HTMLAnchorElement>) => {
    if (event.key === " ") {
      event.preventDefault();
      open(index);
    }
  };

  const onClose = useCallback(() => {
    setOpenIndex((current) => {
      if (current !== null) {
        const trigger = triggers.current[current];
        // Return focus to the capture that is now current in the enlarged view.
        requestAnimationFrame(() => trigger?.focus({ preventScroll: false }));
      }
      return null;
    });
  }, []);

  return (
    <div
      aria-label="Captures du projet"
      className="gallery"
      data-interactive={ready ? "true" : undefined}
      role="region"
    >
      <p className="gallery__hint">
        {total} {total > 1 ? "captures" : "capture"}, classées de la présentation aux
        résultats. Sélectionnez une capture pour l’agrandir.
      </p>
      {gallery.stages.map((group, stageNumber) => (
        <section
          aria-labelledby={`gallery-stage-${group.stage}`}
          className="gallery__stage"
          key={group.stage}
        >
          <div className="gallery__stage-head">
            <span aria-hidden="true" className="gallery__node">
              {stageNumber + 1}
            </span>
            <h2 className="gallery__stage-title" id={`gallery-stage-${group.stage}`}>
              {group.label}
            </h2>
            <p className="gallery__stage-count">
              {group.items.length} {group.items.length > 1 ? "captures" : "capture"}
            </p>
          </div>
          {group.items.map((item) => (
            <figure
              className="gallery__item"
              key={item.id}
              style={{ "--media-width": `${item.media.width}px` } as CSSProperties}
            >
              <a
                aria-haspopup="dialog"
                aria-label={`Agrandir : ${item.alt}`}
                className="gallery__trigger"
                data-gallery-index={item.index}
                href={fullSrc(item.media)}
                onClick={onTriggerClick(item.index)}
                onKeyDown={onTriggerKeyDown(item.index)}
                ref={(element) => {
                  triggers.current[item.index] = element;
                }}
              >
                <img
                  alt={item.alt}
                  decoding="async"
                  height={item.media.height}
                  loading={item.index === 0 ? "eager" : "lazy"}
                  sizes={SIZES}
                  src={fullSrc(item.media)}
                  srcSet={srcSetFor(item.media)}
                  width={item.media.width}
                />
              </a>
              <figcaption className="gallery__caption">
                <span className="gallery__index">
                  {pad(item.index + 1)} / {pad(total)}
                </span>
                <span className="gallery__caption-text">
                  <CaptionText caption={item.caption} />
                </span>
              </figcaption>
            </figure>
          ))}
        </section>
      ))}
      <GalleryLightbox
        index={openIndex}
        items={gallery.items}
        onClose={onClose}
        onNavigate={setOpenIndex}
      />
    </div>
  );
}
