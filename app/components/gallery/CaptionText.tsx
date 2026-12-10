import { splitCaption } from "./galleryNavigation";

/** Renders a caption, with `backtick` spans as inline code. */
export function CaptionText({ caption }: { caption: string }) {
  return (
    <>
      {splitCaption(caption).map((part, index) =>
        part.code ? <code key={index}>{part.text}</code> : <span key={index}>{part.text}</span>,
      )}
    </>
  );
}

export function plainCaption(caption: string): string {
  return caption.split("`").join("");
}
