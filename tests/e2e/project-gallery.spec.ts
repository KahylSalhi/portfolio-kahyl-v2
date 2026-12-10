import fs from "node:fs";
import path from "node:path";
import { expect, test, type Page } from "@playwright/test";
import type { GallerySelection, PublishedMediaManifest } from "../../app/data/types";

const readJson = <T,>(rel: string): T =>
  JSON.parse(fs.readFileSync(path.resolve(process.cwd(), rel), "utf8")) as T;
const selection = readJson<GallerySelection>("app/data/project-galleries.json");
const manifest = readJson<PublishedMediaManifest>("app/data/generated/project-media.json");

const stageLabels: Record<string, string> = {
  presentation: "Présentation",
  code: "Code ou configuration",
  execution: "Exécution et résultats",
};
const media = manifest.media;
const fullSrc = (id: string) => media[id].variants.at(-1)!.src;

const gallery = (page: Page) => page.getByRole("region", { name: "Captures du projet" });
const lightbox = (page: Page) => page.locator("dialog.lightbox");
/** Waits until React has hydrated the gallery, so that triggers open the enlarged view. */
const openPage = async (page: Page, url: string) => {
  await page.goto(url);
  await expect(page.locator(".gallery[data-interactive='true']")).toBeVisible();
};

for (const project of selection.projects) {
  test(`gallery of ${project.slug} follows the published order and stages`, async ({ page }) => {
    await page.goto(`/projets/${project.slug}`);
    const stages = [...new Set(project.items.map((item) => item.stage))];
    await expect(gallery(page).getByRole("heading", { level: 2 })).toHaveText(
      stages.map((stage) => stageLabels[stage]),
    );
    const figures = gallery(page).locator("figure");
    await expect(figures).toHaveCount(project.items.length);
    for (const [index, item] of project.items.entries()) {
      const figure = figures.nth(index);
      await expect(figure.locator("a")).toHaveAttribute("href", fullSrc(item.id));
      await expect(figure.locator("img")).toHaveAttribute("alt", item.alt);
      await expect(figure.locator("img")).toHaveAttribute("width", /\d+/);
      await expect(figure.locator("img")).toHaveAttribute("height", /\d+/);
      await expect(figure.locator("img")).toHaveAttribute("loading", index === 0 ? "eager" : "lazy");
      await expect(figure.locator("figcaption")).toContainText(item.caption.split("`").join(""));
    }
  });
}

test("enlarged view opens by click, Enter and Space and closes with focus returned", async ({ page }) => {
  await openPage(page, "/projets/password-checker");
  const triggers = gallery(page).locator(".gallery__trigger");

  await triggers.nth(1).click();
  await expect(lightbox(page)).toBeVisible();
  expect(await lightbox(page).evaluate((dialog) => dialog.matches(":modal"))).toBe(true);
  await expect(lightbox(page).locator(".lightbox__position")).toContainText("02 / 08");
  await expect(lightbox(page).locator("img")).toHaveAttribute("src", fullSrc("mdp-analyse-code"));
  await page.keyboard.press("Escape");
  await expect(lightbox(page)).toBeHidden();
  await expect(triggers.nth(1)).toBeFocused();

  await triggers.nth(2).focus();
  await page.keyboard.press("Enter");
  await expect(lightbox(page).locator(".lightbox__position")).toContainText("03 / 08");
  await lightbox(page).getByRole("button", { name: "Fermer" }).click();
  await expect(lightbox(page)).toBeHidden();
  await expect(triggers.nth(2)).toBeFocused();

  await triggers.nth(3).focus();
  await page.keyboard.press(" ");
  await expect(lightbox(page).locator(".lightbox__position")).toContainText("04 / 08");
  // A click on the empty area around the capture closes the view.
  await page.mouse.click(5, 450);
  await expect(lightbox(page)).toBeHidden();
});

test("enlarged view navigates with arrows and buttons without wrapping", async ({ page }) => {
  await openPage(page, "/projets/network-monitor");
  await gallery(page).locator(".gallery__trigger").first().click();
  const view = lightbox(page);
  const previous = view.getByRole("button", { name: "Précédente" });
  const next = view.getByRole("button", { name: "Suivante" });

  await expect(previous).toHaveAttribute("aria-disabled", "true");
  await expect(next).toHaveAttribute("aria-disabled", "false");
  await page.keyboard.press("ArrowRight");
  await expect(view.locator(".lightbox__position")).toContainText("02 / 02");
  await expect(next).toHaveAttribute("aria-disabled", "true");
  await page.keyboard.press("ArrowRight");
  await expect(view.locator(".lightbox__position")).toContainText("02 / 02");
  await expect(view.locator("[aria-live='polite']")).toContainText("Capture 2 sur 2");
  await previous.click();
  await expect(view.locator(".lightbox__position")).toContainText("01 / 02");
  await page.keyboard.press("ArrowLeft");
  await expect(view.locator(".lightbox__position")).toContainText("01 / 02");
  await page.keyboard.press("Escape");
  await expect(gallery(page).locator(".gallery__trigger").first()).toBeFocused();
});

test("enlarged view keeps focus inside and is labelled by the caption", async ({ page }) => {
  await openPage(page, "/projets/cisco-rip");
  await gallery(page).locator(".gallery__trigger").first().click();
  const view = lightbox(page);
  const labelledBy = await view.getAttribute("aria-labelledby");
  await expect(page.locator(`[id="${labelledBy}"]`)).toContainText("Topologie Packet Tracer");
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press("Tab");
    expect(await page.evaluate(() => Boolean(document.activeElement?.closest("dialog.lightbox")))).toBe(true);
  }
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).toBe("hidden");
});

test("swipe changes capture on a touch phone", async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  const page = await context.newPage();
  await openPage(page, "/projets/linux-diagnostic");
  await gallery(page).locator(".gallery__trigger").first().tap();
  const view = lightbox(page);
  await expect(view.locator(".lightbox__position")).toContainText("01 / 04");
  const swipe = async (from: number, to: number) => {
    const client = await context.newCDPSession(page);
    const y = 420;
    await client.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: from, y }] });
    await client.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: (from + to) / 2, y }] });
    await client.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: to, y }] });
    await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  };
  await swipe(320, 80);
  await expect(view.locator(".lightbox__position")).toContainText("02 / 04");
  await swipe(80, 320);
  await expect(view.locator(".lightbox__position")).toContainText("01 / 04");
  await swipe(200, 180);
  await expect(view.locator(".lightbox__position")).toContainText("01 / 04");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await context.close();
});

test("reduced motion shows the enlarged capture without transition", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openPage(page, "/projets/vigilflow");
  await gallery(page).locator(".gallery__trigger").first().click();
  const image = lightbox(page).locator("img");
  await expect(image).toBeVisible();
  await expect(image).toHaveCSS("opacity", "1");
  expect(await image.evaluate((element) => getComputedStyle(element).transform)).toMatch(/none|matrix\(1, 0, 0, 1, 0, 0\)/);
});

test("a capture that fails to load shows a message and the full-size link", async ({ page }) => {
  await openPage(page, "/projets/password-checker");
  await page.route(`**${fullSrc("mdp-afficher-code")}`, (route) => route.abort());
  await gallery(page).locator(".gallery__trigger").nth(1).click();
  await page.keyboard.press("ArrowRight");
  const view = lightbox(page);
  await expect(view.getByRole("alert")).toHaveText("Cette capture n’a pas pu être chargée.");
  await expect(view.getByRole("link", { name: /Ouvrir l’image en taille réelle/ })).toHaveAttribute(
    "href",
    fullSrc("mdp-afficher-code"),
  );
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("captures are visible and each trigger links to the full-size WebP", async ({ page, baseURL }) => {
    await page.goto("/projets/bash-user-manager");
    const figures = page.locator(".gallery figure");
    await expect(figures).toHaveCount(7);
    await expect(figures.first().locator("img")).toBeVisible();
    const href = await figures.nth(3).locator("a").getAttribute("href");
    expect(href).toBe(fullSrc("bash-creation-execution"));
    const response = await page.request.get(`${baseURL}${href}`);
    expect(response.ok()).toBe(true);
    expect(response.headers()["content-type"]).toContain("image/webp");
  });
});
