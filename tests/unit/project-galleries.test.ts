import { describe, expect, it } from "vitest";
import selectionJson from "../../app/data/project-galleries.json";
import { projects } from "../../app/data/projects";
import type { GallerySelection, GalleryStage } from "../../app/data/types";
import { EXCLUDED_CAPTURES, isExcludedCapture } from "../../scripts/media/excluded-captures.mjs";

const selection = selectionJson as GallerySelection;
const items = selection.projects.flatMap((project) => project.items);
const stageOrder: GalleryStage[] = ["presentation", "code", "execution"];

describe("published gallery selection", () => {
  it("contains exactly the 35 selected captures with the contract counts", () => {
    expect(items).toHaveLength(35);
    expect(
      Object.fromEntries(selection.projects.map((project) => [project.slug, project.items.length])),
    ).toEqual({
      "password-checker": 8,
      "cisco-rip": 4,
      "system-network-diagnostic": 5,
      "network-monitor": 2,
      "linux-diagnostic": 4,
      vigilflow: 5,
      "bash-user-manager": 7,
    });
    expect(items.filter((item) => item.masked)).toHaveLength(9);
  });

  it("covers every project except BioVision, which has no capture yet", () => {
    expect(selection.projects.map((project) => project.slug)).toEqual(
      projects.map((project) => project.slug).filter((slug) => slug !== "biovision"),
    );
  });

  it("uses unique kebab-case ids and bounded French texts", () => {
    const ids = items.map((item) => item.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const item of items) {
      expect(item.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      expect(item.caption.length).toBeGreaterThan(20);
      expect(item.caption.length).toBeLessThanOrEqual(320);
      expect(item.alt.length).toBeGreaterThan(10);
      expect(item.alt.length).toBeLessThanOrEqual(160);
      expect(item.alt).not.toMatch(/^(image|capture) de/i);
    }
  });

  it("orders each project presentation → code → execution", () => {
    for (const project of selection.projects) {
      const ranks = project.items.map((item) => stageOrder.indexOf(item.stage));
      expect(ranks.every((rank) => rank >= 0)).toBe(true);
      expect([...ranks].sort((a, b) => a - b)).toEqual(ranks);
    }
  });

  it("chooses each preview among the project's own captures", () => {
    for (const project of selection.projects) {
      expect(project.items.map((item) => item.id)).toContain(project.previewId);
    }
  });

  it("never selects an excluded, undecided, refused or duplicate capture", () => {
    expect(EXCLUDED_CAPTURES).toContain("config-rip2.png");
    for (const item of items) {
      expect(isExcludedCapture(item.source)).toBe(false);
      expect(isExcludedCapture(item.id)).toBe(false);
    }
    expect(items.map((item) => item.source)).not.toContain("config-rip2.png");
    expect(new Set(items.map((item) => item.source)).size).toBe(items.length);
  });

  it("states in the caption when a value was masked", () => {
    for (const item of items.filter((entry) => entry.masked)) {
      expect(item.caption).toMatch(/masqué/);
    }
  });
});
