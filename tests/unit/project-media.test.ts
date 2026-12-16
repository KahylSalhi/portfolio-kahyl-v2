import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import manifestJson from "../../app/data/generated/project-media.json";
import selectionJson from "../../app/data/project-galleries.json";
import type { GallerySelection, MediaAuditRecord, PublishedMediaManifest } from "../../app/data/types";
import auditJson from "../../scripts/media/media-audit.json";
import { verifyProjectMedia } from "../../scripts/media/verify-project-media.mjs";

const root = path.resolve(__dirname, "../..");
const manifest = manifestJson as PublishedMediaManifest;
const selection = selectionJson as GallerySelection;
const audit = auditJson as { files: MediaAuditRecord[] };

describe("published project media", () => {
  it("passes every media:verify check on the versioned outputs", () => {
    expect(verifyProjectMedia({ root })).toEqual([]);
  });

  it("has generated media for every selected capture and nothing else", () => {
    const ids = selection.projects.flatMap((project) => project.items.map((item) => item.id));
    expect(Object.keys(manifest.media).sort()).toEqual([...ids].sort());
  });

  it("never enlarges a capture and caps the full variant at 1600 px", () => {
    for (const media of Object.values(manifest.media)) {
      const widths = media.variants.map((variant) => variant.width);
      expect([...widths].sort((a, b) => a - b)).toEqual(widths);
      expect(media.width).toBeLessThanOrEqual(1600);
      if (media.variants.length > 1) expect(widths[0]).toBe(960);
    }
  });

  it("encodes masked captures losslessly with uniform mask areas", () => {
    const masked = audit.files.filter((file) => file.masked);
    expect(new Set(masked.map((file) => file.id)).size).toBe(9);
    for (const file of masked) {
      expect(file.mode).toBe("lossless");
      expect(file.checks.masksUniform).toBe(true);
    }
    for (const file of audit.files.filter((entry) => !entry.masked)) {
      expect(file.checks.masksUniform).toBeNull();
    }
  });

  it("publishes only image chunks, without metadata", () => {
    for (const file of audit.files) {
      expect(file.riffChunks.every((chunk) => ["VP8 ", "VP8L", "VP8X", "ALPH"].includes(chunk))).toBe(true);
    }
  });

  it("detects a published file that differs from the audit", () => {
    const copy = fs.mkdtempSync(path.join(os.tmpdir(), "media-verify-"));
    try {
      for (const rel of [
        "scripts/media/media-audit.json",
        "app/data/generated/project-media.json",
        "app/data/project-galleries.json",
      ]) {
        fs.mkdirSync(path.dirname(path.join(copy, rel)), { recursive: true });
        fs.copyFileSync(path.join(root, rel), path.join(copy, rel));
      }
      fs.cpSync(
        path.join(root, "public/assets/images/projects"),
        path.join(copy, "public/assets/images/projects"),
        { recursive: true },
      );
      const target = path.join(copy, "public", audit.files[0].src);
      const bytes = fs.readFileSync(target);
      bytes[bytes.length - 1] ^= 0xff;
      fs.writeFileSync(target, bytes);
      fs.writeFileSync(path.join(copy, "public/assets/images/projects/vigilflow/extra.webp"), bytes);

      const errors = verifyProjectMedia({ root: copy });
      expect(errors.some((error) => error.startsWith("empreinte différente"))).toBe(true);
      expect(errors.some((error) => error.includes("absent du registre"))).toBe(true);
    } finally {
      fs.rmSync(copy, { recursive: true, force: true });
    }
  });
});
