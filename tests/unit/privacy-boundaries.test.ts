import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { PRIVATE_MARKERS } from "../../scripts/media/excluded-captures.mjs";

const root = path.resolve(__dirname, "../..");
const read = (rel: string) => fs.readFileSync(path.join(root, rel), "utf8");

function walk(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

describe("privacy boundaries", () => {
  it("keeps private review folders out of Git and Vercel", () => {
    const gitignore = read(".gitignore");
    const vercelignore = read(".vercelignore");
    for (const folder of ["/document-valider/", "/docs/galerie-validation/"]) {
      expect(gitignore).toContain(folder);
    }
    for (const folder of ["/document-valider", "/docs/galerie-validation", "/ancien-portfolio"]) {
      expect(vercelignore).toContain(folder);
    }
  });

  it("never mentions a private folder or a masked copy in site code, public files or media data", () => {
    const files = [
      ...walk(path.join(root, "app")),
      ...walk(path.join(root, "public")).filter((file) => /\.(json|svg|txt|html|xml|css|js)$/i.test(file)),
      ...walk(path.join(root, "scripts/media")).filter((file) => file.endsWith(".json")),
    ];
    const hits = files.flatMap((file) => {
      const text = fs.readFileSync(file, "utf8");
      return PRIVATE_MARKERS.filter((marker) => text.includes(marker)).map(
        (marker) => `${path.relative(root, file)}: ${marker}`,
      );
    });
    expect(hits).toEqual([]);
  });

  it("publishes gallery images only as WebP inside the seven project folders", () => {
    const dir = path.join(root, "public/assets/images/projects");
    const nested = walk(dir).filter((file) => path.dirname(file) !== dir);
    expect(nested.length).toBeGreaterThan(0);
    expect(nested.every((file) => file.endsWith(".webp"))).toBe(true);
  });
});
