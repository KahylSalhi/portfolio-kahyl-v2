export type ProjectStatus =
  | "prototype"
  | "simulation"
  | "working-demo"
  | "operational"
  | "partial"
  | "unverified";

export interface Profile {
  displayName: string;
  headline: string;
  professionalGoal: string;
  contactChannels?: ContactChannel[];
}

export interface EducationEntry {
  id: string;
  title: string;
  institution?: string;
  startDate?: string;
  endDate?: string;
  status: "current" | "attended" | "completed" | "unverified";
  description?: string;
}

export interface Skill {
  id: string;
  name: string;
  category: "network" | "systems" | "security" | "support" | "development";
  description: string;
  projectSlugs: string[];
  evidenceStatus: "reviewed" | "pending";
}

export interface MediaAsset {
  id: string;
  sourcePath: string;
  publicPath: string;
  caption: string;
  altText: string;
  reviewStatus: "pending" | "approved" | "rejected";
  privacyReview: boolean;
}

export interface ProjectCaseStudy {
  context: string;
  objectives: string[];
  workPerformed: string[];
  outcome?: string;
  limitations: string[];
  /** Technical environment, as label and value pairs. */
  environment?: [label: string, value: string][];
  /** Work still to do on an unfinished project. */
  remaining?: string[];
}

export interface ProjectImage {
  src: string;
  alt: string;
  caption: string;
}

export type GalleryStage = "presentation" | "code" | "execution";

/** One capture of a project gallery, as selected in app/data/project-galleries.json. */
export interface GalleryEntry {
  /** Public id, kebab-case, unique across all projects. */
  id: string;
  /** Legacy capture file name (validated by the owner, never an excluded name). */
  source: string;
  stage: GalleryStage;
  /** French caption, max 320 characters; `code` spans are rendered as code. */
  caption: string;
  /** French text alternative, max 160 characters. */
  alt: string;
  /** True when the published image comes from a verified masked copy. */
  masked: boolean;
}

export interface GallerySelection {
  version: 1;
  projects: {
    slug: string;
    previewId: string;
    items: GalleryEntry[];
  }[];
}

export interface PublishedMediaVariant {
  width: number;
  height: number;
  src: string;
  bytes: number;
  /** Chosen per variant; masked captures are always lossless. */
  mode: "lossless" | "lossy";
}

export interface PublishedMedia {
  /** Dimensions of the largest (full) variant. */
  width: number;
  height: number;
  /** Sorted by width, smallest first. */
  variants: PublishedMediaVariant[];
}

export interface PublishedMediaManifest {
  version: 1;
  generatedAt: string;
  media: Record<string, PublishedMedia>;
}

export interface MediaAuditRecord {
  id: string;
  source: string;
  masked: boolean;
  src: string;
  width: number;
  height: number;
  bytes: number;
  mode: "lossless" | "lossy";
  sha256: string;
  riffChunks: string[];
  checks: {
    metadataFree: true;
    masksUniform: boolean | null;
    noUpscale: true;
  };
}

export interface Project {
  slug: string;
  title: string;
  summary: string;
  statusLabel: string;
  caseStudy: ProjectCaseStudy;
  technologies: string[];
  status: ProjectStatus;
  results: string[];
  limitations: string[];
  mediaIds: string[];
  relatedProjectSlugs: string[];
  contentStatus: "draft" | "owner-reviewed" | "publishable";
  media?: ProjectImage[];
}

export interface ContactChannel {
  type: "github" | "linkedin" | "email";
  value?: string;
  approved: boolean;
}

export interface CVDocument {
  publicPath: string;
  approved: boolean;
  filePresent: boolean;
  lastReviewed?: string;
}

const projectStatuses: ProjectStatus[] = [
  "prototype",
  "simulation",
  "working-demo",
  "operational",
  "partial",
  "unverified",
];

export function isProjectStatus(value: string): value is ProjectStatus {
  return projectStatuses.includes(value as ProjectStatus);
}

export function isSafeProjectSlug(value: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
}

export function isPublishableContactChannel(
  channel: ContactChannel,
): channel is ContactChannel & { value: string; approved: true } {
  return channel.approved && Boolean(channel.value?.trim());
}
