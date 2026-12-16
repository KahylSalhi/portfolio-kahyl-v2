import mediaManifest from "./generated/project-media.json";
import gallerySelection from "./project-galleries.json";
import type {
  GalleryEntry,
  GallerySelection,
  GalleryStage,
  PublishedMedia,
  PublishedMediaManifest,
} from "./types";

const selection = gallerySelection as GallerySelection;
const manifest = mediaManifest as PublishedMediaManifest;

export const GALLERY_STAGES: { stage: GalleryStage; label: string }[] = [
  { stage: "presentation", label: "Présentation" },
  { stage: "code", label: "Code ou configuration" },
  { stage: "execution", label: "Exécution et résultats" },
];

export interface GalleryItem extends GalleryEntry {
  /** Position in the whole project gallery, from 0. */
  index: number;
  media: PublishedMedia;
}

export interface GalleryStageGroup {
  stage: GalleryStage;
  label: string;
  items: GalleryItem[];
}

export interface ProjectGallery {
  slug: string;
  items: GalleryItem[];
  stages: GalleryStageGroup[];
}

function mediaFor(entry: GalleryEntry): PublishedMedia {
  const media = manifest.media[entry.id];
  if (!media) throw new Error(`Média généré absent pour la capture « ${entry.id} ».`);
  return media;
}

export function getProjectGallery(slug: string): ProjectGallery | undefined {
  const project = selection.projects.find((item) => item.slug === slug);
  if (!project) return undefined;
  const items = project.items.map((entry, index) => ({ ...entry, index, media: mediaFor(entry) }));
  const stages = GALLERY_STAGES.map(({ stage, label }) => ({
    stage,
    label,
    items: items.filter((item) => item.stage === stage),
  })).filter((group) => group.items.length > 0);
  return { slug, items, stages };
}

export function getPreviewMedia(slug: string): GalleryItem | undefined {
  const project = selection.projects.find((item) => item.slug === slug);
  return getProjectGallery(slug)?.items.find((item) => item.id === project?.previewId);
}

export function getStageCounts(slug: string): { stage: GalleryStage; label: string; count: number }[] {
  return (getProjectGallery(slug)?.stages ?? []).map(({ stage, label, items }) => ({
    stage,
    label,
    count: items.length,
  }));
}

/** srcset for an image, smallest variant first. */
export function srcSetFor(media: PublishedMedia): string {
  return media.variants.map((variant) => `${variant.src} ${variant.width}w`).join(", ");
}

export function fullSrc(media: PublishedMedia): string {
  return media.variants[media.variants.length - 1].src;
}
