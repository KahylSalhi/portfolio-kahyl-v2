// Vérifie et capture les maquettes : médias, débordement, polices, requêtes en échec.
// Usage (depuis la racine du dépôt) : node docs/exploration-visuelle/verifier-maquettes.mjs
import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import { mkdirSync } from "node:fs";

import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const dir = dirname(fileURLToPath(import.meta.url));
const outDir = join(dir, "captures");
mkdirSync(outDir, { recursive: true });
const files = [
  ["a", "direction-a-le-fil.html"],
  ["b", "direction-b-la-baie.html"],
  ["c", "direction-c-la-topologie.html"],
];
const pages = ["accueil", "projets", "fiche"];
const viewports = [
  ["desktop", { width: 1540, height: 1000 }],
  ["mobile", { width: 390, height: 844 }],
];

const browser = await chromium.launch();
let problems = 0;
for (const [vpName, viewport] of viewports) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: vpName === "mobile" ? 2 : 1 });
  for (const [key, file] of files) {
    const page = await ctx.newPage();
    const failed = [];
    const errors = [];
    page.on("requestfailed", (r) => failed.push(r.url()));
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    await page.goto(pathToFileURL(`${dir}/${file}`).href, { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);

    const report = await page.evaluate(() => {
      const imgs = [...document.images].map((i) => ({
        src: i.getAttribute("src"),
        ok: i.complete && i.naturalWidth > 0,
        visible: i.getBoundingClientRect().width > 0,
      }));
      const fonts = ["Space Grotesk", "Inter", "Plex Mono"].map((f) => [
        f,
        [...document.fonts].some((ff) => ff.family.replace(/"/g, "") === f && ff.status === "loaded"),
      ]);
      const overflow = document.documentElement.scrollWidth - window.innerWidth;
      // éléments qui dépassent de leur planche
      const out = [];
      document.querySelectorAll(".board").forEach((b, bi) => {
        const br = b.getBoundingClientRect();
        b.querySelectorAll("h1,h2,h3,p,a,img,figure,li,article,span,nav,svg,table,dl").forEach((el) => {
          const r = el.getBoundingClientRect(); if (el.closest(".hero-cable, .sheet-label") || getComputedStyle(el).display === "none") return;
          if (r.width && (r.right > br.right + 1 || r.left < br.left - 1)) out.push(`planche ${bi + 1}: <${el.tagName.toLowerCase()} class="${el.className}"> ${Math.round(r.left - br.left)}→${Math.round(r.right - br.left)} / ${Math.round(br.width)}`);
        });
      });
      return { imgs, fonts, overflow, out };
    });

    const broken = report.imgs.filter((i) => !i.ok);
    const hidden = report.imgs.filter((i) => i.ok && !i.visible);
    const missingFonts = report.fonts.filter(([, ok]) => !ok).map(([f]) => f);
    const issues = [
      broken.length && `images en échec: ${broken.map((i) => i.src).join(", ")}`,
      hidden.length && `images masquées: ${hidden.length}`,
      missingFonts.length && `polices non chargées: ${missingFonts.join(", ")}`,
      report.overflow > 0 && `débordement horizontal: ${report.overflow}px`,
      report.out.length && `éléments hors planche:\n    ${report.out.slice(0, 8).join("\n    ")}`,
      failed.length && `requêtes en échec: ${failed.join(", ")}`,
      errors.length && `erreurs: ${errors.join(" | ")}`,
    ].filter(Boolean);
    problems += issues.length;
    console.log(`${key.toUpperCase()} ${vpName}: ${report.imgs.length} images chargées et visibles=${report.imgs.length - broken.length - hidden.length}${issues.length ? "\n  ✗ " + issues.join("\n  ✗ ") : " ✓"}`);

    const boards = await page.locator(".board").all();
    for (let i = 0; i < boards.length; i++) {
      await boards[i].screenshot({
        path: `${outDir}/${key}-${pages[i]}-${vpName}.jpg`,
        type: "jpeg",
        quality: 82,
      });
    }
    await page.close();
  }
  await ctx.close();
}
await browser.close();
console.log(problems ? `${problems} problème(s)` : "Aucun problème détecté.");
