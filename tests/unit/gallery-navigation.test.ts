import { describe, expect, it } from "vitest";
import {
  neighborIndexes,
  splitCaption,
  stepIndex,
  swipeDirection,
} from "../../app/components/gallery/galleryNavigation";
import { getPreviewMedia, getProjectGallery, getStageCounts } from "../../app/data/galleries";

describe("gallery navigation helpers", () => {
  it("moves between captures without wrapping at either end", () => {
    expect(stepIndex(0, -1, 8)).toBe(0);
    expect(stepIndex(0, 1, 8)).toBe(1);
    expect(stepIndex(7, 1, 8)).toBe(7);
    expect(stepIndex(3, -1, 8)).toBe(2);
  });

  it("preloads only existing neighbors", () => {
    expect(neighborIndexes(0, 8)).toEqual([1]);
    expect(neighborIndexes(4, 8)).toEqual([3, 5]);
    expect(neighborIndexes(7, 8)).toEqual([6]);
    expect(neighborIndexes(0, 1)).toEqual([]);
  });

  it("turns a horizontal swipe of at least 50 px into a step", () => {
    expect(swipeDirection(-80, 10)).toBe(1);
    expect(swipeDirection(80, -5)).toBe(-1);
    expect(swipeDirection(-49, 0)).toBe(0);
    expect(swipeDirection(-60, 90)).toBe(0);
  });

  it("ignores swipes while the page is pinch-zoomed", () => {
    expect(swipeDirection(-120, 0, 1.6)).toBe(0);
  });

  it("renders backtick spans of a caption as code", () => {
    expect(splitCaption("`analyser(mdp)` vérifie `5` critères")).toEqual([
      { text: "analyser(mdp)", code: true },
      { text: " vérifie ", code: false },
      { text: "5", code: true },
      { text: " critères", code: false },
    ]);
  });
});

describe("project gallery data", () => {
  it("groups captures by non-empty stage with a global index", () => {
    const gallery = getProjectGallery("network-monitor");
    expect(gallery?.stages.map((group) => group.stage)).toEqual(["code", "execution"]);
    expect(gallery?.items.map((item) => item.index)).toEqual([0, 1]);
    expect(getStageCounts("password-checker").map((entry) => entry.count)).toEqual([1, 3, 4]);
  });

  it("returns the preview capture of each project", () => {
    expect(getPreviewMedia("cisco-rip")?.id).toBe("cisco-topologie");
    expect(getProjectGallery("unknown")).toBeUndefined();
  });
});
